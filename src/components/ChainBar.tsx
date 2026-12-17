import { MAX_UI_STEPS, STEPS_BY_ID, type StepId } from '../kinship/index.ts';
import { IconChevronRight } from './Icons.tsx';

interface ChainBarProps {
  chain: readonly StepId[];
  onJumpTo: (length: number) => void;
}

export function ChainBar({ chain, onJumpTo }: ChainBarProps) {
  if (chain.length === 0) return null;
  const left = MAX_UI_STEPS - chain.length;

  return (
    <section className="chain-trail" aria-label="Current relation chain">
      <button
        type="button"
        className="chain-link"
        onClick={() => onJumpTo(0)}
        aria-label="You: go back to the start"
      >
        <span className="tag">You</span>
      </button>

      {chain.map((stepId, index) => {
        const step = STEPS_BY_ID[stepId];
        const isLast = index === chain.length - 1;
        return (
          <span key={`${stepId}-${index}`} className="chain-segment">
            <IconChevronRight />
            {isLast ? (
              <span className="chain-link" aria-current="step">
                <span className="tag tag-solid" lang="ne">
                  {step.devanagari}
                </span>
              </span>
            ) : (
              <button
                type="button"
                className="chain-link"
                onClick={() => onJumpTo(index + 1)}
                aria-label={`Trim chain to ${step.roman} (${step.english})`}
              >
                <span className="tag" lang="ne">
                  {step.devanagari}
                </span>
              </button>
            )}
          </span>
        );
      })}

      {left > 0 && left <= 2 ? (
        <span className="chain-left">
          {left} {left === 1 ? 'step' : 'steps'} left
        </span>
      ) : null}
    </section>
  );
}
