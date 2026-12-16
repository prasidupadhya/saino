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

export type ReviewStatus = 'disputed' | 'single-source' | 'inferred';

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
  /** Saved reference sources that explicitly list this term (empty when inferred). */
  sources: SourceKey[];
  /** Starts false for every term; only a Nepali speaker marks terms approved. */
  approved: false;
  /** True only when two or more saved sources actively disagree on this relation. */
  disputed: boolean;
  /** Distinguishes genuine source disagreement from single-source or inferred terms. */
  reviewStatus?: ReviewStatus;
  /** Plain note shown to the user and included in the review table. */
  reviewNote?: string;
}

export type QuestionKind = 'speaker' | 'relativeAge' | 'selfOrSibling' | 'parentBranch';

export interface DisambiguationOption {
  value: string;
  label: string;
  nepaliHint?: string;
}

export interface DisambiguationQuestion {
  /** Position-scoped key (e.g. "selfOrSibling:0" or "relativeAge:2") so distinct people never share one answer. */
  key: string;
  id: QuestionKind;
  /** Original chain index where this question applies. */
  position: number;
  prompt: string;
  options: DisambiguationOption[];
}

/** Map from position-scoped question key (e.g. "relativeAge:2") to chosen option value. */
export type DisambiguationAnswers = Record<string, string>;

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
      activeQuestions?: DisambiguationQuestion[];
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
      /** Questions already answered along this chain that can be toggled inline. */
      activeQuestions?: DisambiguationQuestion[];
    }
  | {
      kind: 'uncovered';
      canonicalChain: StepId[];
      message: string;
    };
