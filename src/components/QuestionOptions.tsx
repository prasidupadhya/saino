import type { Question } from '../kinship/index.ts';

interface QuestionOptionsProps {
  question: Question;
  selected: string | null | undefined;
  /** Big cream pills when this is the one thing to do; small outlined ones to change an answer. */
  size: 'main' | 'small';
  onAnswer: (question: Question, value: string) => void;
}

const SPEAKER_OPTIONS = [
  { value: 'm', label: 'Man', nepaliHint: undefined },
  { value: 'f', label: 'Woman', nepaliHint: undefined }
] as const;

export function QuestionOptions({ question, selected, size, onAnswer }: QuestionOptionsProps) {
  const options = question.kind === 'speaker' ? SPEAKER_OPTIONS : question.options;
  return (
    <div className="options" role="group" aria-label={question.prompt}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className={size === 'main' ? 'pill-primary' : 'pill-outline'}
          aria-pressed={selected === option.value}
          onClick={() => onAnswer(question, option.value)}
        >
          {option.label}
          {option.nepaliHint ? <span lang="ne">{option.nepaliHint}</span> : null}
        </button>
      ))}
    </div>
  );
}
