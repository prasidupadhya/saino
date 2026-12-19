import type { Gender } from '../kinship/index.ts';
import { RouteLink } from '../router.tsx';
import { serializeUrlState } from '../utils/urlState.ts';
import { SoundToggle } from './SoundToggle.tsx';

interface HeaderProps {
  page: 'builder' | 'dictionary' | 'quiz';
  speaker: Gender | null;
  /** Leave out to hide the Man / Woman switch. */
  onSpeakerChange?: (speaker: Gender) => void;
}

export function Header({ page, speaker, onSpeakerChange }: HeaderProps) {
  const params = serializeUrlState({ speaker, chain: [], answers: {} });

  return (
    <header className="site-header">
      <div className="container header-inner">
        <RouteLink className="brand-mark" page="builder" search={params} aria-label="Saino home">
          <span className="brand-nepali" lang="ne" translate="no">
            साइनो
          </span>
          <span className="brand-roman" translate="no">
            Saino
          </span>
        </RouteLink>

        <nav className="site-nav" aria-label="Pages">
          <RouteLink
            page="builder"
            search={params}
            aria-current={page === 'builder' ? 'page' : undefined}
          >
            Builder
          </RouteLink>
          <RouteLink
            page="dictionary"
            search={params}
            aria-current={page === 'dictionary' ? 'page' : undefined}
          >
            Dictionary
          </RouteLink>
          <RouteLink page="quiz" aria-current={page === 'quiz' ? 'page' : undefined}>
            Quiz
          </RouteLink>
        </nav>
        <SoundToggle />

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
