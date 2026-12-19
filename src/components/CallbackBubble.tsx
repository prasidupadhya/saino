import type { CallBack, Gender } from '../kinship/index.ts';
import { SpokenWords } from './SpokenWords.tsx';

function describeYou(relationLabel: string): string {
  return `You are their ${relationLabel.charAt(0).toLowerCase()}${relationLabel.slice(1)}`;
}

/** The relative shouts back the word they use for you. */
export function CallbackBubble({
  callback,
  onSelectSpeaker
}: {
  callback: CallBack;
  onSelectSpeaker: (speaker: Gender) => void;
}) {
  return (
    <div className="bubble" data-testid="callback-box">
      <p className="bubble-lead">They call you back</p>
      {callback.kind === 'resolved' ? (
        <>
          <p className="bubble-word">
            <span lang="ne" data-testid="callback-devanagari">
              {callback.term.devanagari}
            </span>{' '}
            <span className="bubble-roman" data-testid="callback-roman">
              {callback.term.roman}
            </span>
          </p>
          <p className="bubble-detail">
            {callback.term.description ? (
              <>
                Described as <span lang="ne">{callback.term.description.devanagari}</span> (
                {callback.term.description.roman})
              </>
            ) : callback.term.address ? (
              <>
                To your face, <SpokenWords term={callback.term} whose="your" />
              </>
            ) : (
              describeYou(callback.term.relationLabel)
            )}
          </p>
        </>
      ) : callback.kind === 'needs-speaker' ? (
        <>
          <p className="bubble-detail">That depends. Who are you?</p>
          <div className="options">
            <button
              type="button"
              className="pill-outline"
              aria-label="I am a Man"
              onClick={() => onSelectSpeaker('m')}
            >
              Man
            </button>
            <button
              type="button"
              className="pill-outline"
              aria-label="I am a Woman"
              onClick={() => onSelectSpeaker('f')}
            >
              Woman
            </button>
          </div>
        </>
      ) : (
        <p className="bubble-detail">Saino does not have a verified word for their side yet.</p>
      )}
    </div>
  );
}
