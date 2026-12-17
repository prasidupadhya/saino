import { IconCheck, IconCross } from './Icons.tsx';

/** One dot per question: a tick, a cross, or empty. The same facts are always in text nearby. */
export function QuizPips({ picks }: { picks: (boolean | null)[] }) {
  return (
    <div className="quiz-pips" aria-hidden="true">
      {picks.map((right, i) => (
        <span key={i} data-state={right === null ? 'open' : right ? 'right' : 'wrong'}>
          {right === null ? null : right ? <IconCheck /> : <IconCross />}
        </span>
      ))}
    </div>
  );
}
