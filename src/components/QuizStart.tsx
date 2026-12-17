import type { RefObject } from 'react';
import type { SpeakerGender } from '../kinship/index.ts';
import { QUIZ_LENGTH, type Challenge } from '../quiz/quiz.ts';

interface QuizStartProps {
  challenge: Challenge | null;
  broken: boolean;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onStart: (speaker: SpeakerGender) => void;
}

export function QuizStart({ challenge, broken, headingRef, onStart }: QuizStartProps) {
  return (
    <section className="quiz-card quiz-start">
      {broken ? (
        <p className="quiz-broken" role="alert">
          That challenge link is broken. Ask your friend to send it again, or play a new quiz.
        </p>
      ) : null}
      <h1 className="quiz-title" ref={headingRef} tabIndex={-1}>
        {challenge
          ? `Your friend got ${challenge.score} out of ${QUIZ_LENGTH}. Can you beat that?`
          : 'Do you know what to call them?'}
      </h1>
      <p className="quiz-lead">
        {challenge
          ? 'You get the same 10 questions. Are you a man or a woman? Some answers change.'
          : '10 questions. Are you a man or a woman? A man calls his sister’s son bhanja, a woman says chhora.'}
      </p>
      <div className="quiz-start-actions">
        <button type="button" className="quiz-primary" onClick={() => onStart('m')}>
          I’m a man
        </button>
        <button type="button" className="quiz-primary" onClick={() => onStart('f')}>
          I’m a woman
        </button>
      </div>
    </section>
  );
}
