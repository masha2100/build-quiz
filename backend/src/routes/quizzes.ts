import { Router, Request, Response } from 'express';
import { prisma } from '../prisma';
import { IncomingQuiz } from '../types';

const router = Router();

function validateQuiz(body: IncomingQuiz): string | null {
  if (!body || typeof body.title !== 'string' || !body.title.trim()) {
    return 'Quiz title is required.';
  }
  if (!Array.isArray(body.questions) || body.questions.length === 0) {
    return 'At least one question is required.';
  }

  for (const [index, q] of body.questions.entries()) {
    if (!q.text || !q.text.trim()) {
      return `Question ${index + 1}: text is required.`;
    }
    if (!['BOOLEAN', 'INPUT', 'CHECKBOX'].includes(q.type)) {
      return `Question ${index + 1}: invalid question type.`;
    }
    if (q.type === 'CHECKBOX') {
      if (!Array.isArray(q.options) || q.options.length < 2) {
        return `Question ${index + 1}: checkbox questions need at least two options.`;
      }
      if (!Array.isArray(q.correctAnswer) || q.correctAnswer.length === 0) {
        return `Question ${index + 1}: at least one correct answer must be selected.`;
      }
    }
    if (q.type === 'BOOLEAN') {
      if (q.correctAnswer !== 'true' && q.correctAnswer !== 'false') {
        return `Question ${index + 1}: boolean answer must be true or false.`;
      }
    }
    if (q.type === 'INPUT') {
      if (typeof q.correctAnswer !== 'string' || !q.correctAnswer.trim()) {
        return `Question ${index + 1}: expected answer text is required.`;
      }
    }
  }

  return null;
}

// POST /quizzes - create a new quiz
router.post('/', async (req: Request, res: Response) => {
  const body: IncomingQuiz = req.body;

  const error = validateQuiz(body);
  if (error) {
    return res.status(400).json({ error });
  }

  try {
    const quiz = await prisma.quiz.create({
      data: {
        title: body.title.trim(),
        questions: {
          create: body.questions.map((q, index) => ({
            text: q.text.trim(),
            type: q.type,
            order: index,
            options: q.options ? JSON.stringify(q.options) : null,
            correctAnswer: Array.isArray(q.correctAnswer)
              ? JSON.stringify(q.correctAnswer)
              : q.correctAnswer,
          })),
        },
      },
      include: { questions: true },
    });

    return res.status(201).json(quiz);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to create quiz.' });
  }
});

// GET /quizzes - list all quizzes with titles and question counts
router.get('/', async (_req: Request, res: Response) => {
  try {
    const quizzes = await prisma.quiz.findMany({
      orderBy: { createdAt: 'desc' },
      include: { _count: { select: { questions: true } } },
    });

    const result = quizzes.map((q) => ({
      id: q.id,
      title: q.title,
      createdAt: q.createdAt,
      questionCount: q._count.questions,
    }));

    return res.json(result);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to fetch quizzes.' });
  }
});

// GET /quizzes/:id - full quiz details
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const quiz = await prisma.quiz.findUnique({
      where: { id: req.params.id },
      include: { questions: { orderBy: { order: 'asc' } } },
    });

    if (!quiz) {
      return res.status(404).json({ error: 'Quiz not found.' });
    }

    const questions = quiz.questions.map((q) => ({
      id: q.id,
      text: q.text,
      type: q.type,
      options: q.options ? JSON.parse(q.options) : null,
      correctAnswer:
        q.type === 'CHECKBOX' ? JSON.parse(q.correctAnswer) : q.correctAnswer,
    }));

    return res.json({ id: quiz.id, title: quiz.title, createdAt: quiz.createdAt, questions });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to fetch quiz.' });
  }
});

// DELETE /quizzes/:id
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const quiz = await prisma.quiz.findUnique({ where: { id: req.params.id } });
    if (!quiz) {
      return res.status(404).json({ error: 'Quiz not found.' });
    }

    await prisma.quiz.delete({ where: { id: req.params.id } });
    return res.status(204).send();
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to delete quiz.' });
  }
});

export default router;
