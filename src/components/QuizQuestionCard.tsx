import { useEffect, useRef, type RefObject } from 'react';
import type { QuizQuestion } from '../quiz/quiz.ts';

interface QuizQuestionCardProps {
  question: QuizQuestion;
  number: number;
  total: number;
  score: number;
  picked: string | null;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onPick: (devanagari: string) => void;
  onNext: () => void;
}

export function QuizQuestionCard({
  question,
  number,
  total,
  score,
  picked,
  headingRef,
  onPick,
  onNext
}: QuizQuestionCardProps) {
  const nextRef = useRef<HTMLButtonElement>(null);
  const { answer, options, why } = question;
  const isRight = picked === answer.devanagari;

  useEffect(() => {
    if (picked !== null) nextRef.current?.focus();
  }, [picked]);

  return (
    <section className="quiz-card">
      <div className="quiz-progress">
        <span>
          Question {number} of {total}
        </span>
        <span>Score {score}</span>
      </div>

      <h1 className="quiz-question" ref={headingRef} tabIndex={-1}>
        {question.prompt}
      </h1>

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
              {state === 'right' ? <span className="quiz-option-mark">Right answer</span> : null}
              {state === 'wrong' ? <span className="quiz-option-mark">Your pick</span> : null}
            </button>
          );
        })}
      </div>

      <div className="quiz-feedback" aria-live="polite">
        {picked !== null ? (
          <p>
            <strong>
              {isRight ? 'Right!' : `Not quite. It’s ${answer.roman}.`}
            </strong>{' '}
            {why}
          </p>
        ) : null}
      </div>

      {picked !== null ? (
        <button type="button" className="quiz-primary" ref={nextRef} onClick={onNext}>
          {number === total ? 'See my score' : 'Next question'}
        </button>
      ) : null}
    </section>
  );
}
