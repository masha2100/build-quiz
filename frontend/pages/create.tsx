import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import QuestionEditor from '../components/QuestionEditor';
import { createQuiz } from '../services/api';
import { QuestionInput, QuizInput } from '../types/quiz';

function emptyQuestion(): QuestionInput {
  return { text: '', type: 'BOOLEAN', correctAnswer: 'true' };
}

export default function CreateQuizPage() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [questions, setQuestions] = useState<QuestionInput[]>([emptyQuestion()]);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function updateQuestion(index: number, question: QuestionInput) {
    setQuestions((prev) => prev.map((q, i) => (i === index ? question : q)));
  }

  function addQuestion() {
    setQuestions((prev) => [...prev, emptyQuestion()]);
  }

  function removeQuestion(index: number) {
    setQuestions((prev) => prev.filter((_, i) => i !== index));
  }

  function validate(): string | null {
    if (!title.trim()) return 'Please enter a quiz title.';
    if (questions.length === 0) return 'Add at least one question.';
    for (const [i, q] of questions.entries()) {
      if (!q.text.trim()) return `Question ${i + 1} needs text.`;
      if (q.type === 'CHECKBOX') {
        const opts = (q.options || []).filter((o) => o.trim());
        if (opts.length < 2) return `Question ${i + 1} needs at least two options.`;
        if (!Array.isArray(q.correctAnswer) || q.correctAnswer.length === 0) {
          return `Question ${i + 1} needs at least one correct answer selected.`;
        }
      }
      if (q.type === 'INPUT' && !(q.correctAnswer as string).trim()) {
        return `Question ${i + 1} needs an expected answer.`;
      }
    }
    return null;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(null);
    setSubmitting(true);

    const payload: QuizInput = {
      title: title.trim(),
      questions: questions.map((q) => ({
        ...q,
        text: q.text.trim(),
        options: q.options?.map((o) => o.trim()).filter(Boolean),
      })),
    };

    try {
      const quiz = await createQuiz(payload);
      router.push(`/quizzes/${quiz.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create quiz.');
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Create a quiz</h1>
        <Link href="/quizzes" className="text-sm font-medium text-brand-600 hover:underline">
          View all quizzes →
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Quiz title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. JavaScript Basics"
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
          />
        </div>

        <div className="space-y-4">
          {questions.map((q, i) => (
            <QuestionEditor
              key={i}
              index={i}
              question={q}
              onChange={updateQuestion}
              onRemove={removeQuestion}
              canRemove={questions.length > 1}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={addQuestion}
          className="w-full rounded-md border border-dashed border-brand-300 py-2 text-sm font-medium text-brand-600 hover:bg-brand-50"
        >
          + Add question
        </button>

        {error && (
          <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-md bg-brand-600 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
        >
          {submitting ? 'Creating…' : 'Create quiz'}
        </button>
      </form>
    </div>
  );
}
