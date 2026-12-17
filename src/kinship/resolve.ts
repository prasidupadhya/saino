import {
  collapseCousin,
  isSafeCousinBase,
  makeViaCousinTerm,
  type ChainLink
} from './cousins.ts';
import { invertChain, makeQuestionKey, makeSpeakerQuestion, reduceChain } from './reduce.ts';
import { STEPS_BY_ID } from './steps.ts';
import { buildCousinTerm, TERMS, type CousinBranchKey } from './terms.ts';
import type {
  CallBackResult,
  DisambiguationAnswers,
  DisambiguationQuestion,
  ResolutionResult,
  SpeakerGender,
  StepId,
  TermEntry
} from './types.ts';

type LookupResult =
  | {
      kind: 'term';
      term: TermEntry;
      usedCousinAgeQuestion?: DisambiguationQuestion;
      cousinAgeAnswer?: 'older' | 'younger';
    }
  | { kind: 'question'; question: DisambiguationQuestion }
  | { kind: 'uncovered' };

function makeCousinAgeQuestion(
  cousinGender: SpeakerGender,
  position: number
): DisambiguationQuestion {
  return {
    key: makeQuestionKey('relativeAge', position),
    id: 'relativeAge',
    position,
    prompt: 'Is this cousin older or younger than you?',
    options: [
      { value: 'older', label: 'Older than me', nepaliHint: cousinGender === 'm' ? 'दाइ' : 'दिदी' },
      { value: 'younger', label: 'Younger than me', nepaliHint: cousinGender === 'm' ? 'भाइ' : 'बहिनी' }
    ]
  };
}

function getCousinBranch(parent: StepId, sibling: StepId): CousinBranchKey | null {
  if (parent === 'buba') {
    if (sibling === 'dai') return 'thulobuba';
    if (sibling === 'bhai') return 'kaka';
    if (sibling === 'didi' || sibling === 'bahini') return 'phupu';
  }
  if (parent === 'ama') {
    if (sibling === 'dai' || sibling === 'bhai') return 'mama';
    if (sibling === 'didi') return 'thuliama';
    if (sibling === 'bahini') return 'saniama';
  }
  return null;
}

function isParent(step: StepId): boolean {
  return step === 'buba' || step === 'ama';
}

function isChild(step: StepId): boolean {
  return step === 'chhora' || step === 'chhori';
}

function isBrother(step: StepId): boolean {
  return step === 'dai' || step === 'bhai';
}

function isSister(step: StepId): boolean {
  return step === 'didi' || step === 'bahini';
}

function isSibling(step: StepId): boolean {
  return isBrother(step) || isSister(step);
}

function lookupCanonicalChain(
  chain: readonly StepId[],
  speaker: SpeakerGender | null,
  answers: DisambiguationAnswers,
  lastOriginPos: number
): LookupResult {
  const len = chain.length;

  // --- 1-step relations ---
  if (len === 1) {
    const s = chain[0];
    switch (s) {
      case 'buba':
        return { kind: 'term', term: TERMS.buba };
      case 'ama':
        return { kind: 'term', term: TERMS.ama };
      case 'dai':
        return { kind: 'term', term: TERMS.dai };
      case 'bhai':
        return { kind: 'term', term: TERMS.bhai };
      case 'didi':
        return { kind: 'term', term: TERMS.didi };
      case 'bahini':
        return { kind: 'term', term: TERMS.bahini };
      case 'shriman':
        return { kind: 'term', term: TERMS.shriman };
      case 'shrimati':
        return { kind: 'term', term: TERMS.shrimati };
      case 'chhora':
        return { kind: 'term', term: TERMS.chhora };
      case 'chhori':
        return { kind: 'term', term: TERMS.chhori };
    }
  }

  // --- 2-step relations ---
  if (len === 2) {
    const [a, b] = chain;

    // Grandparents
    if (isParent(a) && b === 'buba') return { kind: 'term', term: TERMS.hajurbuba };
    if (isParent(a) && b === 'ama') return { kind: 'term', term: TERMS.hajurama };

    // Father's siblings
    if (a === 'buba' && b === 'dai') return { kind: 'term', term: TERMS.thulobuba_paternal };
    if (a === 'buba' && b === 'bhai') return { kind: 'term', term: TERMS.kaka };
    if (a === 'buba' && isSister(b)) return { kind: 'term', term: TERMS.phupu };

    // Mother's siblings
    if (a === 'ama' && isBrother(b)) return { kind: 'term', term: TERMS.mama };
    if (a === 'ama' && b === 'didi') return { kind: 'term', term: TERMS.thuliama_maternal };
    if (a === 'ama' && b === 'bahini') return { kind: 'term', term: TERMS.saniama };

    // Siblings' spouses
    if (a === 'dai' && b === 'shrimati') return { kind: 'term', term: TERMS.bhauju };
    if (a === 'bhai' && b === 'shrimati') return { kind: 'term', term: TERMS.bhaibuhari };
    if (a === 'didi' && b === 'shriman') return { kind: 'term', term: TERMS.bhinaju };
    if (a === 'bahini' && b === 'shriman') return { kind: 'term', term: TERMS.bahinijwain };

    // Nephews and nieces (speaker-dependent!)
    if (isBrother(a) && isChild(b)) {
      if (speaker === null) {
        return {
          kind: 'question',
          question: makeSpeakerQuestion(
            'Are you a man or a woman? A man says bhatija/bhatiji for a brother’s children, while a woman says bhada/bhadai.'
          )
        };
      }
      if (speaker === 'm') {
        return { kind: 'term', term: b === 'chhora' ? TERMS.bhatija : TERMS.bhatiji };
      }
      return { kind: 'term', term: b === 'chhora' ? TERMS.bhada : TERMS.bhadai };
    }

    if (isSister(a) && isChild(b)) {
      if (speaker === null) {
        return {
          kind: 'question',
          question: makeSpeakerQuestion(
            'Are you a man or a woman? A man says bhanja/bhanji for a sister’s children, while a woman says chhora/chhori.'
          )
        };
      }
      if (speaker === 'm') {
        return { kind: 'term', term: b === 'chhora' ? TERMS.bhanja : TERMS.bhanji };
      }
      return { kind: 'term', term: b === 'chhora' ? TERMS.sister_chhora_f : TERMS.sister_chhori_f };
    }

    // Spouse's parents
    if ((a === 'shriman' || a === 'shrimati') && b === 'buba') {
      return { kind: 'term', term: TERMS.sasura };
    }
    if ((a === 'shriman' || a === 'shrimati') && b === 'ama') {
      return { kind: 'term', term: TERMS.sasu };
    }

    // Wife's siblings (man speaking)
    if (a === 'shrimati' && b === 'dai') return { kind: 'term', term: TERMS.jethan };
    if (a === 'shrimati' && b === 'bhai') return { kind: 'term', term: TERMS.sala };
    if (a === 'shrimati' && b === 'didi') return { kind: 'term', term: TERMS.jethisasu };
    if (a === 'shrimati' && b === 'bahini') return { kind: 'term', term: TERMS.sali };

    // Husband's siblings (woman speaking)
    if (a === 'shriman' && b === 'dai') return { kind: 'term', term: TERMS.jethaju };
    if (a === 'shriman' && b === 'bhai') return { kind: 'term', term: TERMS.dewar };
    if (a === 'shriman' && b === 'didi') return { kind: 'term', term: TERMS.amaju };
    if (a === 'shriman' && b === 'bahini') return { kind: 'term', term: TERMS.nanda };

    // Children's spouses and grandchildren
    if (a === 'chhora' && b === 'shrimati') return { kind: 'term', term: TERMS.buhari };
    if (a === 'chhori' && b === 'shriman') return { kind: 'term', term: TERMS.jwain };
    if (isChild(a) && b === 'chhora') return { kind: 'term', term: TERMS.nati };
    if (isChild(a) && b === 'chhori') return { kind: 'term', term: TERMS.natini };

    return { kind: 'uncovered' };
  }

  // --- 3-step relations ---
  if (len === 3) {
    const [a, b, c] = chain;

    // Great-grandparents
    if (isParent(a) && isParent(b) && c === 'buba') return { kind: 'term', term: TERMS.jijububa };
    if (isParent(a) && isParent(b) && c === 'ama') return { kind: 'term', term: TERMS.jijuama };

    // Age-neutral maternal uncle (ama -> buba/ama -> chhora, or ama -> sibling -> brother)
    if (
      (a === 'ama' && isParent(b) && c === 'chhora') ||
      (a === 'ama' && isSibling(b) && isBrother(c))
    ) {
      return { kind: 'term', term: TERMS.mama };
    }

    // Age-neutral paternal aunt (buba -> buba/ama -> chhori, or buba -> sibling -> sister)
    if (
      (a === 'buba' && isParent(b) && c === 'chhori') ||
      (a === 'buba' && isSibling(b) && isSister(c))
    ) {
      return { kind: 'term', term: TERMS.phupu };
    }

    // Age-neutral reciprocal of ama -> buba -> chhora (man's sister's child: buba/ama -> chhori -> child)
    if (isParent(a) && b === 'chhori' && isChild(c) && speaker === 'm') {
      return { kind: 'term', term: c === 'chhora' ? TERMS.bhanja : TERMS.bhanji };
    }

    // Age-neutral reciprocal of buba -> buba -> chhori (woman's brother's child: buba/ama -> chhora -> child)
    if (isParent(a) && b === 'chhora' && isChild(c) && speaker === 'f') {
      return { kind: 'term', term: c === 'chhora' ? TERMS.bhada : TERMS.bhadai };
    }

    // Grandfather's brothers
    if (isParent(a) && b === 'buba' && c === 'dai') return { kind: 'term', term: TERMS.thulohajurbuba };
    if (isParent(a) && b === 'buba' && c === 'bhai') return { kind: 'term', term: TERMS.kanchhahajurbuba };

    // Parents' siblings' spouses (aunts and uncles by marriage)
    if (a === 'buba' && b === 'dai' && c === 'shrimati') return { kind: 'term', term: TERMS.thuliama_paternal };
    if (a === 'buba' && b === 'bhai' && c === 'shrimati') return { kind: 'term', term: TERMS.kaki };
    if (a === 'buba' && isSister(b) && c === 'shriman') return { kind: 'term', term: TERMS.phupaju };
    if (a === 'ama' && isBrother(b) && c === 'shrimati') return { kind: 'term', term: TERMS.maiju };
    if (a === 'ama' && b === 'didi' && c === 'shriman') return { kind: 'term', term: TERMS.thulobuba_maternal };
    if (a === 'ama' && b === 'bahini' && c === 'shriman') return { kind: 'term', term: TERMS.sanobuba };

    // Cousins (all 6 parent-sibling branches, both son and daughter)
    if (isParent(a) && isChild(c)) {
      const branch = getCousinBranch(a, b);
      if (branch) {
        const cousinGender: SpeakerGender = c === 'chhora' ? 'm' : 'f';
        const question = makeCousinAgeQuestion(cousinGender, lastOriginPos);
        const ans = answers[question.key];
        if (ans !== 'older' && ans !== 'younger') {
          return { kind: 'question', question };
        }
        return {
          kind: 'term',
          term: buildCousinTerm(branch, cousinGender, ans),
          usedCousinAgeQuestion: question,
          cousinAgeAnswer: ans
        };
      }
    }

    // Spouse's grandparents (reciprocal of natibuhari / natijwain)
    if ((a === 'shriman' || a === 'shrimati') && isParent(b) && c === 'buba') {
      return { kind: 'term', term: TERMS.spouse_hajurbuba };
    }
    if ((a === 'shriman' || a === 'shrimati') && isParent(b) && c === 'ama') {
      return { kind: 'term', term: TERMS.spouse_hajurama };
    }

    // Wife's siblings' spouses
    if (a === 'shrimati' && b === 'dai' && c === 'shrimati') return { kind: 'term', term: TERMS.jethan_didi };
    if (a === 'shrimati' && b === 'bhai' && c === 'shrimati') return { kind: 'term', term: TERMS.sala_wife };
    if (a === 'shrimati' && b === 'didi' && c === 'shriman') return { kind: 'term', term: TERMS.sadhu_dai };
    if (a === 'shrimati' && b === 'bahini' && c === 'shriman') return { kind: 'term', term: TERMS.sadhu_bhai };

    // Husband's siblings' spouses
    if (a === 'shriman' && b === 'dai' && c === 'shrimati') return { kind: 'term', term: TERMS.jethani };
    if (a === 'shriman' && b === 'bhai' && c === 'shrimati') return { kind: 'term', term: TERMS.deurani };
    if (a === 'shriman' && b === 'didi' && c === 'shriman') return { kind: 'term', term: TERMS.amaju_husband };
    if (a === 'shriman' && b === 'bahini' && c === 'shriman') return { kind: 'term', term: TERMS.nandebhai };

    // Spouse's siblings' children (reciprocals for uncles/aunts by marriage)
    if (a === 'shriman' && isBrother(b) && isChild(c)) {
      return {
        kind: 'term',
        term: c === 'chhora' ? TERMS.spouse_brother_son_f : TERMS.spouse_brother_daughter_f
      };
    }
    if (a === 'shriman' && isSister(b) && isChild(c)) {
      return {
        kind: 'term',
        term: c === 'chhora' ? TERMS.spouse_sister_son_f : TERMS.spouse_sister_daughter_f
      };
    }
    if (a === 'shrimati' && isBrother(b) && isChild(c)) {
      return {
        kind: 'term',
        term: c === 'chhora' ? TERMS.spouse_brother_son_m : TERMS.spouse_brother_daughter_m
      };
    }
    if (a === 'shrimati' && isSister(b) && isChild(c)) {
      return {
        kind: 'term',
        term: c === 'chhora' ? TERMS.spouse_sister_son_m : TERMS.spouse_sister_daughter_m
      };
    }

    // Sibling's spouse's siblings (solti / soltini)
    if (
      (isBrother(a) && b === 'shrimati' && isBrother(c)) ||
      (isSister(a) && b === 'shriman' && isBrother(c))
    ) {
      return { kind: 'term', term: TERMS.solti };
    }
    if (
      (isBrother(a) && b === 'shrimati' && isSister(c)) ||
      (isSister(a) && b === 'shriman' && isSister(c))
    ) {
      return { kind: 'term', term: TERMS.soltini };
    }

    // Brother's grandchildren (reciprocal for grandfather's brother, man speaking)
    if (isBrother(a) && isChild(b) && isChild(c)) {
      if (speaker === null) {
        return {
          kind: 'question',
          question: makeSpeakerQuestion(
            'Are you a man or a woman? This decides whether you are their grandfather’s brother.'
          )
        };
      }
      if (speaker === 'm') {
        return {
          kind: 'term',
          term: c === 'chhora' ? TERMS.sibling_grandson : TERMS.sibling_granddaughter
        };
      }
      return { kind: 'uncovered' };
    }

    // Child's in-laws (samdhi / samdhini)
    if (
      (a === 'chhora' && b === 'shrimati' && c === 'buba') ||
      (a === 'chhori' && b === 'shriman' && c === 'buba')
    ) {
      return { kind: 'term', term: TERMS.samdhi };
    }
    if (
      (a === 'chhora' && b === 'shrimati' && c === 'ama') ||
      (a === 'chhori' && b === 'shriman' && c === 'ama')
    ) {
      return { kind: 'term', term: TERMS.samdhini };
    }

    // Grandchild's spouse
    if (isChild(a) && b === 'chhora' && c === 'shrimati') return { kind: 'term', term: TERMS.natibuhari };
    if (isChild(a) && b === 'chhori' && c === 'shriman') return { kind: 'term', term: TERMS.natijwain };

    // Great-grandchildren
    if (isChild(a) && isChild(b) && c === 'chhora') return { kind: 'term', term: TERMS.panati };
    if (isChild(a) && isChild(b) && c === 'chhori') return { kind: 'term', term: TERMS.panatini };

    return { kind: 'uncovered' };
  }

  // --- 4-step relations ---
  if (len === 4) {
    const [a, b, c, d] = chain;

    // Age-neutral maternal uncle's wife (ama -> buba/ama -> chhora -> shrimati, or ama -> sibling -> brother -> shrimati)
    if (
      ((a === 'ama' && isParent(b) && c === 'chhora') ||
        (a === 'ama' && isSibling(b) && isBrother(c))) &&
      d === 'shrimati'
    ) {
      return { kind: 'term', term: TERMS.maiju };
    }

    // Age-neutral paternal aunt's husband (buba -> buba/ama -> chhori -> shriman, or buba -> sibling -> sister -> shriman)
    if (
      ((a === 'buba' && isParent(b) && c === 'chhori') ||
        (a === 'buba' && isSibling(b) && isSister(c))) &&
      d === 'shriman'
    ) {
      return { kind: 'term', term: TERMS.phupaju };
    }

    // Age-neutral mama's or phupu's children (4-step via parent or sibling)
    if (
      ((a === 'ama' && isParent(b) && c === 'chhora') ||
        (a === 'ama' && isSibling(b) && isBrother(c))) &&
      isChild(d)
    ) {
      const cousinGender: SpeakerGender = d === 'chhora' ? 'm' : 'f';
      const question = makeCousinAgeQuestion(cousinGender, lastOriginPos);
      const ans = answers[question.key];
      if (ans !== 'older' && ans !== 'younger') {
        return { kind: 'question', question };
      }
      return {
        kind: 'term',
        term: buildCousinTerm('mama', cousinGender, ans),
        usedCousinAgeQuestion: question,
        cousinAgeAnswer: ans
      };
    }

    if (
      ((a === 'buba' && isParent(b) && c === 'chhori') ||
        (a === 'buba' && isSibling(b) && isSister(c))) &&
      isChild(d)
    ) {
      const cousinGender: SpeakerGender = d === 'chhora' ? 'm' : 'f';
      const question = makeCousinAgeQuestion(cousinGender, lastOriginPos);
      const ans = answers[question.key];
      if (ans !== 'older' && ans !== 'younger') {
        return { kind: 'question', question };
      }
      return {
        kind: 'term',
        term: buildCousinTerm('phupu', cousinGender, ans),
        usedCousinAgeQuestion: question,
        cousinAgeAnswer: ans
      };
    }

    // Age-neutral reciprocals of 4-step maiju / phupaju
    if (a === 'shriman' && isParent(b) && c === 'chhori' && isChild(d)) {
      return {
        kind: 'term',
        term: d === 'chhora' ? TERMS.spouse_sister_son_f : TERMS.spouse_sister_daughter_f
      };
    }
    if (a === 'shrimati' && isParent(b) && c === 'chhora' && isChild(d)) {
      return {
        kind: 'term',
        term: d === 'chhora' ? TERMS.spouse_brother_son_m : TERMS.spouse_brother_daughter_m
      };
    }

    // Reciprocal of ama -> sibling -> brother -> shrimati (shriman -> sibling -> sibling -> child)
    if (a === 'shriman' && isSibling(b) && isSister(c) && isChild(d)) {
      return {
        kind: 'term',
        term: d === 'chhora' ? TERMS.spouse_sister_son_f : TERMS.spouse_sister_daughter_f
      };
    }
    if (a === 'shrimati' && isSibling(b) && isBrother(c) && isChild(d)) {
      return {
        kind: 'term',
        term: d === 'chhora' ? TERMS.spouse_brother_son_m : TERMS.spouse_brother_daughter_m
      };
    }

    // Reciprocal of 3-step age-neutral mama/phupu via sibling (sibling -> sibling -> child, speaker known)
    if (isSibling(a) && isSister(b) && isChild(c) && d === 'chhora') {
      // Not 4-step, ignore
    }

    // Grandfather's brother's wife (Bamsawali)
    if (isParent(a) && b === 'buba' && c === 'dai' && d === 'shrimati') {
      return { kind: 'term', term: TERMS.jethihajurama };
    }
    if (isParent(a) && b === 'buba' && c === 'bhai' && d === 'shrimati') {
      return { kind: 'term', term: TERMS.kanchhihajurama };
    }

    // Husband's brother's grandchild (dedicated entries with accurate woman-speaking reason!)
    if (a === 'shriman' && isBrother(b) && isChild(c) && d === 'chhora') {
      return { kind: 'term', term: TERMS.husband_brother_grandson };
    }
    if (a === 'shriman' && isBrother(b) && isChild(c) && d === 'chhori') {
      return { kind: 'term', term: TERMS.husband_brother_granddaughter };
    }

    return { kind: 'uncovered' };
  }

  return { kind: 'uncovered' };
}

function computeCallBack(
  canonicalChain: readonly StepId[],
  speaker: SpeakerGender | null,
  cousinAgeAnswer?: 'older' | 'younger'
): CallBackResult {
  if (speaker === null) {
    return {
      kind: 'needs-speaker',
      prompt: 'Pick Man or Woman at the top to see what they call you back.'
    };
  }

  const { inverseChain, inverseSpeaker } = invertChain(canonicalChain, speaker);
  const normalizedInverse = normalizeAgeNeutralInverse(inverseChain, inverseSpeaker);

  const flippedAnswers: DisambiguationAnswers = {};
  if (cousinAgeAnswer) {
    const flipped = cousinAgeAnswer === 'older' ? 'younger' : 'older';
    flippedAnswers[makeQuestionKey('relativeAge', Math.max(0, normalizedInverse.length - 1))] =
      flipped;
  }

  const inverseReduced = reduceChain(normalizedInverse, inverseSpeaker, flippedAnswers);
  if (inverseReduced.kind !== 'reduced' || inverseReduced.chain.length === 0) {
    return {
      kind: 'uncovered',
      reason: 'Could not determine a single reciprocal word from their side.'
    };
  }

  const inverseLookup = lookupCanonicalChain(
    inverseReduced.chain,
    inverseSpeaker,
    flippedAnswers,
    inverseReduced.chain.length - 1
  );

  if (inverseLookup.kind !== 'term') {
    return {
      kind: 'uncovered',
      reason: 'Saino does not have a verified reciprocal word for this relation yet.'
    };
  }

  return {
    kind: 'resolved',
    term: inverseLookup.term,
    inverseChain: inverseReduced.chain,
    inverseSpeaker
  };
}

/**
 * Inverses of age-neutral chains like [ama, didi, bhai] produce [dai, bahini, chhora] for a male
 * speaker (sister's son via sibling hop). Because a man's sister's child is always bhanja/bhanji
 * regardless of the sister's age, and a woman's brother's child is always bhada/bhadai regardless
 * of the brother's age, collapse those safe inverse prefixes to their 2-step form.
 */
function normalizeAgeNeutralInverse(chain: StepId[], speaker: SpeakerGender): StepId[] {
  if (chain.length === 3) {
    const [a, b, c] = chain;
    if ((isSibling(a) && isSister(b) && isChild(c)) || (isParent(a) && b === 'chhori' && isChild(c))) {
      if (speaker === 'm') return ['didi', c];
    }
    if ((isSibling(a) && isBrother(b) && isChild(c)) || (isParent(a) && b === 'chhora' && isChild(c))) {
      if (speaker === 'f') return ['dai', c];
    }
  }
  if (chain.length === 4) {
    const [a, b, c, d] = chain;
    // Inverse of 4-step cousin via [ama, buba, chhora, chhora] -> [buba, buba, chhori, chhora]
    if (a === 'buba' && isParent(b) && c === 'chhori' && isChild(d)) {
      return ['buba', 'didi', d];
    }
    if (a === 'buba' && isSibling(b) && isSister(c) && isChild(d)) {
      return ['buba', 'didi', d];
    }
    // Inverse of 4-step cousin via [buba, buba, chhori, chhora] -> [ama, buba, chhora, chhora]
    if (a === 'ama' && isParent(b) && c === 'chhora' && isChild(d)) {
      return ['ama', 'bhai', d];
    }
    if (a === 'ama' && isSibling(b) && isBrother(c) && isChild(d)) {
      return ['ama', 'bhai', d];
    }
  }
  return chain;
}

/**
 * Resolves a chain, but drops questions that cannot help: ones where every answer ends up
 * not covered, and ones where every answer gives the same word and the same call-back.
 */
export function resolveRelation(
  rawChain: readonly StepId[],
  speaker: SpeakerGender | null,
  answers: DisambiguationAnswers = {}
): ResolutionResult {
  const result = resolveOnce(rawChain, speaker, answers);
  if (result.kind !== 'question') return result;

  const { key, id, options } = result.question;
  const outcomes = options.map((option) =>
    id === 'speaker'
      ? resolveRelation(rawChain, option.value as SpeakerGender, answers)
      : resolveRelation(rawChain, speaker, { ...answers, [key]: option.value })
  );

  const [first] = outcomes;
  if (outcomes.every((o) => o.kind === 'uncovered')) return first;

  if (id !== 'speaker') {
    const [signature, ...others] = options.map((option) =>
      outcomeSignature(rawChain, speaker, { ...answers, [key]: option.value })
    );
    if (others.every((other) => other === signature)) {
      if (first.kind !== 'resolved') return first;
      const activeQuestions = first.activeQuestions?.filter((q) => q.key !== key);
      return { ...first, activeQuestions: activeQuestions?.length ? activeQuestions : undefined };
    }
  }

  return result;
}

/** Everything the user could still end up seeing from here, as a comparable string. */
function outcomeSignature(
  rawChain: readonly StepId[],
  speaker: SpeakerGender | null,
  answers: DisambiguationAnswers
): string {
  const result = resolveOnce(rawChain, speaker, answers);
  if (result.kind === 'resolved') {
    const { term, callback } = result;
    const back = callback.kind === 'resolved' ? callback.term.devanagari : callback.kind;
    return [term.devanagari, term.relationLabel, term.descriptionDevanagari, back].join('|');
  }
  if (result.kind === 'question' && result.question.id !== 'speaker') {
    const { key, options } = result.question;
    const branches = options.map((option) =>
      outcomeSignature(rawChain, speaker, { ...answers, [key]: option.value })
    );
    return `${key}{${branches.join(';')}}`;
  }
  return result.kind;
}

function resolveOnce(
  rawChain: readonly StepId[],
  speaker: SpeakerGender | null,
  answers: DisambiguationAnswers
): ResolutionResult {
  if (rawChain.length === 0) {
    return { kind: 'empty' };
  }

  const reduced = reduceChain(rawChain, speaker, answers);

  if (reduced.kind === 'question') {
    return {
      kind: 'question',
      question: reduced.question,
      canonicalChain: reduced.partialChain
    };
  }

  if (reduced.chain.length === 0) {
    return {
      kind: 'self',
      explanation: 'That chain loops right back to you.',
      canonicalChain: [],
      activeQuestions: reduced.usedQuestions.length > 0 ? reduced.usedQuestions : undefined
    };
  }

  const usedQuestions = [...reduced.usedQuestions];
  let links: ChainLink[] = reduced.chain.map((step, i) => ({
    step,
    position: reduced.positions[i],
    path: [step]
  }));
  let viaCousin = false;
  let lookup: LookupResult;

  // When no rule covers the chain, treat a cousin inside it as a sibling and look again.
  for (;;) {
    lookup = lookupCanonicalChain(
      links.map((l) => l.step),
      speaker,
      answers,
      links[links.length - 1].position
    );
    if (lookup.kind !== 'uncovered') break;

    const collapsed = collapseCousin(links, answers);
    if (!collapsed) break;
    if (collapsed.kind === 'question') {
      return { kind: 'question', question: collapsed.question, canonicalChain: reduced.chain };
    }
    links = collapsed.links;
    usedQuestions.push(collapsed.question);
    viaCousin = true;
  }

  if (lookup.kind === 'question') {
    return {
      kind: 'question',
      question: lookup.question,
      canonicalChain: reduced.chain
    };
  }

  if (lookup.kind === 'uncovered' || (viaCousin && !isSafeCousinBase(lookup.term))) {
    return {
      kind: 'uncovered',
      canonicalChain: reduced.chain,
      message:
        'Saino does not cover this relation yet. We would rather say so plainly than guess a word.'
    };
  }

  const lookupChain = links.map((l) => l.step);
  let term = lookup.term;
  let callback = computeCallBack(lookupChain, speaker, lookup.cousinAgeAnswer);
  if (viaCousin) {
    term = makeViaCousinTerm(term, reduced.chain);
    if (callback.kind === 'resolved' && speaker !== null) {
      callback = {
        ...callback,
        term: makeViaCousinTerm(
          callback.term,
          invertChain(reduced.chain, speaker).inverseChain
        )
      };
    }
  }

  const targetGender = STEPS_BY_ID[reduced.chain[reduced.chain.length - 1]].gender;
  const activeQuestions = [
    ...usedQuestions,
    ...(lookup.usedCousinAgeQuestion ? [lookup.usedCousinAgeQuestion] : [])
  ];

  return {
    kind: 'resolved',
    term,
    canonicalChain: reduced.chain,
    targetGender,
    callback,
    activeQuestions: activeQuestions.length > 0 ? activeQuestions : undefined
  };
}
