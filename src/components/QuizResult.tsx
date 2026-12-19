import { useState, type RefObject } from 'react';
import type { Gender } from '../kinship/index.ts';
import { challengeSearch, type QuizQuestion } from '../quiz/quiz.ts';
import { buildHref, RouteLink, useRouter } from '../router.tsx';
import { serializeUrlState } from '../utils/urlState.ts';
import { useWordSize } from './BigWord.tsx';
import { Confetti } from './Confetti.tsx';
import { Mascot, type MascotMood, type MascotWho } from './Mascot.tsx';
import { QuizPips } from './QuizPips.tsx';

interface QuizResultProps {
  code: string;
  speaker: Gender;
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

/** Who turns up for this score. Nobody looks cross: low scores get a friendly wave. */
export function reaction(score: number, friendScore: number | null): [MascotWho, MascotMood] {
  if (friendScore !== null) {
    if (score > friendScore) return ['bhanji', 'cheer'];
    return score < friendScore ? ['bhanja', 'oops'] : ['maiju', 'happy'];
  }
  if (score === 10) return ['hajurbuba', 'cheer'];
  if (score >= 7) return ['mama', 'cheer'];
  return score >= 4 ? ['maiju', 'idle'] : ['hajurama', 'happy'];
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
  const { route } = useRouter();
  const [shareState, setShareState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const total = questions.length;
  const link = `${window.location.origin}${buildHref(route.base, 'quiz', challengeSearch({ code, score }))}`;
  const scoreText = `${score}/${total}`;
  const scoreSize = useWordSize(scoreText);
  const [who, mood] = reaction(score, friendScore);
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
    <section className="quiz-result">
      <div className="word-box" style={scoreSize}>
        <div className="word-shelf">
          <h1 className="big-word" ref={headingRef} tabIndex={-1} data-testid="quiz-score">
            {scoreText}
          </h1>
          <div className="perch ledge">
            <Mascot who={who} mood={mood} />
            <p className="bubble">{verdict(score, friendScore, total)}</p>
            {mood === 'cheer' ? <Confetti pieces={26} /> : null}
          </div>
        </div>
      </div>
      <QuizPips picks={questions.map((q, i) => q.answer.devanagari === picks[i])} />
      <p className="quiz-subject">on Nepali family words</p>

      <div className="options">
        <button type="button" className="pill-primary" onClick={handleChallenge}>
          Challenge a friend
        </button>
        <button type="button" className="pill-outline" onClick={onPlayAgain}>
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
          <h2 className="section-title">Words to learn</h2>
          <ul className="poster-card">
            {missed.map((q) => (
              <li key={q.prompt}>
                <p className="bubble-word">
                  <span lang="ne">{q.answer.devanagari}</span>{' '}
                  <span className="bubble-roman">{q.answer.roman}</span>
                </p>
                <RouteLink
                  page="builder"
                  search={serializeUrlState({ speaker, chain: q.chain, answers: q.answers })}
                >
                  {q.prompt}
                </RouteLink>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
