export type Gender = 'm' | 'f';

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

export type SourceKey =
  | 'academy'
  | 'turner-1931'
  | 'van-driem-2019'
  | 'peace-corps'
  | 'bamsawali'
  | 'omniglot'
  | 'nepalgo'
  | 'naatri-blog'
  | 'nepalansh'
  | 'rana-2005'
  | 'prasain-2007'
  | 'sinha-2012'
  | 'gautam-2026'
  | 'nepalayak'
  | 'ratopati';

/** Why a word needs a second look. No status means most sources agree, the Nepal Academy dictionary included where it has the word. */
export type ReviewStatus = 'disputed' | 'single-source' | 'inferred';

export type SectionId =
  | 'home'
  | 'grandparents'
  | 'father'
  | 'mother'
  | 'cousins'
  | 'siblings'
  | 'grandchildren'
  | 'spouse'
  | 'wife'
  | 'husband';

export interface Word {
  devanagari: string;
  roman: string;
}

/** `when` is set when the word goes by which of the two is older. */
export interface SpokenWord extends Word {
  when?: 'older' | 'younger';
}

export interface Term extends Word {
  id: string;
  /** Who this is, in English: "Mother’s elder sister". */
  relationLabel: string;
  section: SectionId;
  /** The chains this word answers, see terms.ts. */
  chains: string[];
  /** Set when only a man or only a woman says this word. */
  speaker?: Gender;
  /** Other English words people search for. */
  search?: string;
  variants?: (Word & { note?: string })[];
  /** What you say to their face, when the word above only names the relation: jethisasu, but didi. */
  address?: [SpokenWord, ...SpokenWord[]];
  /** Set with address when you can also just use their name. */
  byName?: true;
  /** How to describe the relation, when that differs from what you say to their face. */
  description?: Word;
  /** Why this word is used, in one plain sentence. */
  reason: string;
  /** Pages that list this word, see sources.ts. Empty when we worked it out ourselves. */
  sources: SourceKey[];
  reviewStatus?: ReviewStatus;
  reviewNote?: string;
  approved?: true;
}

/** 'same' means the chain came back to the person it left, such as "father’s son" meaning you. */
export type Answer = 'same' | 'older' | 'younger';

/** Answers by the position of the step they are about, so no two people share one. */
export type Answers = Readonly<Record<number, Answer>>;

export type Question =
  | { kind: 'speaker'; prompt: string; detail?: string }
  | {
      kind: 'person';
      position: number;
      prompt: string;
      options: { value: Answer; label: string; nepaliHint?: string }[];
    };

export type PersonQuestion = Extract<Question, { kind: 'person' }>;

export type CallBack =
  | { kind: 'resolved'; term: Term }
  | { kind: 'needs-speaker' };

export type Result =
  | { kind: 'empty' }
  | { kind: 'question'; question: Question }
  /** The chain leads back to the person asking. */
  | { kind: 'self'; answered: PersonQuestion[] }
  | {
      kind: 'resolved';
      term: Term;
      /** The chain with every loop and detour taken out. */
      chain: StepId[];
      callback: CallBack;
      /** Questions behind this answer, so they can be changed. */
      answered: PersonQuestion[];
    };
