import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { getQuiz } from '../../services/api';
import { QuizDetail } from '../../types/quiz';

function QuestionView({ question }: { question: QuizDetail['questions'][number] }) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
      <p className="font-medium text-gray-900">{question.text}</p>
      <p className="mb-3 mt-1 text-xs uppercase tracking-wide text-gray-400">
        {question.type === 'BOOLEAN' && 'True / False'}
        {question.type === 'INPUT' && 'Short answer'}
        {question.type === 'CHECKBOX' && 'Multiple choice'}
      </p>

      {question.type === 'BOOLEAN' && (
        <div className="flex gap-4 text-sm">
          <span
            className={
              question.correctAnswer === 'true'
                ? 'font-semibold text-green-700'
                : 'text-gray-500'
            }
          >
            {question.correctAnswer === 'true' ? '✓' : '○'} True
          </span>
          <span
            className={
              question.correctAnswer === 'false'
                ? 'font-semibold text-green-700'
                : 'text-gray-500'
            }
          >
            {question.correctAnswer === 'false' ? '✓' : '○'} False
          </span>
        </div>
      )}

      {question.type === 'INPUT' && (
        <p className="text-sm text-gray-700">
          Expected answer:{' '}
          <span className="font-semibold text-green-700">
            {question.correctAnswer as string}
          </span>
        </p>
      )}

      {question.type === 'CHECKBOX' && (
        <ul className="space-y-1 text-sm">
          {(question.options || []).map((option) => {
            const isCorrect = (question.correctAnswer as string[]).includes(option);
            return (
              <li
                key={option}
                className={isCorrect ? 'font-semibold text-green-700' : 'text-gray-600'}
              >
                {isCorrect ? '✓' : '○'} {option}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default function QuizDetailPage() {
  const router = useRouter();
  const { id } = router.query;

  const [quiz, setQuiz] = useState<QuizDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof id !== 'string') return;

    getQuiz(id)
      .then(setQuiz)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load quiz.'))
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Link href="/quizzes" className="mb-6 inline-block text-sm font-medium text-brand-600 hover:underline">
        ← Back to all quizzes
      </Link>

      {loading && <p className="text-sm text-gray-500">Loading quiz…</p>}

      {error && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
      )}

      {quiz && (
        <>
          <h1 className="mb-1 text-2xl font-bold text-gray-900">{quiz.title}</h1>
          <p className="mb-6 text-sm text-gray-500">
            {quiz.questions.length} question{quiz.questions.length === 1 ? '' : 's'}
          </p>

          <div className="space-y-4">
            {quiz.questions.map((q) => (
              <QuestionView key={q.id} question={q} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
