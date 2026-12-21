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
  /** The relatives the user has gone inside. */
  base: readonly StepId[];
  /** The relative on show, not gone inside yet. */
  shown: StepId | undefined;
  speaker: Gender | null;
  onTapStep: (step: StepId) => void;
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

export function StepPicker({
  base,
  shown,
  speaker,
  onTapStep,
  onUndo,
  onReset
}: StepPickerProps) {
  const canGoInside = base.length + 1 < MAX_STEPS;
  const spouse: Step | undefined = canAddStep(base, 'shrimati', speaker)
    ? STEPS.shrimati
    : canAddStep(base, 'shriman', speaker)
      ? STEPS.shriman
      : undefined;
  const lastStep = base.length > 0 ? STEPS[base.at(-1)!] : null;

  function stepKey(step: Step) {
    const isShown = step.id === shown;
    return (
      <button
        key={step.id}
        type="button"
        className="key"
        data-step={step.id}
        aria-pressed={isShown}
        onClick={() => onTapStep(step.id)}
      >
        <span className="key-word">
          <span className="key-nepali" lang="ne">
            {step.devanagari}
          </span>
          <span className="key-roman">{step.roman}</span>
        </span>
        <span className="key-english">
          {isShown ? (
            <>
              <span className="sr-only">{step.english}. </span>
              {canGoInside ? 'Tap again ›' : 'Last step'}
            </>
          ) : (
            step.english
          )}
        </span>
      </button>
    );
  }

  function focusSpeakerChoice() {
    const choice = document.querySelector<HTMLElement>('.segmented-control');
    choice?.querySelector<HTMLButtonElement>('.segment-btn')?.focus();
    // After a tap, focus alone shows nothing, so the switch waves.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    choice?.animate({ transform: ['none', 'scale(1.12)', 'none'] }, { duration: 260, iterations: 2 });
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
          ) : shown ? (
            'Tap a relative'
          ) : (
            'Tap your first relative'
          )}
        </h2>
        {lastStep || shown ? (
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

      <div className="keys">
        <div className="keys-row keys-row-top">
          {stepKey(STEPS.buba)}
          {stepKey(STEPS.ama)}
          {spouse ? (
            stepKey(spouse)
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
          {SIBLING_AND_CHILD_KEYS.map((id) => stepKey(STEPS[id]))}
        </div>
      </div>
    </section>
  );
}
