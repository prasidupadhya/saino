import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  genderAt,
  STEPS,
  type Answers,
  type Gender,
  type Question,
  type Result,
  type StepId
} from '../kinship/index.ts';
import { AnswerCard, ChangeAnswers } from './AnswerCard.tsx';
import { BigWord, useWordSize } from './BigWord.tsx';
import { CallbackBubble } from './CallbackBubble.tsx';
import { castFor } from './castFor.ts';
import { IconCheck, IconLink } from './Icons.tsx';
import { Ledge, Mascot } from './Mascot.tsx';
import { QuestionOptions } from './QuestionOptions.tsx';
import { SisterSon, You } from './You.tsx';

interface ResultStageProps {
  chain: readonly StepId[];
  speaker: Gender | null;
  answers: Answers;
  result: Result;
  focusResultSignal: number;
  trail: ReactNode;
  onSelectSpeaker: (speaker: Gender) => void;
  onAnswerQuestion: (question: Question, value: string) => void;
  onLoadExample: (chain: StepId[], speakerOverride: Gender | null) => void;
}

const QUICK_EXAMPLES: {
  label: string;
  sub: string;
  chain: StepId[];
  speakerOverride: Gender | null;
}[] = [
  {
    label: 'आमा → दिदी → श्रीमान्',
    sub: 'Mother’s elder sister’s husband',
    chain: ['ama', 'didi', 'shriman'],
    speakerOverride: null
  },
  {
    label: 'दिदी → छोरा',
    sub: 'Sister’s son, said by a man',
    chain: ['didi', 'chhora'],
    speakerOverride: 'm'
  },
  {
    label: 'आमा → भाइ → छोरा',
    sub: 'Cousin (asks age)',
    chain: ['ama', 'bhai', 'chhora'],
    speakerOverride: null
  }
];

function CopyLink() {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopyState('copied');
      window.setTimeout(() => setCopyState('idle'), 2000);
    } catch {
      setCopyState('failed');
    }
  }

  return (
    <button type="button" className="pill-primary share-btn" onClick={handleCopyLink}>
      {copyState === 'copied' ? <IconCheck /> : <IconLink />}
      <span aria-live="polite">
        {copyState === 'copied' ? 'Copied' : copyState === 'failed' ? 'Copy failed' : 'Copy link'}
      </span>
    </button>
  );
}

const SELF_COPY = 'That chain loops right back to you.';
const UNCOVERED_COPY =
  'Saino does not cover this relation yet. We would rather say so plainly than guess a word.';

/** Six or more generations away, families have words that no source we checked lists. */
const FAR_UP_COPY = (
  <>
    We found no title this far back in any source we checked. People say{' '}
    <span lang="ne">पुर्खा</span> purkha, which means any ancestor.
  </>
);
const FAR_DOWN_COPY = (
  <>
    The dictionaries we checked stop at <span lang="ne">खनाति</span> khanati, five generations down.
    Some families go on with <span lang="ne">चनाति</span> chanati and{' '}
    <span lang="ne">सनाति</span> sanati, but we have not found either in any source.
  </>
);

function uncoveredCopy(chain: readonly StepId[]): ReactNode {
  const isAll = (group: 'parent' | 'child') => chain.every((step) => STEPS[step].group === group);
  if (chain.length > 5 && isAll('parent')) return FAR_UP_COPY;
  if (chain.length > 5 && isAll('child')) return FAR_DOWN_COPY;
  return UNCOVERED_COPY;
}

function announce(result: Result): string {
  switch (result.kind) {
    case 'resolved': {
      const back =
        result.callback.kind === 'resolved'
          ? ` They call you back ${result.callback.term.devanagari}, ${result.callback.term.roman}.`
          : '';
      return `${result.term.devanagari}, ${result.term.roman}.${back}`;
    }
    case 'question':
      return result.question.prompt;
    case 'self':
      return SELF_COPY;
    case 'uncovered':
      return UNCOVERED_COPY;
    case 'empty':
      return '';
  }
}

export function ResultStage({
  chain,
  speaker,
  answers,
  result,
  focusResultSignal,
  trail,
  onSelectSpeaker,
  onAnswerQuestion,
  onLoadExample
}: ResultStageProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const wordSize = useWordSize(result.kind === 'resolved' ? result.term.devanagari : '');

  useEffect(() => {
    if (focusResultSignal > 0) headingRef.current?.focus();
  }, [focusResultSignal]);

  const title = (text: string) => (
    <h1 className="big-line" ref={headingRef} tabIndex={-1} data-long={text.length > 30}>
      {text}
    </h1>
  );

  // A new answer drops a new word. The relative only climbs up again when it is someone else.
  const landKey = `${chain.join('.')}-${JSON.stringify(answers)}`;

  const relative =
    result.kind === 'resolved'
      ? castFor(result.chain, genderAt(result.chain, speaker ?? 'm'), result.term.roman)
      : null;

  return (
    <div className="answer">
      <section className="poster" data-kind={result.kind} aria-label="Relation result">
        <div className="sr-only" aria-live="polite" aria-atomic="true">
          {announce(result)}
        </div>

        {result.kind === 'resolved' ? (
          <>
            <div className="word-box" style={wordSize}>
              <div className="word-shelf">
                <BigWord
                  key={landKey}
                  text={result.term.devanagari}
                  lang="ne"
                  testId="result-devanagari"
                  headingRef={headingRef}
                />
                <div className="perch">
                  {relative ? <Mascot key={relative} who={relative} mood="happy" /> : null}
                  <CallbackBubble callback={result.callback} onSelectSpeaker={onSelectSpeaker} />
                </div>
              </div>
            </div>
            <div className="word-caption">
              <div>
                <p className="word-roman" data-testid="result-roman">
                  {result.term.roman}
                </p>
                <p className="word-relation">{result.term.relationLabel}</p>
              </div>
              <CopyLink key={landKey} />
            </div>
          </>
        ) : result.kind === 'question' ? (
          <>
            {result.question.kind === 'speaker' ? (
              <You speaker={speaker} />
            ) : (
              <Ledge who="hajurama" mood="idle" />
            )}
            {title(result.question.prompt)}
            <p className="poster-copy">
              {(result.question.kind === 'speaker' ? result.question.detail : undefined) ||
                'Nepali uses a different word depending on this detail.'}
            </p>
            <QuestionOptions
              question={result.question}
              selected={
                result.question.kind === 'speaker' ? speaker : answers[result.question.position]
              }
              size="main"
              onAnswer={onAnswerQuestion}
            />
          </>
        ) : result.kind === 'self' ? (
          <>
            <You speaker={speaker} />
            {title('That’s you')}
            <p className="poster-copy">{SELF_COPY}</p>
          </>
        ) : result.kind === 'uncovered' ? (
          <>
            <Ledge who={castFor(chain, genderAt(chain, speaker ?? 'm'))} mood="oops" />
            {title('Not\u00a0covered yet')}
            <p className="poster-copy">{uncoveredCopy(chain)}</p>
          </>
        ) : (
          <>
            <You speaker={speaker} greet>
              <SisterSon speaker={speaker} />
            </You>
            {title('What do I call them?')}
            <p className="poster-copy">
              Tap a relative to see the word and what they call you back. Double tap to build from
              them.
            </p>
            <div className="examples" role="group" aria-label="Try an example">
              {QUICK_EXAMPLES.map((example) => (
                <button
                  key={example.label}
                  type="button"
                  className="pill-outline example"
                  onClick={() => onLoadExample(example.chain, example.speakerOverride)}
                >
                  <span lang="ne">{example.label}</span>
                  <span className="example-sub">{example.sub}</span>
                </button>
              ))}
            </div>
          </>
        )}

        {trail}
      </section>

      {result.kind === 'resolved' ? (
        <AnswerCard result={result} answers={answers} onAnswerQuestion={onAnswerQuestion} />
      ) : result.kind === 'self' && result.answered.length > 0 ? (
        <div className="poster-card answer-card">
          <ChangeAnswers
            questions={result.answered}
            answers={answers}
            onAnswerQuestion={onAnswerQuestion}
          />
        </div>
      ) : null}
    </div>
  );
}
