import { useEffect, useRef, useState } from 'react';
import {
  formatChainNepali,
  type DisambiguationAnswers,
  type QuestionKind,
  type ResolutionResult,
  type ReviewStatus,
  type SpeakerGender,
  type StepId,
  type TermEntry
} from '../kinship/index.ts';
import { IconAlert, IconCheck, IconLink } from './Icons.tsx';

interface ResultStageProps {
  chain: readonly StepId[];
  speaker: SpeakerGender | null;
  answers: DisambiguationAnswers;
  result: ResolutionResult;
  focusResultSignal: number;
  onSelectSpeaker: (speaker: SpeakerGender) => void;
  onAnswerQuestion: (questionKey: string, kind: QuestionKind, value: string) => void;
  onLoadExample: (
    chain: StepId[],
    speakerOverride: SpeakerGender | null,
    answers?: DisambiguationAnswers
  ) => void;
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
    sub: 'As a man: sister’s son (changes for a woman)',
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

function getReviewHeading(status: ReviewStatus | undefined): string {
  if (status === 'disputed') return 'Sources disagree:';
  if (status === 'single-source') return 'Limited reference:';
  return 'Inferred for review:';
}

function formatCallBackPerspective(relationLabel: string): string {
  const cleaned = relationLabel.replace(/\s*\((man|woman) speaking\)$/i, '');
  return `You are their ${cleaned.charAt(0).toLowerCase()}${cleaned.slice(1)}`;
}

function ReviewNotice({
  term,
  prefix
}: {
  term: TermEntry;
  prefix?: string;
}) {
  if (!term.reviewStatus || !term.reviewNote) return null;
  const heading = prefix
    ? `${prefix} (${getReviewHeading(term.reviewStatus).replace(':', '')}):`
    : getReviewHeading(term.reviewStatus);

  return (
    <div className="review-flag" role="note">
      <IconAlert />
      <div>
        <strong>{heading}</strong>{' '}
        <span className="review-flag-body">{term.reviewNote}</span>
      </div>
    </div>
  );
}

export function ResultStage({
  chain,
  speaker,
  answers,
  result,
  focusResultSignal,
  onSelectSpeaker,
  onAnswerQuestion,
  onLoadExample
}: ResultStageProps) {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    setCopyState('idle');
  }, [chain, speaker, answers]);

  useEffect(() => {
    if (focusResultSignal > 0) {
      headingRef.current?.focus();
    }
  }, [focusResultSignal]);

  async function handleCopyLink() {
    const shareUrl = window.location.href;
    if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
      setCopyState('failed');
      return;
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopyState('copied');
      window.setTimeout(() => setCopyState('idle'), 2000);
    } catch {
      setCopyState('failed');
    }
  }

  const revealKey = `${result.kind}-${chain.join('.')}-${speaker ?? 'u'}-${JSON.stringify(answers)}`;

  const announcement =
    result.kind === 'resolved'
      ? `${result.term.devanagari}, ${result.term.roman}. ${
          result.callback.kind === 'resolved'
            ? `They call you back ${result.callback.term.devanagari}, ${result.callback.term.roman}.`
            : ''
        }`
      : result.kind === 'question'
        ? result.question.prompt
        : result.kind === 'self'
          ? result.explanation
          : result.kind === 'uncovered'
            ? result.message
            : '';

  return (
    <section className="result-column" aria-label="Relation result">
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>

      {result.kind === 'empty' ? (
        <div className="result-card">
          <div>
            <h1 className="empty-stage-title" ref={headingRef} tabIndex={-1}>
              Build a Nepali family relation
            </h1>
            <p className="empty-stage-copy">
              Pick Man or Woman at the top, then tap relatives one step at a time to see the Nepali
              word, why it is used, and what they call you back.
            </p>
          </div>

          <div className="examples-list" role="group" aria-label="Try an example">
            {QUICK_EXAMPLES.map((ex) => (
              <button
                key={ex.label}
                type="button"
                className="example-pill"
                onClick={() => onLoadExample(ex.chain, ex.speakerOverride)}
              >
                <span className="devanagari" lang="ne">
                  {ex.label}
                </span>
                <span className="example-pill-sub">{ex.sub}</span>
              </button>
            ))}
          </div>
        </div>
      ) : result.kind === 'self' ? (
        <div className="result-card">
          <h1 className="status-title" ref={headingRef} tabIndex={-1}>
            That’s you
          </h1>
          <p className="status-copy">{result.explanation}</p>
          {result.activeQuestions?.map((q) => (
            <div key={q.key} className="question-box question-box-inline">
              <p className="question-prompt">{q.prompt}</p>
              <div className="question-options">
                {q.options.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    className="option-pill"
                    aria-pressed={answers[q.key] === opt.value}
                    onClick={() => onAnswerQuestion(q.key, q.id, opt.value)}
                  >
                    <span>{opt.label}</span>
                    {opt.nepaliHint ? (
                      <span className="option-pill-hint" lang="ne">
                        {opt.nepaliHint}
                      </span>
                    ) : null}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : result.kind === 'question' ? (
        <div className="result-card">
          <div>
            <h1 className="status-title" ref={headingRef} tabIndex={-1}>
              One quick question
            </h1>
            <p className="status-copy">
              Nepali uses a different word depending on this detail.
            </p>
          </div>

          <div className="question-box">
            <p className="question-prompt">{result.question.prompt}</p>
            <div className="question-options">
              {result.question.options.map((opt) => {
                const selectedValue =
                  result.question.id === 'speaker' ? speaker : answers[result.question.key];
                return (
                  <button
                    key={opt.value}
                    type="button"
                    className="option-pill"
                    aria-pressed={selectedValue === opt.value}
                    onClick={() =>
                      onAnswerQuestion(result.question.key, result.question.id, opt.value)
                    }
                  >
                    <span>{opt.label}</span>
                    {opt.nepaliHint ? (
                      <span className="option-pill-hint" lang="ne">
                        {opt.nepaliHint}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : result.kind === 'uncovered' ? (
        <div className="result-card">
          <h1 className="status-title" ref={headingRef} tabIndex={-1}>
            Not covered yet
          </h1>
          <p className="status-copy">{result.message}</p>
          <p className="status-copy">
            Chain built:{' '}
            <span className="devanagari" lang="ne">
              {formatChainNepali(chain)}
            </span>
          </p>
        </div>
      ) : (
        <div className="result-card">
          <div className="result-top-row">
            <div className="word-stack result-reveal" key={revealKey}>
              <h1
                className="hero-devanagari"
                lang="ne"
                data-testid="result-devanagari"
                ref={headingRef}
                tabIndex={-1}
              >
                {result.term.devanagari}
              </h1>
              <div className="hero-roman-row">
                <span className="hero-roman" data-testid="result-roman">
                  {result.term.roman}
                </span>
                <span className="hero-relation-label">{result.term.relationLabel}</span>
              </div>
            </div>

            <button
              type="button"
              className="share-btn"
              onClick={handleCopyLink}
              aria-label="Copy link to this relation"
            >
              {copyState === 'copied' ? <IconCheck /> : <IconLink />}
              <span>
                {copyState === 'copied'
                  ? 'Copied'
                  : copyState === 'failed'
                    ? 'Copy failed'
                    : 'Copy link'}
              </span>
            </button>
          </div>

          {result.term.descriptionDevanagari && result.term.descriptionRoman ? (
            <div className="description-strip" role="group" aria-label="How to describe the relation">
              <span className="split-label">
                Call them <strong className="devanagari" lang="ne">{result.term.devanagari}</strong> to
                their face · Describe the relation as
              </span>
              <span className="description-value">
                <span className="devanagari" lang="ne">
                  {result.term.descriptionDevanagari}
                </span>{' '}
                <span className="split-roman">{result.term.descriptionRoman}</span>
              </span>
            </div>
          ) : null}

          <p className="reason-text" data-testid="result-reason">
            {result.term.reason}
          </p>

          <div className="callback-box" data-testid="callback-box">
            {result.callback.kind === 'resolved' ? (
              <div className="callback-meta">
                <span className="callback-heading">They call you back</span>
                <div className="callback-word-row">
                  <span className="callback-devanagari" lang="ne" data-testid="callback-devanagari">
                    {result.callback.term.devanagari}
                  </span>
                  <span className="callback-roman" data-testid="callback-roman">
                    {result.callback.term.roman}
                  </span>
                </div>
                {result.callback.term.descriptionDevanagari &&
                result.callback.term.descriptionRoman ? (
                  <p className="callback-detail">
                    Described as{' '}
                    <span className="devanagari" lang="ne">
                      {result.callback.term.descriptionDevanagari}
                    </span>{' '}
                    ({result.callback.term.descriptionRoman})
                  </p>
                ) : (
                  <p className="callback-detail">
                    {formatCallBackPerspective(result.callback.term.relationLabel)}
                  </p>
                )}
              </div>
            ) : result.callback.kind === 'needs-speaker' ? (
              <div className="callback-meta" style={{ width: '100%' }}>
                <span className="callback-heading">They call you back</span>
                <p className="callback-detail">{result.callback.prompt}</p>
                <div className="question-options" style={{ marginTop: 8 }}>
                  <button
                    type="button"
                    className="option-pill"
                    aria-pressed={false}
                    onClick={() => onSelectSpeaker('m')}
                  >
                    I am a Man
                  </button>
                  <button
                    type="button"
                    className="option-pill"
                    aria-pressed={false}
                    onClick={() => onSelectSpeaker('f')}
                  >
                    I am a Woman
                  </button>
                </div>
              </div>
            ) : (
              <div className="callback-meta">
                <span className="callback-heading">They call you back</span>
                <p className="callback-detail">{result.callback.reason}</p>
              </div>
            )}
          </div>

          {result.term.variants.length > 0 ? (
            <div className="variants-block" role="group" aria-label="Other common versions">
              <span className="variants-label">Also said:</span>
              {result.term.variants.map((variant) => (
                <span
                  key={`${variant.devanagari}-${variant.roman}`}
                  className="variant-chip"
                >
                  <span className="devanagari" lang="ne">
                    {variant.devanagari}
                  </span>
                  <span>{variant.roman}</span>
                  {variant.note ? <span className="variant-note">({variant.note})</span> : null}
                </span>
              ))}
            </div>
          ) : null}

          {result.activeQuestions?.map((q) => (
            <div key={q.key} className="question-box question-box-inline">
              <p className="question-prompt">{q.prompt}</p>
              <div className="question-options">
                {q.options.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    className="option-pill"
                    aria-pressed={answers[q.key] === opt.value}
                    onClick={() => onAnswerQuestion(q.key, q.id, opt.value)}
                  >
                    <span>{opt.label}</span>
                    {opt.nepaliHint ? (
                      <span className="option-pill-hint" lang="ne">
                        {opt.nepaliHint}
                      </span>
                    ) : null}
                  </button>
                ))}
              </div>
            </div>
          ))}

          <ReviewNotice term={result.term} />

          {result.callback.kind === 'resolved' &&
          result.callback.term.reviewStatus &&
          result.callback.term.reviewNote ? (
            <ReviewNotice
              term={result.callback.term}
              prefix={`Call-back (${result.callback.term.roman})`}
            />
          ) : null}

          <div className="draft-meta-row">
            <span className="draft-pill">Draft · awaiting Nepali speaker review</span>
          </div>
        </div>
      )}
    </section>
  );
}
