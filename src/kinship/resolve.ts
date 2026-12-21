import { siblingStep } from './cousins.ts';
import { findCousin, findTerm } from './lookup.ts';
import { pathOf, simplify, stepsOf, type Link } from './simplify.ts';
import { describeChain, genderAt, invertChain, STEPS } from './steps.ts';
import type {
  Answers,
  CallBack,
  Gender,
  PersonQuestion,
  Question,
  Result,
  StepId,
  Term
} from './types.ts';

const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);
const upperFirst = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

function askCousinAge(links: readonly Link[], end: number): PersonQuestion {
  const { step, position } = links[end - 1]!;
  const before = pathOf(links.slice(0, end - 3));
  const isWholeChain = links.length === 3;
  const who = isWholeChain ? 'this cousin' : `your ${describeChain(pathOf(links.slice(0, end)))}`;
  const than = before.length === 0 ? 'you' : `your ${describeChain(before)}`;
  return {
    kind: 'person',
    position,
    prompt: `Is ${who} older or younger than ${than}?`,
    options: (['older', 'younger'] as const).map((value) => ({
      value,
      label: isWholeChain ? `${upperFirst(value)} than me` : upperFirst(value),
      nepaliHint: isWholeChain ? STEPS[siblingStep(STEPS[step].gender, value)].devanagari : undefined
    }))
  };
}

/** A word for someone reached through a cousin: the sibling's word, but said to be our inference. */
function viaCousin(base: Term, path: readonly StepId[]): Term {
  const isCousin = base.section === 'cousins';
  return {
    ...base,
    relationLabel: upperFirst(describeChain(path)),
    // "Uncle's son" would misdescribe a more distant cousin.
    description: undefined,
    reason: isCousin
      ? `Nepali treats cousins like brothers and sisters, even distant ones, so you call this person ${base.roman}.`
      : `Nepali treats cousins like brothers and sisters, so this person takes the same word as your ${lowerFirst(base.relationLabel)}: ${base.roman}.`,
    sources: [],
    reviewStatus: 'inferred',
    reviewNote: [
      'Worked out from the rule that cousins use sibling words (Nepalgo, Bamsawali), not listed directly in our references.',
      base.reviewNote
    ]
      .filter(Boolean)
      .join(' ')
  };
}

/** Words people argue about, or that only reach so far into a family. */
const NEVER_THROUGH_A_COUSIN = new Set(['amaju_husband', 'solti', 'soltini']);

/** The cousin rule is already one guess, so it never sits on top of a weak word. */
function isSolid(term: Term): boolean {
  return (
    term.reviewStatus !== 'inferred' &&
    term.reviewStatus !== 'single-source' &&
    !NEVER_THROUGH_A_COUSIN.has(term.id)
  );
}

/** Looks a short chain up for a man, a woman, or both when nobody has said who is asking. */
function lookUp(chain: StepId[], speaker: Gender | null): Term | 'ask-speaker' | undefined {
  if (speaker) return findTerm(chain, speaker);
  const man = findTerm(chain, 'm');
  const woman = findTerm(chain, 'f');
  return man === woman ? man : 'ask-speaker';
}

function askSpeaker(chain: StepId[]): Question {
  const man = findTerm(chain, 'm');
  const woman = findTerm(chain, 'f');
  return {
    kind: 'speaker',
    prompt: 'Are you a man or a woman?',
    detail:
      man && woman
        ? `A man says ${man.roman} for this person, while a woman says ${woman.roman}.`
        : 'The word for this person depends on it.'
  };
}

function resolveOnce(chain: readonly StepId[], speaker: Gender | null, answers: Answers): Result {
  if (chain.length === 0) return { kind: 'empty' };
  const simple = simplify(chain, speaker, answers);
  if (simple.kind === 'question') return simple;
  if (simple.links.length === 0) return { kind: 'self', answered: simple.answered };

  let { links } = simple;
  const { answered } = simple;
  const path = pathOf(links);
  const finish = (term: Term, callback: CallBack): Result => ({
    kind: 'resolved',
    term,
    chain: path,
    callback,
    answered
  });

  // No rule for the whole chain? Count the first cousin in it as a brother or sister, and look again.
  for (;;) {
    const steps = stepsOf(links);
    const inferred = steps.length < path.length && links.some((link) => findCousin(link.path));
    const dress = (term: Term, fullPath: readonly StepId[]) =>
      inferred ? viaCousin(term, fullPath) : term;

    const term = lookUp(steps, speaker);
    if (term === 'ask-speaker') return { kind: 'question', question: askSpeaker(steps) };
    if (term) {
      if (inferred && !isSolid(term)) return { kind: 'uncovered' };
      if (!speaker) return finish(dress(term, path), { kind: 'needs-speaker' });
      const back = findTerm(invertChain(steps, speaker), genderAt(steps, speaker));
      return finish(
        dress(term, path),
        back
          ? { kind: 'resolved', term: dress(back, invertChain(path, speaker)) }
          : { kind: 'uncovered' }
      );
    }

    const start = steps.findIndex((_, i) => findCousin(steps.slice(i, i + 3)));
    if (start === -1) return { kind: 'uncovered' };
    const end = start + 3;
    const question = askCousinAge(links, end);
    const age = answers[question.position];
    if (age !== 'older' && age !== 'younger') return { kind: 'question', question };
    answered.push(question);

    if (steps.length === 3) {
      const word = findCousin(steps)![age];
      if (!speaker) return finish(dress(word, path), { kind: 'needs-speaker' });
      const back = findCousin(invertChain(steps, speaker))![age === 'older' ? 'younger' : 'older'];
      return finish(dress(word, path), {
        kind: 'resolved',
        term: dress(back, invertChain(path, speaker))
      });
    }

    const { step, position } = links[end - 1]!;
    links = [
      ...links.slice(0, start),
      {
        step: siblingStep(STEPS[step].gender, age),
        position,
        path: pathOf(links.slice(start, end))
      },
      ...links.slice(end)
    ];
  }
}

/** Everything that could still be shown from here, so two answers can be compared. */
function outlook(chain: readonly StepId[], speaker: Gender | null, answers: Answers): string {
  const result = resolveOnce(chain, speaker, answers);
  switch (result.kind) {
    case 'resolved': {
      const { term, callback } = result;
      const back =
        callback.kind === 'resolved'
          ? `${callback.term.devanagari}:${callback.term.description?.devanagari ?? ''}`
          : callback.kind;
      return `${term.devanagari}|${term.description?.devanagari ?? ''}|${term.relationLabel}|${back}`;
    }
    case 'question': {
      const { question } = result;
      if (question.kind === 'speaker') return 'speaker';
      const { position, options } = question;
      return `${position}{${options
        .map(({ value }) => outlook(chain, speaker, { ...answers, [position]: value }))
        .join(';')}}`;
    }
    case 'empty':
    case 'self':
    case 'uncovered':
      return result.kind;
  }
}

/** "Her elder sister" and "her younger sister" become "her sister" when both lead to the same place. */
function mergeAges(
  question: PersonQuestion,
  chain: readonly StepId[],
  speaker: Gender | null,
  answers: Answers
): PersonQuestion {
  const { position, options } = question;
  const [same, older, younger] = options;
  if (!same || !older || !younger) return question;
  const [ifOlder, ifYounger] = [older, younger].map(({ value }) =>
    outlook(chain, speaker, { ...answers, [position]: value })
  );
  if (ifOlder !== ifYounger) return question;
  // Keeps the one already picked, so it still shows as pressed.
  const { value } = answers[position] === 'younger' ? younger : older;
  return { ...question, options: [same, { value, label: older.label.replace('Elder ', 'A ') }] };
}

/**
 * Finds the word for a chain. Questions that cannot help are skipped: ones where no answer leads
 * to a word, and ones where every answer leads to the same word.
 */
export function resolveRelation(
  chain: readonly StepId[],
  speaker: Gender | null,
  answers: Answers = {}
): Result {
  const result = resolveOnce(chain, speaker, answers);
  if (result.kind === 'resolved' || result.kind === 'self') {
    const answered = result.answered.map((q) => mergeAges(q, chain, speaker, answers));
    return { ...result, answered };
  }
  if (result.kind !== 'question') return result;
  const { question } = result;

  if (question.kind === 'speaker') {
    const anyone = (['m', 'f'] as const).some(
      (gender) => resolveRelation(chain, gender, answers).kind !== 'uncovered'
    );
    return anyone ? result : { kind: 'uncovered' };
  }

  const { position, options } = question;
  const outcomes = options.map(({ value }) =>
    resolveRelation(chain, speaker, { ...answers, [position]: value })
  );
  const [first] = outcomes;
  if (!first || outcomes.every((o) => o.kind === 'uncovered')) return { kind: 'uncovered' };

  const outlooks = options.map(({ value }) =>
    outlook(chain, speaker, { ...answers, [position]: value })
  );
  if (new Set(outlooks).size > 1) {
    return { kind: 'question', question: mergeAges(question, chain, speaker, answers) };
  }
  return first.kind === 'resolved'
    ? { ...first, answered: first.answered.filter((q) => q.position !== position) }
    : first;
}
