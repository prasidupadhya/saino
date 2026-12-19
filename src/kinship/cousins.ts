import type { Gender, StepId, Term, Word } from './types.ts';

interface CousinBranch {
  id: string;
  /** The parent's brother or sister this cousin comes from. */
  via: string[];
  label: string;
  son: Word;
  daughter: Word;
}

export const COUSIN_BRANCHES: CousinBranch[] = [
  {
    id: 'thulobuba',
    via: ['buba.dai'],
    label: 'Father’s elder brother’s',
    son: { devanagari: 'ठूलोबुबाको छोरा', roman: 'thulobubako chhora' },
    daughter: { devanagari: 'ठूलोबुबाकी छोरी', roman: 'thulobubaki chhori' }
  },
  {
    id: 'kaka',
    via: ['buba.bhai'],
    label: 'Father’s younger brother’s',
    son: { devanagari: 'काकाको छोरा', roman: 'kakako chhora' },
    daughter: { devanagari: 'काकाकी छोरी', roman: 'kakaki chhori' }
  },
  {
    id: 'phupu',
    via: ['buba.didi', 'buba.bahini'],
    label: 'Father’s sister’s',
    son: { devanagari: 'फुपूको छोरा', roman: 'phupuko chhora' },
    daughter: { devanagari: 'फुपूकी छोरी', roman: 'phupuki chhori' }
  },
  {
    id: 'mama',
    via: ['ama.bhai', 'ama.dai'],
    label: 'Mother’s brother’s',
    son: { devanagari: 'मामाको छोरा', roman: 'mamako chhora' },
    daughter: { devanagari: 'मामाकी छोरी', roman: 'mamaki chhori' }
  },
  {
    id: 'thuliama',
    via: ['ama.didi'],
    label: 'Mother’s elder sister’s',
    son: { devanagari: 'ठूलीआमाको छोरा', roman: 'thuliamako chhora' },
    daughter: { devanagari: 'ठूलीआमाकी छोरी', roman: 'thuliamaki chhori' }
  },
  {
    id: 'saniama',
    via: ['ama.bahini'],
    label: 'Mother’s younger sister’s',
    son: { devanagari: 'सानीआमाको छोरा', roman: 'saniamako chhora' },
    daughter: { devanagari: 'सानीआमाकी छोरी', roman: 'saniamaki chhori' }
  }
];

/**
 * A phupu's children are brothers and sisters too. Some families put a word in front to show they
 * are the father's sister's side, and that word varies. No source says the plain word is wrong.
 */
const PHUPU_VARIANTS: Partial<Record<StepId, Term['variants']>> = {
  dai: [
    { devanagari: 'भानिज दाइ', roman: 'bhanij dai', note: 'Omniglot' },
    { devanagari: 'भान्दाइ', roman: 'bhandai', note: 'Rana' },
    { devanagari: 'बाहुन दाजु', roman: 'bahun daju', note: 'Gautam' }
  ],
  bhai: [
    { devanagari: 'भानिज भाइ', roman: 'bhanij bhai', note: 'Omniglot' },
    { devanagari: 'भान्जा भाइ', roman: 'bhanja bhai', note: 'Rana' },
    { devanagari: 'बाहुन भाइ', roman: 'bahun bhai', note: 'Gautam' }
  ],
  didi: [
    { devanagari: 'भान्जी दिदी', roman: 'bhanji didi', note: 'Omniglot, Rana' },
    { devanagari: 'बाहुन दिदी', roman: 'bahun didi', note: 'Gautam' }
  ],
  bahini: [
    { devanagari: 'भान्जी बहिनी', roman: 'bhanji bahini', note: 'Omniglot, Rana' },
    { devanagari: 'बाहुन बहिनी', roman: 'bahun bahini', note: 'Gautam' }
  ]
};

/** The brother or sister word for someone of this gender and age. */
export function siblingStep(gender: Gender, age: 'older' | 'younger'): StepId {
  if (gender === 'm') return age === 'older' ? 'dai' : 'bhai';
  return age === 'older' ? 'didi' : 'bahini';
}

/** A cousin takes the brother or sister word, but is described through their parent. */
export function makeCousinTerm(
  branch: CousinBranch,
  gender: Gender,
  age: 'older' | 'younger',
  sibling: Term
): Term {
  const child = gender === 'm' ? 'chhora' : 'chhori';
  const description = gender === 'm' ? branch.son : branch.daughter;
  const isPhupu = branch.id === 'phupu';
  const extra = isPhupu ? (PHUPU_VARIANTS[siblingStep(gender, age)] ?? []) : [];
  return {
    id: `cousin_${branch.id}_${gender}_${age}`,
    section: 'cousins',
    chains: branch.via.map((via) => `${via}.${child}`),
    relationLabel: `${branch.label} ${gender === 'm' ? 'son' : 'daughter'}`,
    search: 'cousin',
    devanagari: sibling.devanagari,
    roman: sibling.roman,
    variants: [...(sibling.variants ?? []), ...extra],
    description,
    reason: `Nepali has no separate word for cousin, so you call ${age === 'older' ? 'an older' : 'a younger'} cousin ${sibling.roman} like a sibling and describe the relation as ${description.roman}.${isPhupu ? ' Some families add a word in front to show which side they are from.' : ''}`,
    sources: [
      'bamsawali', 'omniglot', 'nepalgo', 'naatri-blog', 'nepalansh', 'rana-2005', 'sinha-2012',
      'gautam-2026', 'van-driem-2019', 'nepalayak'
    ]
  };
}
