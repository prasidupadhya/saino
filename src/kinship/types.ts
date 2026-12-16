export type SpeakerGender = 'm' | 'f';

export type StepId =
  | 'buba'
  | 'ama'
  | 'dai'
  | 'bhai'
  | 'didi'
  | 'bahini'
  | 'shriman'
  | 'shrimati'
  | 'chhora'
  | 'chhori';

export type StepGroup = 'parents' | 'siblings' | 'spouse' | 'children';

export interface StepDef {
  id: StepId;
  devanagari: string;
  roman: string;
  english: string;
  gender: SpeakerGender;
  group: StepGroup;
}

export type SourceKey =
  | 'bamsawali'
  | 'omniglot'
  | 'nepalgo'
  | 'naatri-blog'
  | 'nepalansh'
  | 'ling-app';

export interface TermVariant {
  devanagari: string;
  roman: string;
  note?: string;
}

export interface TermEntry {
  id: string;
  relationLabel: string;
  speakerScope: 'both' | 'm' | 'f';
  devanagari: string;
  roman: string;
  variants: TermVariant[];
  /** Present when the word used to address someone to their face differs from how the relation is described. */
  descriptionDevanagari?: string;
  descriptionRoman?: string;
  /** Plain one-sentence explanation of why this word is used. */
  reason: string;
  sources: SourceKey[];
  /** Starts false for every term; only a Nepali speaker marks terms approved. */
  approved: false;
  /** True when two independent sources disagree or usage varies noticeably across sources. */
  disputed: boolean;
  disputeNote?: string;
  /** Note for the review sheet when a term is inferred for reciprocal symmetry or from a single source. */
  reviewNote?: string;
}

export type QuestionKind = 'speaker' | 'relativeAge' | 'selfOrSibling' | 'parentBranch';

export interface DisambiguationOption {
  value: string;
  label: string;
  nepaliHint?: string;
}

export interface DisambiguationQuestion {
  id: QuestionKind;
  prompt: string;
  options: DisambiguationOption[];
}

export interface DisambiguationAnswers {
  relativeAge?: 'older' | 'younger';
  selfOrSibling?: 'self' | 'older' | 'younger';
  parentBranch?: 'same' | 'older' | 'younger';
}

export type CallBackResult =
  | {
      kind: 'resolved';
      term: TermEntry;
      inverseChain: StepId[];
      inverseSpeaker: SpeakerGender;
    }
  | {
      kind: 'needs-speaker';
      prompt: string;
    }
  | {
      kind: 'uncovered';
      reason: string;
    };

export type ResolutionResult =
  | {
      kind: 'empty';
    }
  | {
      kind: 'self';
      explanation: string;
      canonicalChain: StepId[];
    }
  | {
      kind: 'question';
      question: DisambiguationQuestion;
      canonicalChain: StepId[];
    }
  | {
      kind: 'resolved';
      term: TermEntry;
      canonicalChain: StepId[];
      targetGender: SpeakerGender;
      callback: CallBackResult;
      /** Non-null if the user already answered a disambiguation question that can be changed. */
      activeQuestion?: DisambiguationQuestion;
    }
  | {
      kind: 'uncovered';
      canonicalChain: StepId[];
      message: string;
    };
