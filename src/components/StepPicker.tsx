import {
  getAvailableNextSteps,
  MAX_UI_STEPS,
  STEPS_BY_ID,
  type SpeakerGender,
  type StepDef,
  type StepGroup,
  type StepId
} from '../kinship/index.ts';

interface StepPickerProps {
  chain: readonly StepId[];
  speaker: SpeakerGender | null;
  onAddStep: (step: StepId) => void;
}

const GROUP_ORDER: readonly { key: StepGroup; label: string }[] = [
  { key: 'parents', label: 'Parents' },
  { key: 'siblings', label: 'Siblings' },
  { key: 'spouse', label: 'Spouse' },
  { key: 'children', label: 'Children' }
];

export function StepPicker({ chain, speaker, onAddStep }: StepPickerProps) {
  const nextSteps = getAvailableNextSteps(chain, speaker);
  const grouped = new Map<StepGroup, StepDef[]>();

  for (const step of nextSteps) {
    const bucket = grouped.get(step.group) ?? [];
    bucket.push(step);
    grouped.set(step.group, bucket);
  }

  const lastStep = chain.length > 0 ? STEPS_BY_ID[chain[chain.length - 1]] : null;
  const showSpouseHint = chain.length === 0 && speaker === null;

  return (
    <section className="picker-section" aria-label="Next relation step">
      <div className="picker-card">
        <div className="picker-header">
          <h2 className="picker-title">
            {lastStep ? (
              <>
                Next from{' '}
                <span className="devanagari" lang="ne">
                  {lastStep.devanagari}
                </span>{' '}
                ({lastStep.english.toLowerCase()})
              </>
            ) : (
              'Tap your first relative'
            )}
          </h2>
          <span className="picker-count">
            {chain.length}/{MAX_UI_STEPS} steps
          </span>
        </div>

        {nextSteps.length === 0 ? (
          <p className="picker-limit-note">
            Reached {MAX_UI_STEPS} steps. Undo a step or start over to build another relation.
          </p>
        ) : (
          <div className="step-groups">
            {GROUP_ORDER.map(({ key, label }) => {
              const items = grouped.get(key);

              if (key === 'spouse' && showSpouseHint) {
                return (
                  <div key={key} className="step-group">
                    <span className="step-group-label">{label}</span>
                    <p className="spouse-disabled-hint">
                      Pick Man or Woman at the top to add husband or wife.
                    </p>
                  </div>
                );
              }

              if (!items || items.length === 0) return null;

              return (
                <div key={key} className="step-group">
                  <span className="step-group-label">{label}</span>
                  <div className="step-grid">
                    {items.map((step) => (
                      <button
                        key={step.id}
                        type="button"
                        className="step-btn"
                        data-step={step.id}
                        onClick={() => onAddStep(step.id)}
                      >
                        <span className="step-btn-nepali" lang="ne">
                          {step.devanagari}
                        </span>
                        <span className="step-btn-sub">
                          {step.roman} · {step.english}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
