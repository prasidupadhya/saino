import { STEPS_BY_ID, type StepId } from '../kinship/index.ts';
import { IconChevronRight, IconReset, IconUndo } from './Icons.tsx';

interface ChainBarProps {
  chain: readonly StepId[];
  onUndo: () => void;
  onReset: () => void;
  onJumpTo: (length: number) => void;
}

export function ChainBar({ chain, onUndo, onReset, onJumpTo }: ChainBarProps) {
  const hasSteps = chain.length > 0;

  return (
    <section className="chain-section" aria-label="Current relation chain">
      <div className="chain-bar">
        <div className="chain-bar-top">
          <span className="chain-bar-label">Your chain</span>
          <div className="chain-actions">
            <button
              type="button"
              className="action-pill"
              onClick={onUndo}
              disabled={!hasSteps}
              aria-label="Undo last step"
            >
              <IconUndo />
              <span>Undo</span>
            </button>
            <button
              type="button"
              className="action-pill"
              onClick={onReset}
              disabled={!hasSteps}
              aria-label="Start over"
            >
              <IconReset />
              <span>Start over</span>
            </button>
          </div>
        </div>

        <div className="chain-trail">
          {hasSteps ? (
            <button
              type="button"
              className="chain-root-chip"
              onClick={() => onJumpTo(0)}
              aria-label="Reset back to You"
            >
              You
            </button>
          ) : (
            <span className="chain-root-chip chain-root-static">You</span>
          )}

          {chain.length === 0 ? (
            <span className="chain-placeholder">Tap a relative below to start</span>
          ) : (
            chain.map((stepId, index) => {
              const step = STEPS_BY_ID[stepId];
              const isLast = index === chain.length - 1;
              return (
                <span key={`${stepId}-${index}`} className="chain-segment">
                  <span className="chain-arrow" aria-hidden="true">
                    <IconChevronRight />
                  </span>
                  {isLast ? (
                    <span className="chain-step-chip" data-last="true" aria-current="step">
                      <span className="devanagari" lang="ne">
                        {step.devanagari}
                      </span>
                      <span className="chain-step-roman">{step.roman}</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      className="chain-step-chip"
                      data-last="false"
                      onClick={() => onJumpTo(index + 1)}
                      aria-label={`Trim chain to ${step.roman} (${step.english})`}
                    >
                      <span className="devanagari" lang="ne">
                        {step.devanagari}
                      </span>
                      <span className="chain-step-roman">{step.roman}</span>
                    </button>
                  )}
                </span>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
