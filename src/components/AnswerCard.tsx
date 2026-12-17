import type {
  DisambiguationAnswers,
  DisambiguationQuestion,
  QuestionKind,
  ResolutionResult,
  ReviewStatus,
  TermEntry
} from '../kinship/index.ts';
import { IconAlert } from './Icons.tsx';
import { QuestionOptions } from './QuestionOptions.tsx';

const REVIEW_HEADING: Record<ReviewStatus, string> = {
  disputed: 'Sources disagree',
  'single-source': 'Limited reference',
  inferred: 'Inferred for review'
};

/** The status is always on show. Opening it gives the full note. */
function ReviewNotice({ term, callback = false }: { term: TermEntry; callback?: boolean }) {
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
  result: Extract<ResolutionResult, { kind: 'resolved' }>;
  answers: DisambiguationAnswers;
  onAnswerQuestion: (questionKey: string, kind: QuestionKind, value: string) => void;
}

export function ChangeAnswers({
  questions,
  answers,
  onAnswerQuestion
}: {
  questions: DisambiguationQuestion[] | undefined;
  answers: DisambiguationAnswers;
  onAnswerQuestion: AnswerCardProps['onAnswerQuestion'];
}) {
  return questions?.map((question) => (
    <div key={question.key} className="change-answer">
      <p>{question.prompt}</p>
      <QuestionOptions
        question={question}
        selected={answers[question.key]}
        size="small"
        onAnswer={onAnswerQuestion}
      />
    </div>
  ));
}

export function AnswerCard({ result, answers, onAnswerQuestion }: AnswerCardProps) {
  const { term, callback, activeQuestions } = result;

  return (
    <section className="poster-card answer-card" aria-label="Why this word">
      <p className="reason-text" data-testid="result-reason">
        {term.reason}
      </p>

      {term.descriptionDevanagari && term.descriptionRoman ? (
        <p className="answer-line">
          Say <strong lang="ne">{term.devanagari}</strong> to their face. Describe the relation as{' '}
          <strong lang="ne">{term.descriptionDevanagari}</strong> {term.descriptionRoman}.
        </p>
      ) : null}

      {term.variants.length > 0 ? (
        <p className="answer-line">
          Also said:{' '}
          {term.variants.map((variant, i) => (
            <span key={`${variant.devanagari}-${variant.roman}`}>
              {i > 0 ? ', ' : ''}
              <strong lang="ne">{variant.devanagari}</strong> {variant.roman}
              {variant.note ? ` (${variant.note})` : ''}
            </span>
          ))}
        </p>
      ) : null}

      <ChangeAnswers
        questions={activeQuestions}
        answers={answers}
        onAnswerQuestion={onAnswerQuestion}
      />

      <div className="answer-notes">
        <ReviewNotice term={term} />
        {callback.kind === 'resolved' ? <ReviewNotice term={callback.term} callback /> : null}
        <p className="draft-note">Draft, awaiting Nepali speaker review</p>
      </div>
    </section>
  );
}
