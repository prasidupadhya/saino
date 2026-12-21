import { useEffect, useRef, type RefObject } from 'react';
import { STEPS } from '../kinship/index.ts';
import type { QuizQuestion } from '../quiz/quiz.ts';
import { castFor } from './castFor.ts';
import { Confetti } from './Confetti.tsx';
import { IconCheck, IconCross } from './Icons.tsx';
import { Mascot } from './Mascot.tsx';
import { QuizPips } from './QuizPips.tsx';

interface QuizQuestionCardProps {
  question: QuizQuestion;
  number: number;
  total: number;
  /** Right, wrong or not answered yet, for each question in the quiz. */
  picks: (boolean | null)[];
  picked: string | null;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onPick: (devanagari: string) => void;
  onNext: () => void;
}

export function QuizQuestionCard({
  question,
  number,
  total,
  picks,
  picked,
  headingRef,
  onPick,
  onNext
}: QuizQuestionCardProps) {
  const nextRef = useRef<HTMLButtonElement>(null);
  const { answer, options, why, chain } = question;
  const isRight = picked === answer.devanagari;
  const relative = castFor(chain, STEPS[chain[chain.length - 1]!].gender, question.relative);

  useEffect(() => {
    if (picked !== null) nextRef.current?.focus();
  }, [picked]);

  return (
    <section className="quiz-question">
      <div className="quiz-progress">
        <span>
          Question {number} of {total}
        </span>
        <span>Score {picks.filter(Boolean).length}</span>
        <QuizPips picks={picks} fresh={picked === null ? undefined : number - 1} />
      </div>

      <div className="perch">
        <Mascot who={relative} mood={picked === null ? 'idle' : isRight ? 'cheer' : 'oops'} />
        <h1 className="bubble" ref={headingRef} tabIndex={-1}>
          {question.prompt}
        </h1>
        {isRight ? <Confetti /> : null}
      </div>

      <div className="quiz-options" role="group" aria-label="Answers">
        {options.map((option) => {
          const isAnswer = option.devanagari === answer.devanagari;
          const isPicked = option.devanagari === picked;
          const state =
            picked === null ? 'open' : isAnswer ? 'right' : isPicked ? 'wrong' : 'other';
          return (
            <button
              key={option.devanagari}
              type="button"
              className="quiz-option"
              data-state={state}
              disabled={picked !== null}
              onClick={() => onPick(option.devanagari)}
            >
              <span className="quiz-option-nepali" lang="ne">
                {option.devanagari}
              </span>
              <span className="quiz-option-roman">{option.roman}</span>
              {state === 'right' ? (
                <span className="quiz-option-mark">
                  <IconCheck /> Right answer
                </span>
              ) : null}
              {state === 'wrong' ? (
                <span className="quiz-option-mark">
                  <IconCross /> Your pick
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      <div className="quiz-after" data-open={picked !== null}>
        <div aria-live="polite">
          {picked !== null ? (
            <>
              <p className="quiz-verdict">
                {isRight ? 'Right!' : `Not quite. It’s ${answer.roman}.`}
              </p>
              <p>{why}</p>
            </>
          ) : null}
        </div>
        {picked !== null ? (
          <button type="button" className="pill-primary" ref={nextRef} onClick={onNext}>
            {number === total ? 'See my score' : 'Next question'}
          </button>
        ) : (
          <p className="quiz-hint">No asking the family group chat.</p>
        )}
      </div>
    </section>
  );
}
