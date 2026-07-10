import { useEffect, useState } from 'react';
import Link from 'next/link';
import QuizCard from '../../components/QuizCard';
import { deleteQuiz, getQuizzes } from '../../services/api';
import { QuizListItem } from '../../types/quiz';

export default function QuizListPage() {
  const [quizzes, setQuizzes] = useState<QuizListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    getQuizzes()
      .then(setQuizzes)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load quizzes.'))
      .finally(() => setLoading(false));
  }, []);

  async function handleDelete(id: string) {
    if (!confirm('Delete this quiz? This cannot be undone.')) return;
    setDeletingId(id);
    try {
      await deleteQuiz(id);
      setQuizzes((prev) => prev.filter((q) => q.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete quiz.');
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">All quizzes</h1>
        <Link
          href="/create"
          className="rounded-md bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
        >
          + New quiz
        </Link>
      </div>

      {error && (
        <p className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
      )}

      {loading ? (
        <p className="text-sm text-gray-500">Loading quizzes…</p>
      ) : quizzes.length === 0 ? (
        <p className="text-sm text-gray-500">
          No quizzes yet.{' '}
          <Link href="/create" className="text-brand-600 hover:underline">
            Create your first one
          </Link>
          .
        </p>
      ) : (
        <div className="space-y-3">
          {quizzes.map((quiz) => (
            <QuizCard
              key={quiz.id}
              quiz={quiz}
              onDelete={handleDelete}
              deleting={deletingId === quiz.id}
            />
          ))}
        </div>
      )}
    </div>
  );
}
