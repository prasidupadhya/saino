import { STEPS_BY_ID } from './steps.ts';
import type {
  DisambiguationAnswers,
  DisambiguationQuestion,
  QuestionKind,
  SpeakerGender,
  StepId
} from './types.ts';

interface Token {
  step: StepId;
  originPos: number;
}

export type ReduceOutcome =
  | {
      kind: 'reduced';
      chain: StepId[];
      /** Original chain index behind each step in `chain`. */
      positions: number[];
      usedQuestions: DisambiguationQuestion[];
    }
  | {
      kind: 'question';
      question: DisambiguationQuestion;
      partialChain: StepId[];
    };

const SIBLING_STEPS = new Set<StepId>(['dai', 'bhai', 'didi', 'bahini']);
const ELDER_SIBLINGS = new Set<StepId>(['dai', 'didi']);
const YOUNGER_SIBLINGS = new Set<StepId>(['bhai', 'bahini']);
const MALE_SIBLINGS = new Set<StepId>(['dai', 'bhai']);
const FEMALE_SIBLINGS = new Set<StepId>(['didi', 'bahini']);

function isSibling(step: StepId): boolean {
  return SIBLING_STEPS.has(step);
}

function isParent(step: StepId): boolean {
  return step === 'buba' || step === 'ama';
}

function isChild(step: StepId): boolean {
  return step === 'chhora' || step === 'chhori';
}

function isSpouse(step: StepId): boolean {
  return step === 'shriman' || step === 'shrimati';
}

export function makeQuestionKey(kind: QuestionKind, position: number): string {
  return `${kind}:${position}`;
}

export function makeSpeakerQuestion(context: string): DisambiguationQuestion {
  return {
    key: 'speaker:0',
    id: 'speaker',
    position: 0,
    prompt: context,
    options: [
      { value: 'm', label: 'Man' },
      { value: 'f', label: 'Woman' }
    ]
  };
}

function makeSelfOrSiblingQuestion(
  targetGender: SpeakerGender,
  position: number
): DisambiguationQuestion {
  const key = makeQuestionKey('selfOrSibling', position);
  if (targetGender === 'm') {
    return {
      key,
      id: 'selfOrSibling',
      position,
      prompt: 'This could mean you or a brother. Who do you mean?',
      options: [
        { value: 'self', label: 'Yourself' },
        { value: 'older', label: 'Elder brother', nepaliHint: 'दाइ' },
        { value: 'younger', label: 'Younger brother', nepaliHint: 'भाइ' }
      ]
    };
  }
  return {
    key,
    id: 'selfOrSibling',
    position,
    prompt: 'This could mean you or a sister. Who do you mean?',
    options: [
      { value: 'self', label: 'Yourself' },
      { value: 'older', label: 'Elder sister', nepaliHint: 'दिदी' },
      { value: 'younger', label: 'Younger sister', nepaliHint: 'बहिनी' }
    ]
  };
}

function makeSiblingAgeQuestion(
  targetGender: SpeakerGender,
  position: number,
  customPrompt?: string
): DisambiguationQuestion {
  const key = makeQuestionKey('relativeAge', position);
  if (targetGender === 'm') {
    return {
      key,
      id: 'relativeAge',
      position,
      prompt: customPrompt ?? 'Is this brother older or younger than you?',
      options: [
        { value: 'older', label: 'Older', nepaliHint: 'दाइ' },
        { value: 'younger', label: 'Younger', nepaliHint: 'भाइ' }
      ]
    };
  }
  return {
    key,
    id: 'relativeAge',
    position,
    prompt: customPrompt ?? 'Is this sister older or younger than you?',
    options: [
      { value: 'older', label: 'Older', nepaliHint: 'दिदी' },
      { value: 'younger', label: 'Younger', nepaliHint: 'बहिनी' }
    ]
  };
}

function makeParentBranchQuestion(
  parent: 'buba' | 'ama',
  position: number
): DisambiguationQuestion {
  const key = makeQuestionKey('parentBranch', position);
  if (parent === 'buba') {
    return {
      key,
      id: 'parentBranch',
      position,
      prompt: 'This could mean your father himself or his brother. Who do you mean?',
      options: [
        { value: 'same', label: 'Your father', nepaliHint: 'बुबा' },
        { value: 'older', label: 'Father’s elder brother', nepaliHint: 'ठूलोबुबा' },
        { value: 'younger', label: 'Father’s younger brother', nepaliHint: 'काका' }
      ]
    };
  }
  return {
    key,
    id: 'parentBranch',
    position,
    prompt: 'This could mean your mother herself or her sister. Who do you mean?',
    options: [
      { value: 'same', label: 'Your mother', nepaliHint: 'आमा' },
      { value: 'older', label: 'Mother’s elder sister', nepaliHint: 'ठूलीआमा' },
      { value: 'younger', label: 'Mother’s younger sister', nepaliHint: 'सानीआमा' }
    ]
  };
}

function getAnswer(
  answers: DisambiguationAnswers,
  kind: QuestionKind,
  position: number
): string | undefined {
  return answers[makeQuestionKey(kind, position)];
}

/**
 * Reduces a kinship chain into its shortest canonical form without inventing unknown ages.
 * Every rewrite strictly decreases token count, guaranteeing termination.
 */
export function reduceChain(
  rawChain: readonly StepId[],
  speaker: SpeakerGender | null,
  answers: DisambiguationAnswers = {}
): ReduceOutcome {
  const tokens: Token[] = rawChain.map((step, originPos) => ({ step, originPos }));
  const usedQuestions: DisambiguationQuestion[] = [];

  let changed = true;
  while (changed) {
    changed = false;

    // Pass 1: deterministic length-decreasing rewrites anywhere in the chain
    for (let i = 0; i < tokens.length - 1; i++) {
      const a = tokens[i].step;
      const b = tokens[i + 1].step;

      // 1a. Parent's spouse -> other parent
      if (a === 'buba' && b === 'shrimati') {
        tokens.splice(i, 2, { step: 'ama', originPos: tokens[i + 1].originPos });
        changed = true;
        break;
      }
      if (a === 'ama' && b === 'shriman') {
        tokens.splice(i, 2, { step: 'buba', originPos: tokens[i + 1].originPos });
        changed = true;
        break;
      }

      // 1b. Spouse bounce-back cancels
      if ((a === 'shriman' && b === 'shrimati') || (a === 'shrimati' && b === 'shriman')) {
        tokens.splice(i, 2);
        changed = true;
        break;
      }

      // 1c. Sibling's parent -> same parent
      if (isSibling(a) && isParent(b)) {
        tokens.splice(i, 2, { step: b, originPos: tokens[i + 1].originPos });
        changed = true;
        break;
      }

      // 1d. Child's sibling -> child of matching gender
      if (isChild(a) && isSibling(b)) {
        const replacement: StepId = MALE_SIBLINGS.has(b) ? 'chhora' : 'chhori';
        tokens.splice(i, 2, { step: replacement, originPos: tokens[i + 1].originPos });
        changed = true;
        break;
      }

      // 1e. Spouse's child -> own child (shared marriage assumption)
      if (isSpouse(a) && isChild(b)) {
        tokens.splice(i, 2, { step: b, originPos: tokens[i + 1].originPos });
        changed = true;
        break;
      }

      // 1f. Child's parent -> cancels to previous node or shifts to previous node's spouse
      if (isChild(a) && isParent(b)) {
        const prevGender: SpeakerGender | null =
          i === 0 ? speaker : STEPS_BY_ID[tokens[i - 1].step].gender;

        if (prevGender === null) {
          return {
            kind: 'question',
            question: makeSpeakerQuestion(
              'Are you a man or a woman? This decides whether your child’s parent is you or your spouse.'
            ),
            partialChain: tokens.map((t) => t.step)
          };
        }

        if ((prevGender === 'm' && b === 'buba') || (prevGender === 'f' && b === 'ama')) {
          tokens.splice(i, 2);
          changed = true;
          break;
        }
        if (prevGender === 'm' && b === 'ama') {
          tokens.splice(i, 2, { step: 'shrimati', originPos: tokens[i + 1].originPos });
          changed = true;
          break;
        }
        if (prevGender === 'f' && b === 'buba') {
          tokens.splice(i, 2, { step: 'shriman', originPos: tokens[i + 1].originPos });
          changed = true;
          break;
        }
      }

      // 1g. Transitive sibling chains (elder of elder is elder; younger of younger is younger)
      if (ELDER_SIBLINGS.has(a) && ELDER_SIBLINGS.has(b)) {
        tokens.splice(i, 2, { step: b, originPos: tokens[i + 1].originPos });
        changed = true;
        break;
      }
      if (YOUNGER_SIBLINGS.has(a) && YOUNGER_SIBLINGS.has(b)) {
        tokens.splice(i, 2, { step: b, originPos: tokens[i + 1].originPos });
        changed = true;
        break;
      }

      // 1h. Unambiguous maternal brother / paternal sister sibling hops (never inventing age):
      // Mother's sibling's brother is always mother's brother (ama -> buba -> chhora, age-neutral).
      if (i + 2 < tokens.length) {
        const c = tokens[i + 2].step;
        if (a === 'ama' && isSibling(b) && MALE_SIBLINGS.has(c)) {
          // Collapse to age-neutral canonical representation [ama, buba, chhora] only if shorter;
          // here 3 tokens -> still 3, so only collapse when followed by another brother or handle directly in Pass 2/lookup!
          // Actually for [ama, dai, bhai], we keep length-decreasing rules separate below.
        }
        // Father's sibling's sister is always father's sister; mother's sibling's brother is always mother's brother
        if (a === 'ama' && isParent(b) && c === 'chhora' && i + 3 < tokens.length) {
          const d = tokens[i + 3].step;
          // Mother's brother's brother is still mother's brother (length 4 -> 3)
          if (MALE_SIBLINGS.has(d)) {
            tokens.splice(i + 2, 2, { step: 'chhora', originPos: tokens[i + 3].originPos });
            changed = true;
            break;
          }
        }
        if (a === 'buba' && isParent(b) && c === 'chhori' && i + 3 < tokens.length) {
          const d = tokens[i + 3].step;
          // Father's sister's sister is still father's sister (length 4 -> 3)
          if (FEMALE_SIBLINGS.has(d)) {
            tokens.splice(i + 2, 2, { step: 'chhori', originPos: tokens[i + 3].originPos });
            changed = true;
            break;
          }
        }
      }
    }

    if (changed) continue;

    // Pass 2: ambiguous root patterns with position-keyed disambiguation
    if (tokens.length >= 2) {
      const first = tokens[0];
      const second = tokens[1];

      // 2a. Parent's child at root (e.g. buba -> chhora, ama -> chhori)
      const isParentChild = isParent(first.step) && isChild(second.step);

      // 2b. Reversing sibling chain at root (e.g. dai -> bhai, didi -> bhai, bhai -> didi)
      const isReversingSibling =
        (ELDER_SIBLINGS.has(first.step) && YOUNGER_SIBLINGS.has(second.step)) ||
        (YOUNGER_SIBLINGS.has(first.step) && ELDER_SIBLINGS.has(second.step));

      if (isParentChild || isReversingSibling) {
        const targetGender: SpeakerGender =
          second.step === 'chhora' || MALE_SIBLINGS.has(second.step) ? 'm' : 'f';
        const qPos = second.originPos;

        if (speaker === null) {
          return {
            kind: 'question',
            question: makeSpeakerQuestion(
              'Are you a man or a woman? This tells us whether this chain could loop back to you.'
            ),
            partialChain: tokens.map((t) => t.step)
          };
        }

        const couldBeSelf = speaker === targetGender;

        if (couldBeSelf) {
          const question = makeSelfOrSiblingQuestion(targetGender, qPos);
          const ans = getAnswer(answers, 'selfOrSibling', qPos);
          if (!ans) {
            return { kind: 'question', question, partialChain: tokens.map((t) => t.step) };
          }
          usedQuestions.push(question);
          if (ans === 'self') {
            tokens.splice(0, 2);
          } else if (ans === 'older') {
            tokens.splice(0, 2, { step: targetGender === 'm' ? 'dai' : 'didi', originPos: qPos });
          } else {
            tokens.splice(0, 2, { step: targetGender === 'm' ? 'bhai' : 'bahini', originPos: qPos });
          }
          changed = true;
          continue;
        } else {
          const question = makeSiblingAgeQuestion(targetGender, qPos);
          const ans = getAnswer(answers, 'relativeAge', qPos);
          if (!ans) {
            return { kind: 'question', question, partialChain: tokens.map((t) => t.step) };
          }
          usedQuestions.push(question);
          if (ans === 'older') {
            tokens.splice(0, 2, { step: targetGender === 'm' ? 'dai' : 'didi', originPos: qPos });
          } else {
            tokens.splice(0, 2, { step: targetGender === 'm' ? 'bhai' : 'bahini', originPos: qPos });
          }
          changed = true;
          continue;
        }
      }
    }

    // 2c. Parent branch ambiguities:
    // - buba -> (buba|ama) -> chhora
    // - buba -> (dai|bhai) -> (bhai|dai) [reversing]
    // - buba -> (didi|bahini) -> (dai|bhai)
    // - buba -> (buba|ama) -> chhori -> (dai|bhai)
    // - ama -> (buba|ama) -> chhori
    // - ama -> (didi|bahini) -> (bahini|didi) [reversing]
    // - ama -> (dai|bhai) -> (didi|bahini)
    // - ama -> (buba|ama) -> chhora -> (didi|bahini)
    if (tokens.length >= 3) {
      const [t0, t1, t2] = tokens;

      const isBubaBranch3 =
        t0.step === 'buba' &&
        ((isParent(t1.step) && t2.step === 'chhora') ||
          (isSibling(t1.step) &&
            MALE_SIBLINGS.has(t2.step) &&
            !(ELDER_SIBLINGS.has(t1.step) && ELDER_SIBLINGS.has(t2.step)) &&
            !(YOUNGER_SIBLINGS.has(t1.step) && YOUNGER_SIBLINGS.has(t2.step))));

      if (isBubaBranch3) {
        const qPos = t2.originPos;
        const question = makeParentBranchQuestion('buba', qPos);
        const ans = getAnswer(answers, 'parentBranch', qPos);
        if (!ans) {
          return { kind: 'question', question, partialChain: tokens.map((t) => t.step) };
        }
        usedQuestions.push(question);
        if (ans === 'same') {
          tokens.splice(0, 3, { step: 'buba', originPos: qPos });
        } else if (ans === 'older') {
          tokens.splice(0, 3, t0, { step: 'dai', originPos: qPos });
        } else {
          tokens.splice(0, 3, t0, { step: 'bhai', originPos: qPos });
        }
        changed = true;
        continue;
      }

      const isAmaBranch3 =
        t0.step === 'ama' &&
        ((isParent(t1.step) && t2.step === 'chhori') ||
          (isSibling(t1.step) &&
            FEMALE_SIBLINGS.has(t2.step) &&
            !(ELDER_SIBLINGS.has(t1.step) && ELDER_SIBLINGS.has(t2.step)) &&
            !(YOUNGER_SIBLINGS.has(t1.step) && YOUNGER_SIBLINGS.has(t2.step))));

      if (isAmaBranch3) {
        const qPos = t2.originPos;
        const question = makeParentBranchQuestion('ama', qPos);
        const ans = getAnswer(answers, 'parentBranch', qPos);
        if (!ans) {
          return { kind: 'question', question, partialChain: tokens.map((t) => t.step) };
        }
        usedQuestions.push(question);
        if (ans === 'same') {
          tokens.splice(0, 3, { step: 'ama', originPos: qPos });
        } else if (ans === 'older') {
          tokens.splice(0, 3, t0, { step: 'didi', originPos: qPos });
        } else {
          tokens.splice(0, 3, t0, { step: 'bahini', originPos: qPos });
        }
        changed = true;
        continue;
      }

      // 2d. Spouse's cross-gender sibling via parent:
      // shriman -> (buba|ama) -> chhori (husband's sister: older -> amaju, younger -> nanda)
      // Skip asking age when followed directly by a child, since husband's sister's child is always bhanja/bhanji.
      if (
        t0.step === 'shriman' &&
        isParent(t1.step) &&
        t2.step === 'chhori' &&
        !(tokens.length === 4 && isChild(tokens[3].step))
      ) {
        const qPos = t2.originPos;
        const question = makeSiblingAgeQuestion(
          'f',
          qPos,
          'Is your husband’s sister older or younger than him?'
        );
        const ans = getAnswer(answers, 'relativeAge', qPos);
        if (!ans) {
          return { kind: 'question', question, partialChain: tokens.map((t) => t.step) };
        }
        usedQuestions.push(question);
        tokens.splice(0, 3, t0, { step: ans === 'older' ? 'didi' : 'bahini', originPos: qPos });
        changed = true;
        continue;
      }

      // shrimati -> (buba|ama) -> chhora (wife's brother: older -> jethan, younger -> sala)
      // Skip asking age when followed directly by a child, since wife's brother's child is always bhada/bhadai.
      if (
        t0.step === 'shrimati' &&
        isParent(t1.step) &&
        t2.step === 'chhora' &&
        !(tokens.length === 4 && isChild(tokens[3].step))
      ) {
        const qPos = t2.originPos;
        const question = makeSiblingAgeQuestion(
          'm',
          qPos,
          'Is your wife’s brother older or younger than her?'
        );
        const ans = getAnswer(answers, 'relativeAge', qPos);
        if (!ans) {
          return { kind: 'question', question, partialChain: tokens.map((t) => t.step) };
        }
        usedQuestions.push(question);
        tokens.splice(0, 3, t0, { step: ans === 'older' ? 'dai' : 'bhai', originPos: qPos });
        changed = true;
        continue;
      }
    }

    // 2e. 4-step parent branch after age-neutral maternal brother or paternal sister:
    // ama -> (buba|ama) -> chhora -> (didi|bahini) could be ama, thuliama, or saniama
    // buba -> (buba|ama) -> chhori -> (dai|bhai) could be buba, thulobuba, or kaka
    if (tokens.length >= 4) {
      const [t0, t1, t2, t3] = tokens;
      if (t0.step === 'ama' && isParent(t1.step) && t2.step === 'chhora' && FEMALE_SIBLINGS.has(t3.step)) {
        const qPos = t3.originPos;
        const question = makeParentBranchQuestion('ama', qPos);
        const ans = getAnswer(answers, 'parentBranch', qPos);
        if (!ans) {
          return { kind: 'question', question, partialChain: tokens.map((t) => t.step) };
        }
        usedQuestions.push(question);
        if (ans === 'same') {
          tokens.splice(0, 4, { step: 'ama', originPos: qPos });
        } else if (ans === 'older') {
          tokens.splice(0, 4, t0, { step: 'didi', originPos: qPos });
        } else {
          tokens.splice(0, 4, t0, { step: 'bahini', originPos: qPos });
        }
        changed = true;
        continue;
      }

      if (t0.step === 'buba' && isParent(t1.step) && t2.step === 'chhori' && MALE_SIBLINGS.has(t3.step)) {
        const qPos = t3.originPos;
        const question = makeParentBranchQuestion('buba', qPos);
        const ans = getAnswer(answers, 'parentBranch', qPos);
        if (!ans) {
          return { kind: 'question', question, partialChain: tokens.map((t) => t.step) };
        }
        usedQuestions.push(question);
        if (ans === 'same') {
          tokens.splice(0, 4, { step: 'buba', originPos: qPos });
        } else if (ans === 'older') {
          tokens.splice(0, 4, t0, { step: 'dai', originPos: qPos });
        } else {
          tokens.splice(0, 4, t0, { step: 'bhai', originPos: qPos });
        }
        changed = true;
        continue;
      }
    }
  }

  return {
    kind: 'reduced',
    chain: tokens.map((t) => t.step),
    positions: tokens.map((t) => t.originPos),
    usedQuestions
  };
}

/**
 * Computes the exact inverse chain from the target person back to the original speaker.
 */
export function invertChain(
  canonicalChain: readonly StepId[],
  originalSpeaker: SpeakerGender
): { inverseChain: StepId[]; inverseSpeaker: SpeakerGender } {
  const nodeGenders: SpeakerGender[] = [originalSpeaker];
  for (const step of canonicalChain) {
    nodeGenders.push(STEPS_BY_ID[step].gender);
  }

  const inverseSpeaker = nodeGenders[nodeGenders.length - 1];
  const inverseChain: StepId[] = [];

  for (let i = canonicalChain.length - 1; i >= 0; i--) {
    const step = canonicalChain[i];
    const prevGender = nodeGenders[i];

    switch (step) {
      case 'buba':
      case 'ama':
        inverseChain.push(prevGender === 'm' ? 'chhora' : 'chhori');
        break;
      case 'chhora':
      case 'chhori':
        inverseChain.push(prevGender === 'm' ? 'buba' : 'ama');
        break;
      case 'dai':
      case 'didi':
        inverseChain.push(prevGender === 'm' ? 'bhai' : 'bahini');
        break;
      case 'bhai':
      case 'bahini':
        inverseChain.push(prevGender === 'm' ? 'dai' : 'didi');
        break;
      case 'shriman':
        inverseChain.push('shrimati');
        break;
      case 'shrimati':
        inverseChain.push('shriman');
        break;
    }
  }

  return { inverseChain, inverseSpeaker };
}
