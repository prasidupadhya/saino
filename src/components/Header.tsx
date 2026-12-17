import type { SpeakerGender } from '../kinship/index.ts';
import { serializeUrlState } from '../utils/urlState.ts';

interface HeaderProps {
  page: 'builder' | 'dictionary' | 'quiz';
  speaker: SpeakerGender | null;
  /** Leave out to hide the Man / Woman switch. */
  onSpeakerChange?: (speaker: SpeakerGender) => void;
}

export function Header({ page, speaker, onSpeakerChange }: HeaderProps) {
  const params = serializeUrlState({ speaker, chain: [], answers: {} });

  return (
    <header className="site-header">
      <div className="container header-inner">
        <div className="brand-mark">
          <span className="brand-nepali" lang="ne" translate="no">
            साइनो
          </span>
          <span className="brand-dot" aria-hidden="true" />
          <span className="brand-roman" translate="no">
            Saino
          </span>
        </div>

        <nav className="site-nav" aria-label="Pages">
          <a href={`./${params}`} aria-current={page === 'builder' ? 'page' : undefined}>
            Builder
          </a>
          <a
            href={`./dictionary.html${params}`}
            aria-current={page === 'dictionary' ? 'page' : undefined}
          >
            Dictionary
          </a>
          <a href="./quiz.html" aria-current={page === 'quiz' ? 'page' : undefined}>
            Quiz
          </a>
        </nav>

        {onSpeakerChange ? (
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
        ) : null}
      </div>
    </header>
  );
}
