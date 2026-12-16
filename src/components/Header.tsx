import type { SpeakerGender } from '../kinship/index.ts';

interface HeaderProps {
  speaker: SpeakerGender | null;
  onSpeakerChange: (speaker: SpeakerGender) => void;
  onBrandClick: () => void;
}

export function Header({ speaker, onSpeakerChange, onBrandClick }: HeaderProps) {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <button
          type="button"
          className="brand-button"
          onClick={onBrandClick}
          aria-label="Saino home, reset chain"
        >
          <span className="brand-nepali" lang="ne" translate="no">
            साइनो
          </span>
          <span className="brand-dot" aria-hidden="true" />
          <span className="brand-roman" translate="no">
            Saino
          </span>
        </button>

        <div className="speaker-bar" role="group" aria-label="Who is speaking">
          <span className="speaker-label">I am a</span>
          <div
            className="segmented-control"
            data-unset={speaker === null ? 'true' : 'false'}
          >
            <button
              type="button"
              className="segment-btn"
              aria-pressed={speaker === 'm'}
              onClick={() => onSpeakerChange('m')}
            >
              Man
            </button>
            <button
              type="button"
              className="segment-btn"
              aria-pressed={speaker === 'f'}
              onClick={() => onSpeakerChange('f')}
            >
              Woman
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
