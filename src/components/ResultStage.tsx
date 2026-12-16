import { useEffect, useState } from 'react';
import {
  formatChainNepali,
  type DisambiguationAnswers,
  type QuestionKind,
  type ResolutionResult,
  type SpeakerGender,
  type StepId
} from '../kinship/index.ts';
import { IconAlert, IconCheck, IconLink } from './Icons.tsx';

interface ResultStageProps {
  chain: readonly StepId[];
  speaker: SpeakerGender | null;
  answers: DisambiguationAnswers;
  result: ResolutionResult;
  onSelectSpeaker: (speaker: SpeakerGender) => void;
  onAnswerQuestion: (kind: QuestionKind, value: string) => void;
  onLoadExample: (chain: StepId[], speaker: SpeakerGender, answers?: DisambiguationAnswers) => void;
}

const QUICK_EXAMPLES: {
  label: string;
  sub: string;
  chain: StepId[];
  speaker: SpeakerGender;
  answers?: DisambiguationAnswers;
}[] = [
  {
    label: 'आमा → दिदी → श्रीमान्',
    sub: 'Mother’s elder sister’s husband',
    chain: ['ama', 'didi', 'shriman'],
    speaker: 'm'
  },
  {
    label: 'दिदी → छोरा',
    sub: 'Changes by speaker',
    chain: ['didi', 'chhora'],
    speaker: 'm'
  },
  {
    label: 'आमा → भाइ → छोरा',
    sub: 'Cousin (asks age)',
    chain: ['ama', 'bhai', 'chhora'],
    speaker: 'm'
  }
];

function getSelectedAnswerValue(
  kind: QuestionKind,
  speaker: SpeakerGender | null,
  answers: DisambiguationAnswers
): string | undefined {
  if (kind === 'speaker') return speaker ?? undefined;
  if (kind === 'relativeAge') return answers.relativeAge;
  if (kind === 'selfOrSibling') return answers.selfOrSibling;
  if (kind === 'parentBranch') return answers.parentBranch;
  return undefined;
}

export function ResultStage({
  chain,
  speaker,
  answers,
  result,
  onSelectSpeaker,
  onAnswerQuestion,
  onLoadExample
}: ResultStageProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
  }, [chain, speaker, answers]);

  async function handleCopyLink() {
    const shareUrl = window.location.href;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable in restricted contexts; fall back cleanly.
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  }

  const revealKey = `${result.kind}-${chain.join('.')}-${speaker ?? 'u'}-${JSON.stringify(answers)}`;

  if (result.kind === 'empty') {
    return (
      <section className="result-column" aria-label="Relation result" aria-live="polite">
        <div className="result-card">
          <div>
            <h1 className="empty-stage-title">Build a Nepali family relation</h1>
            <p className="empty-stage-copy">
              Pick Man or Woman at the top, then tap relatives one step at a time to see the Nepali
              word, why it is used, and what they call you back.
            </p>
          </div>

          <div className="examples-list" aria-label="Try an example">
            {QUICK_EXAMPLES.map((ex) => (
              <button
                key={ex.label}
                type="button"
                className="example-pill"
                onClick={() => onLoadExample(ex.chain, ex.speaker, ex.answers)}
              >
                <span className="devanagari" lang="ne">
                  {ex.label}
                </span>
                <span className="example-pill-sub">{ex.sub}</span>
              </button>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (result.kind === 'self') {
    return (
      <section className="result-column" aria-label="Relation result" aria-live="polite">
        <div className="result-card result-reveal" key={revealKey}>
          <h1 className="status-title">That’s you</h1>
          <p className="status-copy">{result.explanation}</p>
        </div>
      </section>
    );
  }

  if (result.kind === 'question') {
    const selected = getSelectedAnswerValue(result.question.id, speaker, answers);
    return (
      <section className="result-column" aria-label="Relation question" aria-live="polite">
        <div className="result-card result-reveal" key={revealKey}>
          <div>
            <h1 className="status-title">One quick question</h1>
            <p className="status-copy">
              Nepali uses a different word depending on this detail.
            </p>
          </div>

          <div className="question-box">
            <p className="question-prompt">{result.question.prompt}</p>
            <div className="question-options">
              {result.question.options.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className="option-pill"
                  aria-pressed={selected === opt.value}
                  onClick={() => onAnswerQuestion(result.question.id, opt.value)}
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
        </div>
      </section>
    );
  }

  if (result.kind === 'uncovered') {
    return (
      <section className="result-column" aria-label="Relation result" aria-live="polite">
        <div className="result-card result-reveal" key={revealKey}>
          <h1 className="status-title">Not covered yet</h1>
          <p className="status-copy">{result.message}</p>
          <p className="status-copy">
            Chain built:{' '}
            <span className="devanagari" lang="ne">
              {formatChainNepali(chain)}
            </span>
          </p>
        </div>
      </section>
    );
  }

  const { term, callback, activeQuestion } = result;
  const activeSelected = activeQuestion
    ? getSelectedAnswerValue(activeQuestion.id, speaker, answers)
    : undefined;

  return (
    <section className="result-column" aria-label="Relation result" aria-live="polite">
      <div className="result-card">
        <div className="result-top-row">
          <div className="word-stack result-reveal" key={revealKey}>
            <h1 className="hero-devanagari" lang="ne" data-testid="result-devanagari">
              {term.devanagari}
            </h1>
            <div className="hero-roman-row">
              <span className="hero-roman" data-testid="result-roman">
                {term.roman}
              </span>
              <span className="hero-relation-label">{term.relationLabel}</span>
            </div>
          </div>

          <button
            type="button"
            className="share-btn"
            onClick={handleCopyLink}
            aria-label="Copy link to this relation"
          >
            {copied ? <IconCheck /> : <IconLink />}
            <span>{copied ? 'Copied' : 'Copy link'}</span>
          </button>
        </div>

        {term.descriptionDevanagari && term.descriptionRoman ? (
          <div className="address-split" aria-label="Address versus description">
            <div className="split-cell">
              <span className="split-label">Call them to their face</span>
              <span className="split-value devanagari" lang="ne">
                {term.devanagari}
              </span>
              <span className="split-roman">{term.roman}</span>
            </div>
            <div className="split-cell">
              <span className="split-label">Describe the relation</span>
              <span className="split-value devanagari" lang="ne">
                {term.descriptionDevanagari}
              </span>
              <span className="split-roman">{term.descriptionRoman}</span>
            </div>
          </div>
        ) : null}

        <p className="reason-text" data-testid="result-reason">
          {term.reason}
        </p>

        {term.variants.length > 0 ? (
          <div className="variants-block" aria-label="Other common versions">
            <span className="variants-label">Also said:</span>
            {term.variants.map((variant) => (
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

        {activeQuestion ? (
          <div className="question-box question-box-inline">
            <p className="question-prompt">{activeQuestion.prompt}</p>
            <div className="question-options">
              {activeQuestion.options.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className="option-pill"
                  aria-pressed={activeSelected === opt.value}
                  onClick={() => onAnswerQuestion(activeQuestion.id, opt.value)}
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
        ) : null}

        <div className="callback-box" data-testid="callback-box">
          {callback.kind === 'resolved' ? (
            <div className="callback-meta">
              <span className="callback-heading">They call you back</span>
              <div className="callback-word-row">
                <span className="callback-devanagari" lang="ne" data-testid="callback-devanagari">
                  {callback.term.devanagari}
                </span>
                <span className="callback-roman" data-testid="callback-roman">
                  {callback.term.roman}
                </span>
              </div>
              {callback.term.descriptionDevanagari && callback.term.descriptionRoman ? (
                <p className="callback-detail">
                  Described as{' '}
                  <span className="devanagari" lang="ne">
                    {callback.term.descriptionDevanagari}
                  </span>{' '}
                  ({callback.term.descriptionRoman})
                </p>
              ) : (
                <p className="callback-detail">{callback.term.relationLabel}</p>
              )}
            </div>
          ) : callback.kind === 'needs-speaker' ? (
            <div className="callback-meta" style={{ width: '100%' }}>
              <span className="callback-heading">They call you back</span>
              <p className="callback-detail">{callback.prompt}</p>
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
              <p className="callback-detail">{callback.reason}</p>
            </div>
          )}
        </div>

        {term.disputed && term.disputeNote ? (
          <div className="review-flag" role="note">
            <IconAlert />
            <div>
              <strong>Sources disagree:</strong> {term.disputeNote}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
