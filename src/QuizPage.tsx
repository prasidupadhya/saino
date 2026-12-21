import { useEffect, useRef, useState } from 'react';
import { Header } from './components/Header.tsx';
import { SiteFooter } from './components/SiteFooter.tsx';
import { QuizQuestionCard } from './components/QuizQuestionCard.tsx';
import { QuizResult, reaction } from './components/QuizResult.tsx';
import { QuizStart } from './components/QuizStart.tsx';
import type { Gender } from './kinship/index.ts';
import {
  buildQuiz,
  decodeQuizCode,
  newQuizCode,
  parseChallenge,
  QUIZ_POOL_SIZE,
  type QuizQuestion
} from './quiz/quiz.ts';
import { useRouter } from './router.tsx';
import { play } from './utils/sound.ts';

interface Game {
  code: string;
  speaker: Gender;
  questions: QuizQuestion[];
  /** Option picked for each question answered so far. */
  picks: string[];
  /** Question on screen; equals the number of questions when finished. */
  current: number;
}

const RECENT_KEY = 'saino_recent_quiz_v1';
const MAX_RECENT = Math.min(180, QUIZ_POOL_SIZE - 20);

function readRecent(): number[] {
  try {
    const raw = window.localStorage.getItem(RECENT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((n): n is number => Number.isInteger(n)) : [];
  } catch {
    return [];
  }
}

function recordPlayed(code: string) {
  const indexes = decodeQuizCode(code);
  if (!indexes) return;
  try {
    const combined = [...readRecent().filter((n) => !indexes.includes(n)), ...indexes];
    window.localStorage.setItem(RECENT_KEY, JSON.stringify(combined.slice(-MAX_RECENT)));
  } catch {
    // Storage disabled or full; anti-repeat degrades gracefully.
  }
}

function startGame(code: string, speaker: Gender): Game {
  recordPlayed(code);
  return { code, speaker, questions: buildQuiz(code, speaker), picks: [], current: 0 };
}

/** The game lives in this page's history entry, so a refresh or Back returns to the same place. */
function saveGame({ code, speaker, picks, current }: Game, isChallenge: boolean) {
  // A new quiz leaves the friend's link behind, so the address no longer names it.
  const url = isChallenge ? undefined : window.location.pathname;
  window.history.replaceState({ quiz: { code, speaker, picks, current } }, '', url);
}

function restoreGame(): Game | null {
  const saved = (window.history.state as { quiz?: Omit<Game, 'questions'> } | null)?.quiz;
  if (!saved || !decodeQuizCode(saved.code)) return null;
  return { ...saved, questions: buildQuiz(saved.code, saved.speaker) };
}

export function QuizPage() {
  const { route } = useRouter();
  const [{ challenge, broken }] = useState(() => parseChallenge(route.search));
  const [game, setGame] = useState<Game | null>(restoreGame);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (game) saveGame(game, game.code === challenge?.code);
  }, [game, challenge]);

  const screen = game ? `${game.code}-${game.current}` : 'start';
  const shownScreen = useRef(screen);
  useEffect(() => {
    if (shownScreen.current === screen) return;
    shownScreen.current = screen;
    headingRef.current?.focus();
  }, [screen]);

  const score = game
    ? game.questions.filter((q, i) => q.answer.devanagari === game.picks[i]).length
    : 0;
  const friendScore = challenge && challenge.code === game?.code ? challenge.score : null;

  function handlePick(current: Game, word: string) {
    const right = current.questions[current.current]!.answer.devanagari === word;
    play({ kind: right ? 'right' : 'wrong' });
    setGame({ ...current, picks: [...current.picks, word] });
  }

  function handleNext(current: Game) {
    const next = current.current + 1;
    if (next < current.questions.length) play({ kind: 'pop' });
    else play({ kind: reaction(score, friendScore)[1] === 'cheer' ? 'win' : 'finish' });
    setGame({ ...current, current: next });
  }

  return (
    <div className="app-shell">
      <a className="skip-link" href="#quiz">
        Skip to quiz
      </a>
      <Header page="quiz" speaker={game?.speaker ?? null} />

      <main id="quiz" className="quiz container">
        {game === null ? (
          <QuizStart
            challenge={challenge}
            broken={broken}
            headingRef={headingRef}
            onStart={(speaker) =>
              setGame(startGame(challenge?.code ?? newQuizCode(Math.random, readRecent()), speaker))
            }
          />
        ) : game.current < game.questions.length ? (
          <QuizQuestionCard
            key={screen}
            question={game.questions[game.current]!}
            number={game.current + 1}
            total={game.questions.length}
            picks={game.questions.map((q, i) =>
              i < game.picks.length ? q.answer.devanagari === game.picks[i] : null
            )}
            picked={game.picks[game.current] ?? null}
            headingRef={headingRef}
            onPick={(word) => handlePick(game, word)}
            onNext={() => handleNext(game)}
          />
        ) : (
          <QuizResult
            code={game.code}
            speaker={game.speaker}
            questions={game.questions}
            picks={game.picks}
            score={score}
            friendScore={friendScore}
            headingRef={headingRef}
            onPlayAgain={() => setGame(startGame(newQuizCode(Math.random, readRecent()), game.speaker))}
          />
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
