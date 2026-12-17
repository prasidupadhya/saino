import type { DisambiguationQuestion, QuestionKind } from '../kinship/index.ts';

interface QuestionOptionsProps {
  question: DisambiguationQuestion;
  selected: string | null | undefined;
  /** Big cream pills when this is the one thing to do; small outlined ones to change an answer. */
  size: 'main' | 'small';
  onAnswer: (questionKey: string, kind: QuestionKind, value: string) => void;
}

export function QuestionOptions({ question, selected, size, onAnswer }: QuestionOptionsProps) {
  return (
    <div className="options" role="group" aria-label={question.prompt}>
      {question.options.map((option) => (
        <button
          key={option.value}
          type="button"
          className={size === 'main' ? 'pill-primary' : 'pill-outline'}
          aria-pressed={selected === option.value}
          onClick={() => onAnswer(question.key, question.id, option.value)}
        >
          {option.label}
          {option.nepaliHint ? <span lang="ne">{option.nepaliHint}</span> : null}
        </button>
      ))}
    </div>
  );
}
