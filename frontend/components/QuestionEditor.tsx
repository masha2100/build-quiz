import { QuestionInput, QuestionType } from '../types/quiz';

interface Props {
  index: number;
  question: QuestionInput;
  onChange: (index: number, question: QuestionInput) => void;
  onRemove: (index: number) => void;
  canRemove: boolean;
}

const QUESTION_TYPES: { value: QuestionType; label: string }[] = [
  { value: 'BOOLEAN', label: 'True / False' },
  { value: 'INPUT', label: 'Short answer' },
  { value: 'CHECKBOX', label: 'Multiple choice' },
];

export default function QuestionEditor({
  index,
  question,
  onChange,
  onRemove,
  canRemove,
}: Props) {
  function update(partial: Partial<QuestionInput>) {
    onChange(index, { ...question, ...partial });
  }

  function handleTypeChange(type: QuestionType) {
    if (type === 'BOOLEAN') {
      update({ type, options: undefined, correctAnswer: 'true' });
    } else if (type === 'INPUT') {
      update({ type, options: undefined, correctAnswer: '' });
    } else {
      update({ type, options: ['', ''], correctAnswer: [] });
    }
  }

  function updateOption(optIndex: number, value: string) {
    const options = [...(question.options || [])];
    const oldValue = options[optIndex];
    options[optIndex] = value;

    let correctAnswer = question.correctAnswer;
    if (Array.isArray(correctAnswer) && correctAnswer.includes(oldValue)) {
      correctAnswer = correctAnswer.map((c) => (c === oldValue ? value : c));
    }

    update({ options, correctAnswer });
  }

  function addOption() {
    update({ options: [...(question.options || []), ''] });
  }

  function removeOption(optIndex: number) {
    const options = [...(question.options || [])];
    const removed = options.splice(optIndex, 1)[0];
    const correctAnswer = Array.isArray(question.correctAnswer)
      ? question.correctAnswer.filter((c) => c !== removed)
      : question.correctAnswer;
    update({ options, correctAnswer });
  }

  function toggleCorrectOption(option: string) {
    const current = Array.isArray(question.correctAnswer) ? question.correctAnswer : [];
    const next = current.includes(option)
      ? current.filter((c) => c !== option)
      : [...current, option];
    update({ correctAnswer: next });
  }

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-start justify-between gap-3">
        <span className="mt-2 shrink-0 text-sm font-medium text-gray-500">
          Question {index + 1}
        </span>
        {canRemove && (
          <button
            type="button"
            onClick={() => onRemove(index)}
            className="rounded px-2 py-1 text-sm text-red-600 hover:bg-red-50"
          >
            Remove
          </button>
        )}
      </div>

      <div className="mb-3">
        <label className="mb-1 block text-sm font-medium text-gray-700">
          Question text
        </label>
        <input
          type="text"
          value={question.text}
          onChange={(e) => update({ text: e.target.value })}
          placeholder="Enter your question"
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
          required
        />
      </div>

      <div className="mb-3">
        <label className="mb-1 block text-sm font-medium text-gray-700">
          Question type
        </label>
        <select
          value={question.type}
          onChange={(e) => handleTypeChange(e.target.value as QuestionType)}
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
        >
          {QUESTION_TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </div>

      {question.type === 'BOOLEAN' && (
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Correct answer
          </label>
          <div className="flex gap-4">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                name={`bool-${index}`}
                checked={question.correctAnswer === 'true'}
                onChange={() => update({ correctAnswer: 'true' })}
              />
              True
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                name={`bool-${index}`}
                checked={question.correctAnswer === 'false'}
                onChange={() => update({ correctAnswer: 'false' })}
              />
              False
            </label>
          </div>
        </div>
      )}

      {question.type === 'INPUT' && (
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Expected answer
          </label>
          <input
            type="text"
            value={question.correctAnswer as string}
            onChange={(e) => update({ correctAnswer: e.target.value })}
            placeholder="Expected short answer"
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            required
          />
        </div>
      )}

      {question.type === 'CHECKBOX' && (
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Options (check all correct answers)
          </label>
          <div className="space-y-2">
            {(question.options || []).map((option, optIndex) => {
              const correct = Array.isArray(question.correctAnswer)
                ? question.correctAnswer.includes(option)
                : false;
              return (
                <div key={optIndex} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={correct}
                    disabled={!option}
                    onChange={() => toggleCorrectOption(option)}
                  />
                  <input
                    type="text"
                    value={option}
                    onChange={(e) => updateOption(optIndex, e.target.value)}
                    placeholder={`Option ${optIndex + 1}`}
                    className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                    required
                  />
                  {(question.options || []).length > 2 && (
                    <button
                      type="button"
                      onClick={() => removeOption(optIndex)}
                      className="text-sm text-red-600 hover:underline"
                    >
                      ✕
                    </button>
                  )}
                </div>
              );
            })}
          </div>
          <button
            type="button"
            onClick={addOption}
            className="mt-2 text-sm font-medium text-brand-600 hover:underline"
          >
            + Add option
          </button>
        </div>
      )}
    </div>
  );
}
