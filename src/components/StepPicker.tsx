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

const SIBLING_AND_CHILD_KEYS: readonly StepId[] = [
  'dai',
  'didi',
  'bhai',
  'bahini',
  'chhora',
  'chhori'
];

function StepKey({ step, onAddStep }: { step: Step; onAddStep: (step: StepId) => void }) {
  return (
    <button type="button" className="key" data-step={step.id} onClick={() => onAddStep(step.id)}>
      <span className="key-word">
        <span className="key-nepali" lang="ne">
          {step.devanagari}
        </span>
        <span className="key-roman">{step.roman}</span>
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

  function focusSpeakerChoice() {
    document.querySelector<HTMLButtonElement>('.speaker-bar .segment-btn')?.focus();
  }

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
          <div className="keys-row keys-row-top">
            <StepKey step={STEPS.buba} onAddStep={onAddStep} />
            <StepKey step={STEPS.ama} onAddStep={onAddStep} />
            {spouse ? (
              <StepKey step={spouse} onAddStep={onAddStep} />
            ) : lastStep === null ? (
              <button
                type="button"
                className="key-slot key-slot-prompt"
                onClick={focusSpeakerChoice}
                aria-label="Spouse: choose Man or Woman first"
              >
                <span className="key-word">Spouse</span>
                <span className="key-english">Pick Man / Woman</span>
              </button>
            ) : (
              <p className="key-slot key-slot-done">
                <span className="key-word">Spouse</span>
                <span className="key-english">Added</span>
              </p>
            )}
          </div>

          <div className="keys-row keys-row-pairs">
            {SIBLING_AND_CHILD_KEYS.map((id) => (
              <StepKey key={id} step={STEPS[id]} onAddStep={onAddStep} />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
