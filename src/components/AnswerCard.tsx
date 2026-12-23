import type { Answers, PersonQuestion, Question, Result, ReviewStatus, Term } from '../kinship/index.ts';
import { IconAlert } from './Icons.tsx';
import { QuestionOptions } from './QuestionOptions.tsx';
import { SpokenWords } from './SpokenWords.tsx';

const REVIEW_HEADING: Record<ReviewStatus, string> = {
  disputed: 'Sources disagree',
  'single-source': 'Limited reference',
  inferred: 'We worked this out'
};

/** The status is always on show. Opening it gives the full note. */
function ReviewNotice({ term, callback = false }: { term: Term; callback?: boolean }) {
  if (!term.reviewStatus || !term.reviewNote) return null;
  return (
    <details className="review-flag">
      <summary>
        <IconAlert />
        <span>
          {REVIEW_HEADING[term.reviewStatus]}: {callback ? 'call-back ' : ''}
          <span lang="ne">{term.devanagari}</span>
        </span>
      </summary>
      <p>{term.reviewNote}</p>
    </details>
  );
}

interface AnswerCardProps {
  result: Extract<Result, { kind: 'resolved' }>;
  answers: Answers;
  onAnswerQuestion: (question: Question, value: string) => void;
}

export function ChangeAnswers({
  questions,
  answers,
  onAnswerQuestion
}: {
  questions: readonly PersonQuestion[];
  answers: Answers;
  onAnswerQuestion: AnswerCardProps['onAnswerQuestion'];
}) {
  return questions.map((question) => (
    <div key={question.position} className="change-answer">
      <p>{question.prompt}</p>
      <QuestionOptions
        question={question}
        selected={answers[question.position]}
        size="small"
        onAnswer={onAnswerQuestion}
      />
    </div>
  ));
}

export function AnswerCard({ result, answers, onAnswerQuestion }: AnswerCardProps) {
  const { term, callback, answered } = result;
  const variants = term.variants ?? [];
  const describe = term.description ?? term;

  return (
    <section className="poster-card answer-card" aria-label="Why this word">
      <p className="reason-text" data-testid="result-reason">
        {term.reason}
      </p>

      {term.address || term.description ? (
        <p className="answer-line" data-testid="say-line">
          To their face, say <SpokenWords term={term} />. Describe the
          relation as <strong lang="ne">{describe.devanagari}</strong> {describe.roman}.
        </p>
      ) : null}

      {variants.length > 0 ? (
        <p className="answer-line">
          Also said:{' '}
          {variants.map((variant, i) => (
            <span key={`${variant.devanagari}-${variant.roman}`}>
              {i > 0 ? ', ' : ''}
              <strong lang="ne">{variant.devanagari}</strong> {variant.roman}
              {variant.note ? ` (${variant.note})` : ''}
            </span>
          ))}
        </p>
      ) : null}

      <ChangeAnswers
        questions={answered}
        answers={answers}
        onAnswerQuestion={onAnswerQuestion}
      />

      <div className="answer-notes">
        <ReviewNotice term={term} />
        {callback.kind === 'resolved' ? <ReviewNotice term={callback.term} callback /> : null}
      </div>
    </section>
  );
}
