import Link from 'next/link';
import { QuizListItem } from '../types/quiz';

interface Props {
  quiz: QuizListItem;
  onDelete: (id: string) => void;
  deleting: boolean;
}

export default function QuizCard({ quiz, onDelete, deleting }: Props) {
  return (
    <div className="group relative rounded-lg border border-gray-200 bg-white p-4 shadow-sm transition hover:shadow-md">
      <button
        type="button"
        onClick={() => onDelete(quiz.id)}
        disabled={deleting}
        aria-label="Delete quiz"
        title="Delete quiz"
        className="absolute right-3 top-3 rounded p-1 text-gray-400 opacity-0 transition hover:bg-red-50 hover:text-red-600 group-hover:opacity-100 disabled:opacity-50"
      >
        {deleting ? '…' : '🗑'}
      </button>

      <Link href={`/quizzes/${quiz.id}`} className="block pr-8">
        <h3 className="text-lg font-semibold text-gray-900">{quiz.title}</h3>
        <p className="mt-1 text-sm text-gray-500">
          {quiz.questionCount} question{quiz.questionCount === 1 ? '' : 's'}
        </p>
      </Link>
    </div>
  );
}
