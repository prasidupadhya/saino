import { STEPS_BY_ID } from './steps.ts';
import type {
  DisambiguationAnswers,
  DisambiguationQuestion,
  SpeakerGender,
  StepId
} from './types.ts';

export type ReduceOutcome =
  | {
      kind: 'reduced';
      chain: StepId[];
      usedQuestion?: DisambiguationQuestion;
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

export function makeSpeakerQuestion(context: string): DisambiguationQuestion {
  return {
    id: 'speaker',
    prompt: context,
    options: [
      { value: 'm', label: 'Man' },
      { value: 'f', label: 'Woman' }
    ]
  };
}

function makeSelfOrSiblingQuestion(targetGender: SpeakerGender): DisambiguationQuestion {
  if (targetGender === 'm') {
    return {
      id: 'selfOrSibling',
      prompt: 'This could mean you or a brother. Who do you mean?',
      options: [
        { value: 'self', label: 'Yourself' },
        { value: 'older', label: 'Elder brother', nepaliHint: 'दाइ' },
        { value: 'younger', label: 'Younger brother', nepaliHint: 'भाइ' }
      ]
    };
  }
  return {
    id: 'selfOrSibling',
    prompt: 'This could mean you or a sister. Who do you mean?',
    options: [
      { value: 'self', label: 'Yourself' },
      { value: 'older', label: 'Elder sister', nepaliHint: 'दिदी' },
      { value: 'younger', label: 'Younger sister', nepaliHint: 'बहिनी' }
    ]
  };
}

function makeSiblingAgeQuestion(targetGender: SpeakerGender): DisambiguationQuestion {
  if (targetGender === 'm') {
    return {
      id: 'relativeAge',
      prompt: 'Is this brother older or younger than you?',
      options: [
        { value: 'older', label: 'Older than me', nepaliHint: 'दाइ' },
        { value: 'younger', label: 'Younger than me', nepaliHint: 'भाइ' }
      ]
    };
  }
  return {
    id: 'relativeAge',
    prompt: 'Is this sister older or younger than you?',
    options: [
      { value: 'older', label: 'Older than me', nepaliHint: 'दिदी' },
      { value: 'younger', label: 'Younger than me', nepaliHint: 'बहिनी' }
    ]
  };
}

function makeParentBranchQuestion(parent: 'buba' | 'ama'): DisambiguationQuestion {
  if (parent === 'buba') {
    return {
      id: 'parentBranch',
      prompt: 'Your grandparent’s son could be your father or his brother. Who do you mean?',
      options: [
        { value: 'same', label: 'Your father', nepaliHint: 'बुबा' },
        { value: 'older', label: 'Father’s elder brother', nepaliHint: 'ठूलोबुबा' },
        { value: 'younger', label: 'Father’s younger brother', nepaliHint: 'काका' }
      ]
    };
  }
  return {
    id: 'parentBranch',
    prompt: 'Your grandparent’s daughter could be your mother or her sister. Who do you mean?',
    options: [
      { value: 'same', label: 'Your mother', nepaliHint: 'आमा' },
      { value: 'older', label: 'Mother’s elder sister', nepaliHint: 'ठूलीआमा' },
      { value: 'younger', label: 'Mother’s younger sister', nepaliHint: 'सानीआमा' }
    ]
  };
}

/**
 * Reduces a kinship chain into its shortest canonical form.
 * Every rewrite strictly decreases chain length, guaranteeing termination.
 */
export function reduceChain(
  rawChain: readonly StepId[],
  speaker: SpeakerGender | null,
  answers: DisambiguationAnswers = {}
): ReduceOutcome {
  let chain = [...rawChain];
  let usedQuestion: DisambiguationQuestion | undefined;

  let changed = true;
  while (changed) {
    changed = false;

    // Pass 1: deterministic length-decreasing rewrites anywhere in the chain
    for (let i = 0; i < chain.length - 1; i++) {
      const a = chain[i];
      const b = chain[i + 1];

      // 1a. Parent's spouse -> other parent
      if (a === 'buba' && b === 'shrimati') {
        chain.splice(i, 2, 'ama');
        changed = true;
        break;
      }
      if (a === 'ama' && b === 'shriman') {
        chain.splice(i, 2, 'buba');
        changed = true;
        break;
      }

      // 1b. Spouse bounce-back cancels
      if ((a === 'shriman' && b === 'shrimati') || (a === 'shrimati' && b === 'shriman')) {
        chain.splice(i, 2);
        changed = true;
        break;
      }

      // 1c. Sibling's parent -> same parent
      if (isSibling(a) && isParent(b)) {
        chain.splice(i, 2, b);
        changed = true;
        break;
      }

      // 1d. Child's sibling -> child of matching gender
      if (isChild(a) && isSibling(b)) {
        const replacement: StepId = MALE_SIBLINGS.has(b) ? 'chhora' : 'chhori';
        chain.splice(i, 2, replacement);
        changed = true;
        break;
      }

      // 1e. Spouse's child -> own child (same household assumption)
      if (isSpouse(a) && isChild(b)) {
        chain.splice(i, 2, b);
        changed = true;
        break;
      }

      // 1f. Child's parent -> cancels to previous node or shifts to previous node's spouse
      if (isChild(a) && isParent(b)) {
        const prevGender: SpeakerGender | null =
          i === 0 ? speaker : STEPS_BY_ID[chain[i - 1]].gender;

        if (prevGender === null) {
          return {
            kind: 'question',
            question: makeSpeakerQuestion(
              'Are you a man or a woman? This decides whether your child’s parent is you or your spouse.'
            ),
            partialChain: chain
          };
        }

        if ((prevGender === 'm' && b === 'buba') || (prevGender === 'f' && b === 'ama')) {
          chain.splice(i, 2);
          changed = true;
          break;
        }
        if (prevGender === 'm' && b === 'ama') {
          chain.splice(i, 2, 'shrimati');
          changed = true;
          break;
        }
        if (prevGender === 'f' && b === 'buba') {
          chain.splice(i, 2, 'shriman');
          changed = true;
          break;
        }
      }

      // 1g. Transitive sibling chains (elder of elder is elder; younger of younger is younger)
      if (ELDER_SIBLINGS.has(a) && ELDER_SIBLINGS.has(b)) {
        chain.splice(i, 2, b);
        changed = true;
        break;
      }
      if (YOUNGER_SIBLINGS.has(a) && YOUNGER_SIBLINGS.has(b)) {
        chain.splice(i, 2, b);
        changed = true;
        break;
      }

      // 1h. Unambiguous cross-gender parent's child for mother's brother (mama) and father's sister (phupu)
      if (i + 2 < chain.length) {
        const c = chain[i + 2];
        if (a === 'ama' && isParent(b) && c === 'chhora') {
          // Mother's parent's son is always mother's brother (mama), regardless of age
          chain.splice(i, 3, 'ama', 'bhai');
          changed = true;
          break;
        }
        if (a === 'buba' && isParent(b) && c === 'chhori') {
          // Father's parent's daughter is always father's sister (phupu), regardless of age
          chain.splice(i, 3, 'buba', 'bahini');
          changed = true;
          break;
        }
      }
    }

    if (changed) continue;

    // Pass 2: ambiguous root patterns that require one focused user question
    if (chain.length >= 2) {
      const [first, second] = chain;

      // 2a. Parent's child at root (e.g. buba -> chhora, ama -> chhori)
      const isParentChild = isParent(first) && isChild(second);

      // 2b. Reversing sibling chain at root (e.g. dai -> bhai, didi -> bhai, bhai -> didi)
      const isReversingSibling =
        (ELDER_SIBLINGS.has(first) && YOUNGER_SIBLINGS.has(second)) ||
        (YOUNGER_SIBLINGS.has(first) && ELDER_SIBLINGS.has(second));

      if (isParentChild || isReversingSibling) {
        const targetGender: SpeakerGender =
          second === 'chhora' || MALE_SIBLINGS.has(second) ? 'm' : 'f';

        if (speaker === null) {
          return {
            kind: 'question',
            question: makeSpeakerQuestion(
              'Are you a man or a woman? This tells us whether this chain could loop back to you.'
            ),
            partialChain: chain
          };
        }

        const couldBeSelf = speaker === targetGender;

        if (couldBeSelf) {
          const question = makeSelfOrSiblingQuestion(targetGender);
          const ans = answers.selfOrSibling;
          if (!ans) {
            return { kind: 'question', question, partialChain: chain };
          }
          usedQuestion = question;
          if (ans === 'self') {
            chain.splice(0, 2);
          } else if (ans === 'older') {
            chain.splice(0, 2, targetGender === 'm' ? 'dai' : 'didi');
          } else {
            chain.splice(0, 2, targetGender === 'm' ? 'bhai' : 'bahini');
          }
          changed = true;
          continue;
        } else {
          const question = makeSiblingAgeQuestion(targetGender);
          const ans = answers.relativeAge;
          if (!ans) {
            return { kind: 'question', question, partialChain: chain };
          }
          usedQuestion = question;
          if (ans === 'older') {
            chain.splice(0, 2, targetGender === 'm' ? 'dai' : 'didi');
          } else {
            chain.splice(0, 2, targetGender === 'm' ? 'bhai' : 'bahini');
          }
          changed = true;
          continue;
        }
      }
    }

    // 2c. Parent's parent's same-gender child (buba -> buba -> chhora, ama -> ama -> chhori)
    if (chain.length >= 3) {
      const [first, second, third] = chain;
      if (first === 'buba' && isParent(second) && third === 'chhora') {
        const question = makeParentBranchQuestion('buba');
        const ans = answers.parentBranch;
        if (!ans) {
          return { kind: 'question', question, partialChain: chain };
        }
        usedQuestion = question;
        if (ans === 'same') {
          chain.splice(0, 3, 'buba');
        } else if (ans === 'older') {
          chain.splice(0, 3, 'buba', 'dai');
        } else {
          chain.splice(0, 3, 'buba', 'bhai');
        }
        changed = true;
        continue;
      }

      if (first === 'ama' && isParent(second) && third === 'chhori') {
        const question = makeParentBranchQuestion('ama');
        const ans = answers.parentBranch;
        if (!ans) {
          return { kind: 'question', question, partialChain: chain };
        }
        usedQuestion = question;
        if (ans === 'same') {
          chain.splice(0, 3, 'ama');
        } else if (ans === 'older') {
          chain.splice(0, 3, 'ama', 'didi');
        } else {
          chain.splice(0, 3, 'ama', 'bahini');
        }
        changed = true;
        continue;
      }
    }
  }

  return { kind: 'reduced', chain, usedQuestion };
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
