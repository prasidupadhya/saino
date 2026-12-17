import { useEffect, useRef, useState, type ReactNode } from 'react';
import type {
  DisambiguationAnswers,
  QuestionKind,
  ResolutionResult,
  SpeakerGender,
  StepId
} from '../kinship/index.ts';
import { AnswerCard, ChangeAnswers } from './AnswerCard.tsx';
import { BigWord, useWordSize } from './BigWord.tsx';
import { CallbackBubble } from './CallbackBubble.tsx';
import { castFor } from './castFor.ts';
import { IconCheck, IconLink } from './Icons.tsx';
import { Ledge, Mascot } from './Mascot.tsx';
import { QuestionOptions } from './QuestionOptions.tsx';

interface ResultStageProps {
  chain: readonly StepId[];
  speaker: SpeakerGender | null;
  answers: DisambiguationAnswers;
  result: ResolutionResult;
  focusResultSignal: number;
  trail: ReactNode;
  onSelectSpeaker: (speaker: SpeakerGender) => void;
  onAnswerQuestion: (questionKey: string, kind: QuestionKind, value: string) => void;
  onLoadExample: (chain: StepId[], speakerOverride: SpeakerGender | null) => void;
}

const QUICK_EXAMPLES: {
  label: string;
  sub: string;
  chain: StepId[];
  speakerOverride: SpeakerGender | null;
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

function announce(result: ResolutionResult): string {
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
      return result.explanation;
    case 'uncovered':
      return result.message;
    default:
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

  // Remount only when the answer changes, so the word lands once per answer.
  const landKey = `${chain.join('.')}-${JSON.stringify(answers)}`;

  return (
    <>
      <section className="poster" data-kind={result.kind} aria-label="Relation result">
        <div className="sr-only" aria-live="polite" aria-atomic="true">
          {announce(result)}
        </div>

        {result.kind === 'resolved' ? (
          <>
            <div className="word-box" style={wordSize} key={landKey}>
              <div className="word-shelf">
                <BigWord
                  text={result.term.devanagari}
                  lang="ne"
                  testId="result-devanagari"
                  headingRef={headingRef}
                />
                <div className="perch">
                  <Mascot who={castFor(result.canonicalChain, result.targetGender)} mood="happy" />
                  <CallbackBubble callback={result.callback} onSelectSpeaker={onSelectSpeaker} />
                </div>
              </div>
            </div>
            <div className="word-caption">
              <p className="word-roman" data-testid="result-roman">
                {result.term.roman}
              </p>
              <CopyLink key={landKey} />
              <p className="word-relation">{result.term.relationLabel}</p>
            </div>
          </>
        ) : result.kind === 'question' ? (
          <>
            <Ledge who="hajurama" mood="idle" />
            {title(result.question.prompt)}
            <p className="poster-copy">Nepali uses a different word depending on this detail.</p>
            <QuestionOptions
              question={result.question}
              selected={
                result.question.id === 'speaker' ? speaker : answers[result.question.key]
              }
              size="main"
              onAnswer={onAnswerQuestion}
            />
          </>
        ) : result.kind === 'self' ? (
          <>
            <Ledge who={speaker === 'f' ? 'bhanji' : 'bhanja'} mood="cheer" />
            {title('That’s you')}
            <p className="poster-copy">{result.explanation}</p>
          </>
        ) : result.kind === 'uncovered' ? (
          <>
            <Ledge who="hajurbuba" mood="oops" />
            {title('Not\u00a0covered yet')}
            <p className="poster-copy">{result.message}</p>
          </>
        ) : (
          <>
            <Ledge who="maiju" mood="idle" />
            {title('What do I call them?')}
            <p className="poster-copy">
              Tap relatives one step at a time. You get the Nepali word, why it is used, and what
              they call you back.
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
      ) : result.kind === 'self' && result.activeQuestions?.length ? (
        <div className="poster-card answer-card">
          <ChangeAnswers
            questions={result.activeQuestions}
            answers={answers}
            onAnswerQuestion={onAnswerQuestion}
          />
        </div>
      ) : null}
    </>
  );
}
