import {
  canAddStep,
  MAX_STEPS,
  STEPS,
  type Gender,
  type Step,
  type StepId
} from '../kinship/index.ts';
import { IconUndo } from './Icons.tsx';

interface StepPickerProps {
  chain: readonly StepId[];
  speaker: Gender | null;
  onAddStep: (step: StepId) => void;
  onUndo: () => void;
  onReset: () => void;
}

/** Three by three, and every relative keeps the same place after each tap. */
const KEYS: readonly (StepId | 'spouse')[] = [
  'buba', 'ama', 'spouse',
  'dai', 'didi', 'chhora',
  'bhai', 'bahini', 'chhori'
];

function StepKey({ step, onAddStep }: { step: Step; onAddStep: (step: StepId) => void }) {
  return (
    <button type="button" className="key" data-step={step.id} onClick={() => onAddStep(step.id)}>
      <span className="key-word">
        <span lang="ne">{step.devanagari}</span> <span className="key-roman">{step.roman}</span>
      </span>
      <span className="key-english">{step.english}</span>
    </button>
  );
}

export function StepPicker({ chain, speaker, onAddStep, onUndo, onReset }: StepPickerProps) {
  const atLimit = chain.length >= MAX_STEPS;
  const spouse: Step | undefined = canAddStep(chain, 'shrimati', speaker)
    ? STEPS.shrimati
    : canAddStep(chain, 'shriman', speaker)
      ? STEPS.shriman
      : undefined;
  const lastStep = chain.length > 0 ? STEPS[chain[chain.length - 1]!] : null;

  return (
    <section className="picker" aria-label="Next relation step">
      <div className="picker-head">
        <h2 className="picker-title">
          {lastStep ? (
            <>
              Next from <span lang="ne">{lastStep.devanagari}</span>
              <span className="sr-only"> ({lastStep.english.toLowerCase()})</span>
            </>
          ) : (
            'Tap your first relative'
          )}
        </h2>
        {lastStep ? (
          <div className="picker-actions">
            <button
              type="button"
              className="pill-quiet"
              onClick={onUndo}
              aria-label="Undo last step"
            >
              <IconUndo />
              Undo
            </button>
            <button type="button" className="pill-quiet" onClick={onReset}>
              Start over
            </button>
          </div>
        ) : null}
      </div>

      {atLimit ? (
        <p className="picker-limit">
          That’s {MAX_STEPS} steps, the most Saino can follow. Undo one or start over.
        </p>
      ) : (
        <div className="keys">
          {KEYS.map((key) => {
            if (key !== 'spouse') {
              return <StepKey key={key} step={STEPS[key]} onAddStep={onAddStep} />;
            }
            if (spouse) return <StepKey key={key} step={spouse} onAddStep={onAddStep} />;
            return (
              <p key={key} className="key-empty">
                <span className="key-word">Spouse</span>
                <span className="key-english">
                  {lastStep === null ? 'Man or woman?' : 'Already added'}
                </span>
              </p>
            );
          })}
        </div>
      )}
    </section>
  );
}
