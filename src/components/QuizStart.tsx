import type { RefObject } from 'react';
import type { SpeakerGender } from '../kinship/index.ts';
import { QUIZ_LENGTH, type Challenge } from '../quiz/quiz.ts';
import { Mascot } from './Mascot.tsx';

interface QuizStartProps {
  challenge: Challenge | null;
  broken: boolean;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onStart: (speaker: SpeakerGender) => void;
}

export function QuizStart({ challenge, broken, headingRef, onStart }: QuizStartProps) {
  return (
    <section className="quiz-start">
      {broken ? (
        <p className="poster-card quiz-broken" role="alert">
          That challenge link is broken. Ask your friend to send it again, or play a new quiz.
        </p>
      ) : null}
      <div className="ledge quiz-lineup">
        <Mascot who="hajurama" mood={broken ? 'oops' : 'idle'} />
        <Mascot who="bhanja" mood={broken ? 'oops' : 'cheer'} />
        <Mascot who="maiju" mood={broken ? 'oops' : 'idle'} />
      </div>
      <h1 className="big-line" ref={headingRef} tabIndex={-1}>
        {challenge
          ? `Your friend got ${challenge.score} out of ${QUIZ_LENGTH}. Can you beat that?`
          : 'Do you know what to call them?'}
      </h1>
      <p className="poster-copy">
        {challenge
          ? 'You get the same 10 questions. Are you a man or a woman? Some answers change.'
          : '10 questions. Are you a man or a woman? A man calls his sister’s son bhanja, a woman says chhora.'}
      </p>
      <div className="options">
        <button type="button" className="pill-primary" onClick={() => onStart('m')}>
          I’m a man
        </button>
        <button type="button" className="pill-primary" onClick={() => onStart('f')}>
          I’m a woman
        </button>
      </div>
    </section>
  );
}
