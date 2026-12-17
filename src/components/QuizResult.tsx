import { useState, type RefObject } from 'react';
import type { SpeakerGender } from '../kinship/index.ts';
import { challengeSearch, type QuizQuestion } from '../quiz/quiz.ts';
import { serializeUrlState } from '../utils/urlState.ts';

interface QuizResultProps {
  code: string;
  speaker: SpeakerGender;
  questions: QuizQuestion[];
  picks: string[];
  score: number;
  /** Set when this quiz came from a challenge link. */
  friendScore: number | null;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onPlayAgain: () => void;
}

function verdict(score: number, friendScore: number | null, total: number): string {
  if (friendScore !== null) {
    if (score > friendScore) return `You win! Your friend got ${friendScore}.`;
    if (score < friendScore) return `Your friend wins with ${friendScore}.`;
    return `It’s a tie. Your friend also got ${friendScore}.`;
  }
  if (score === total) return 'Perfect. Every relative would be proud.';
  if (score >= 7) return 'Strong. You’re safe at the next family wedding.';
  if (score >= 4) return 'Not bad. A few relatives may raise an eyebrow.';
  return 'Time to call your hajurama and ask.';
}

export function QuizResult({
  code,
  speaker,
  questions,
  picks,
  score,
  friendScore,
  headingRef,
  onPlayAgain
}: QuizResultProps) {
  const [shareState, setShareState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const total = questions.length;
  const link = `${window.location.origin}${window.location.pathname}${challengeSearch({ code, score })}`;
  const missed = questions.filter((q, i) => q.answer.devanagari !== picks[i]);

  async function handleChallenge() {
    const text = `I got ${score}/${total} on Nepali family words. Can you beat me?`;
    try {
      if (navigator.share) {
        await navigator.share({ text, url: link });
      } else {
        await navigator.clipboard.writeText(`${text} ${link}`);
        setShareState('copied');
      }
    } catch (error) {
      // Closing the share sheet is not a failure.
      if (error instanceof DOMException && error.name === 'AbortError') return;
      setShareState('failed');
    }
  }

  return (
    <section className="quiz-card quiz-result">
      <h1 className="quiz-score" ref={headingRef} tabIndex={-1} data-testid="quiz-score">
        {score}/{total}
      </h1>
      <p className="quiz-verdict">{verdict(score, friendScore, total)}</p>

      <div className="quiz-result-actions">
        <button type="button" className="quiz-primary" onClick={handleChallenge}>
          Challenge a friend
        </button>
        <button type="button" className="quiz-secondary" onClick={onPlayAgain}>
          Play a new quiz
        </button>
      </div>
      <p className="quiz-share-note" role="status">
        {shareState === 'copied' ? 'Link copied. Paste it to a friend.' : null}
        {shareState === 'failed' ? 'Could not copy. Select the link below and copy it.' : null}
      </p>
      {shareState === 'failed' ? (
        <input
          className="quiz-link"
          aria-label="Challenge link"
          readOnly
          value={link}
          onFocus={(event) => event.target.select()}
        />
      ) : null}

      {missed.length > 0 ? (
        <div className="quiz-missed">
          <h2>Words to learn</h2>
          <ul>
            {missed.map((q) => (
              <li key={q.prompt}>
                <a href={`./${serializeUrlState({ speaker, chain: q.chain, answers: q.answers })}`}>
                  {q.prompt}
                </a>
                <span>
                  <span className="devanagari" lang="ne">
                    {q.answer.devanagari}
                  </span>{' '}
                  {q.answer.roman}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
