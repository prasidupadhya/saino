import type { CallBackResult, SpeakerGender } from '../kinship/index.ts';

function describeYou(relationLabel: string): string {
  const cleaned = relationLabel.replace(/\s*\((man|woman) speaking\)$/i, '');
  return `You are their ${cleaned.charAt(0).toLowerCase()}${cleaned.slice(1)}`;
}

/** The relative shouts back the word they use for you. */
export function CallbackBubble({
  callback,
  onSelectSpeaker
}: {
  callback: CallBackResult;
  onSelectSpeaker: (speaker: SpeakerGender) => void;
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
            {callback.term.descriptionDevanagari && callback.term.descriptionRoman ? (
              <>
                Described as <span lang="ne">{callback.term.descriptionDevanagari}</span>{' '}
                ({callback.term.descriptionRoman})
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
        <p className="bubble-detail">{callback.reason}</p>
      )}
    </div>
  );
}
