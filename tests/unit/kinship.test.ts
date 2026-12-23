import { describe, expect, it } from 'vitest';
import {
  adaptChain,
  canAddStep,
  COUSINS,
  genderAt,
  invertChain,
  isStepId,
  isValidChain,
  resolveRelation,
  STEPS,
  TERMS,
  type Answers,
  type Gender,
  type StepId
} from '../../src/kinship/index.ts';

interface KnownAnswerCase {
  label: string;
  speaker: Gender;
  chain: StepId[];
  answers?: Answers;
  expectedDevanagari: string;
  expectedRoman: string;
  expectedCallbackDevanagari: string;
  expectedDisputed?: boolean;
  expectedDescription?: string;
}

/**
 * Expected answers written directly from tmp/sources/ (bamsawali, omniglot, nepalgo,
 * naatri-blog, nepalansh), NOT copied from code output.
 */
const KNOWN_ANSWERS: KnownAnswerCase[] = [
  // Core prompt example
  {
    label: 'Mother’s elder sister’s husband (man)',
    speaker: 'm',
    chain: ['ama', 'didi', 'shriman'],
    expectedDevanagari: 'ठूलोबुबा',
    expectedRoman: 'thulobuba',
    expectedCallbackDevanagari: 'छोरा',
    expectedDisputed: false
  },
  {
    label: 'Mother’s elder sister’s husband (woman)',
    speaker: 'f',
    chain: ['ama', 'didi', 'shriman'],
    expectedDevanagari: 'ठूलोबुबा',
    expectedRoman: 'thulobuba',
    expectedCallbackDevanagari: 'छोरी',
    expectedDisputed: false
  },

  // Trap 1: Speaker-dependent nephews and nieces
  {
    label: 'Man -> sister’s son (bhanja)',
    speaker: 'm',
    chain: ['didi', 'chhora'],
    expectedDevanagari: 'भान्जा',
    expectedRoman: 'bhanja',
    expectedCallbackDevanagari: 'मामा'
  },
  {
    label: 'Man -> sister’s daughter (bhanji)',
    speaker: 'm',
    chain: ['bahini', 'chhori'],
    expectedDevanagari: 'भान्जी',
    expectedRoman: 'bhanji',
    expectedCallbackDevanagari: 'मामा'
  },
  {
    label: 'Man -> elder brother’s son (bhatija)',
    speaker: 'm',
    chain: ['dai', 'chhora'],
    expectedDevanagari: 'भतिजा',
    expectedRoman: 'bhatija',
    expectedCallbackDevanagari: 'काका'
  },
  {
    label: 'Man -> younger brother’s daughter (bhatiji)',
    speaker: 'm',
    chain: ['bhai', 'chhori'],
    expectedDevanagari: 'भतिजी',
    expectedRoman: 'bhatiji',
    expectedCallbackDevanagari: 'ठूलोबुबा'
  },
  {
    label: 'Woman -> elder sister’s son (chhora, flagged)',
    speaker: 'f',
    chain: ['didi', 'chhora'],
    expectedDevanagari: 'छोरा',
    expectedRoman: 'chhora',
    expectedCallbackDevanagari: 'सानीआमा',
    expectedDisputed: true
  },
  {
    label: 'Woman -> younger sister’s daughter (chhori, flagged)',
    speaker: 'f',
    chain: ['bahini', 'chhori'],
    expectedDevanagari: 'छोरी',
    expectedRoman: 'chhori',
    expectedCallbackDevanagari: 'ठूलीआमा',
    expectedDisputed: true
  },
  {
    label: 'Woman -> brother’s son (bhada)',
    speaker: 'f',
    chain: ['dai', 'chhora'],
    expectedDevanagari: 'भदा',
    expectedRoman: 'bhada',
    expectedCallbackDevanagari: 'फुपू',
    expectedDisputed: false
  },
  {
    label: 'Woman -> brother’s daughter (bhadai)',
    speaker: 'f',
    chain: ['bhai', 'chhori'],
    expectedDevanagari: 'भदै',
    expectedRoman: 'bhadai',
    expectedCallbackDevanagari: 'फुपू',
    expectedDisputed: false
  },

  // Trap 2: Mother's sisters & husbands, Father's brothers & wives
  {
    label: 'Mother’s elder sister',
    speaker: 'm',
    chain: ['ama', 'didi'],
    expectedDevanagari: 'ठूलीआमा',
    expectedRoman: 'thuliama',
    expectedCallbackDevanagari: 'छोरा',
    expectedDisputed: false
  },
  {
    label: 'Mother’s younger sister',
    speaker: 'f',
    chain: ['ama', 'bahini'],
    expectedDevanagari: 'सानीआमा',
    expectedRoman: 'saniama',
    expectedCallbackDevanagari: 'छोरी'
  },
  {
    label: 'Mother’s younger sister’s husband',
    speaker: 'm',
    chain: ['ama', 'bahini', 'shriman'],
    expectedDevanagari: 'सानोबुबा',
    expectedRoman: 'sanobuba',
    expectedCallbackDevanagari: 'छोरा',
    expectedDisputed: false
  },
  {
    label: 'Father’s elder brother',
    speaker: 'm',
    chain: ['buba', 'dai'],
    expectedDevanagari: 'ठूलोबुबा',
    expectedRoman: 'thulobuba',
    expectedCallbackDevanagari: 'भतिजा'
  },
  {
    label: 'Father’s elder brother’s wife',
    speaker: 'f',
    chain: ['buba', 'dai', 'shrimati'],
    expectedDevanagari: 'ठूलीआमा',
    expectedRoman: 'thuliama',
    expectedCallbackDevanagari: 'भतिजी'
  },
  {
    label: 'Father’s younger brother (kaka)',
    speaker: 'm',
    chain: ['buba', 'bhai'],
    expectedDevanagari: 'काका',
    expectedRoman: 'kaka',
    expectedCallbackDevanagari: 'भतिजा'
  },
  {
    label: 'Father’s younger brother’s wife (kaki)',
    speaker: 'm',
    chain: ['buba', 'bhai', 'shrimati'],
    expectedDevanagari: 'काकी',
    expectedRoman: 'kaki',
    expectedCallbackDevanagari: 'भतिजा'
  },
  {
    label: 'Father’s sister (phupu)',
    speaker: 'm',
    chain: ['buba', 'didi'],
    expectedDevanagari: 'फुपू',
    expectedRoman: 'phupu',
    expectedCallbackDevanagari: 'भदा'
  },
  {
    label: 'Father’s sister’s husband (phupaju)',
    speaker: 'f',
    chain: ['buba', 'bahini', 'shriman'],
    expectedDevanagari: 'फुपाजु',
    expectedRoman: 'phupaju',
    expectedCallbackDevanagari: 'भदै'
  },
  {
    label: 'Mother’s brother (mama)',
    speaker: 'f',
    chain: ['ama', 'dai'],
    expectedDevanagari: 'मामा',
    expectedRoman: 'mama',
    expectedCallbackDevanagari: 'भान्जी'
  },
  {
    label: 'Mother’s brother’s wife (maiju)',
    speaker: 'f',
    chain: ['ama', 'bhai', 'shrimati'],
    expectedDevanagari: 'माइजू',
    expectedRoman: 'maiju',
    expectedCallbackDevanagari: 'भान्जी'
  },

  // Trap 3: Disputed in-laws
  {
    label: 'Wife’s elder sister',
    speaker: 'm',
    chain: ['shrimati', 'didi'],
    expectedDevanagari: 'जेठीसासू',
    expectedRoman: 'jethisasu',
    expectedCallbackDevanagari: 'बहिनीज्वाइँ',
    expectedDisputed: false
  },
  {
    label: 'Wife’s younger sister (sali)',
    speaker: 'm',
    chain: ['shrimati', 'bahini'],
    expectedDevanagari: 'साली',
    expectedRoman: 'sali',
    expectedCallbackDevanagari: 'भिनाजु'
  },
  {
    label: 'Wife’s elder brother (jethan)',
    speaker: 'm',
    chain: ['shrimati', 'dai'],
    expectedDevanagari: 'जेठान',
    expectedRoman: 'jethan',
    expectedCallbackDevanagari: 'बहिनीज्वाइँ'
  },
  {
    label: 'Wife’s younger brother (sala)',
    speaker: 'm',
    chain: ['shrimati', 'bhai'],
    expectedDevanagari: 'साला',
    expectedRoman: 'sala',
    expectedCallbackDevanagari: 'भिनाजु'
  },
  {
    label: 'Wife’s elder sister’s husband (sadhu-dai)',
    speaker: 'm',
    chain: ['shrimati', 'didi', 'shriman'],
    expectedDevanagari: 'साढुदाइ',
    expectedRoman: 'sadhu-dai',
    expectedCallbackDevanagari: 'साढुभाइ',
    expectedDisputed: false
  },
  {
    label: 'Husband’s elder brother (jethaju)',
    speaker: 'f',
    chain: ['shriman', 'dai'],
    expectedDevanagari: 'जेठाजु',
    expectedRoman: 'jethaju',
    expectedCallbackDevanagari: 'भाइबुहारी'
  },
  {
    label: 'Husband’s younger brother (dewar)',
    speaker: 'f',
    chain: ['shriman', 'bhai'],
    expectedDevanagari: 'देवर',
    expectedRoman: 'dewar',
    expectedCallbackDevanagari: 'भाउजू'
  },
  {
    label: 'Husband’s elder sister (amaju)',
    speaker: 'f',
    chain: ['shriman', 'didi'],
    expectedDevanagari: 'आमाजू',
    expectedRoman: 'amaju',
    expectedCallbackDevanagari: 'भाइबुहारी'
  },
  {
    label: 'Husband’s younger sister (nanda)',
    speaker: 'f',
    chain: ['shriman', 'bahini'],
    expectedDevanagari: 'नन्द',
    expectedRoman: 'nanda',
    expectedCallbackDevanagari: 'भाउजू'
  },
  {
    label: 'Husband’s elder sister’s husband (amaju-dai, flagged)',
    speaker: 'f',
    chain: ['shriman', 'didi', 'shriman'],
    expectedDevanagari: 'आमाजूदाइ',
    expectedRoman: 'amaju-dai',
    expectedCallbackDevanagari: 'साली बहिनी',
    expectedDisputed: true
  },
  {
    label: 'Husband’s younger sister’s husband (nandebhai, single-source/2-source check)',
    speaker: 'f',
    chain: ['shriman', 'bahini', 'shriman'],
    expectedDevanagari: 'नन्देभाइ',
    expectedRoman: 'nandebhai',
    expectedCallbackDevanagari: 'जेठान दिदी'
  },
  {
    label: 'Husband’s elder brother’s wife (jethani)',
    speaker: 'f',
    chain: ['shriman', 'dai', 'shrimati'],
    expectedDevanagari: 'जेठानी',
    expectedRoman: 'jethani',
    expectedCallbackDevanagari: 'देउरानी'
  },

  // Trap 4: Address vs Description for cousins
  {
    label: 'Older maternal uncle’s son (called dai, described as mamako chhora)',
    speaker: 'm',
    chain: ['ama', 'bhai', 'chhora'],
    answers: { 2: 'older' },
    expectedDevanagari: 'दाइ',
    expectedRoman: 'dai',
    expectedCallbackDevanagari: 'भाइ',
    expectedDescription: 'मामाको छोरा'
  },
  {
    label: 'Younger paternal younger uncle’s daughter (called bahini, described as kakaki chhori)',
    speaker: 'f',
    chain: ['buba', 'bhai', 'chhori'],
    answers: { 2: 'younger' },
    expectedDevanagari: 'बहिनी',
    expectedRoman: 'bahini',
    expectedCallbackDevanagari: 'दिदी',
    expectedDescription: 'काकाकी छोरी'
  },

  // Trap 5: Loops, age-neutral hops, and canonical reductions
  {
    label: 'Mother’s husband reduces to father (buba)',
    speaker: 'm',
    chain: ['ama', 'shriman'],
    expectedDevanagari: 'बुबा',
    expectedRoman: 'buba',
    expectedCallbackDevanagari: 'छोरा'
  },
  {
    label: 'Father’s wife reduces to mother (ama)',
    speaker: 'f',
    chain: ['buba', 'shrimati'],
    expectedDevanagari: 'आमा',
    expectedRoman: 'ama',
    expectedCallbackDevanagari: 'छोरी'
  },
  {
    label: 'Mother’s husband’s younger brother reduces to kaka',
    speaker: 'm',
    chain: ['ama', 'shriman', 'bhai'],
    expectedDevanagari: 'काका',
    expectedRoman: 'kaka',
    expectedCallbackDevanagari: 'भतिजा'
  },
  {
    label: 'Age-neutral ama -> buba -> chhora -> dai is always mama',
    speaker: 'm',
    chain: ['ama', 'buba', 'chhora', 'dai'],
    expectedDevanagari: 'मामा',
    expectedRoman: 'mama',
    expectedCallbackDevanagari: 'भान्जा'
  },
  {
    label: 'Age-neutral ama -> didi -> bhai is always mama',
    speaker: 'm',
    chain: ['ama', 'didi', 'bhai'],
    expectedDevanagari: 'मामा',
    expectedRoman: 'mama',
    expectedCallbackDevanagari: 'भान्जा'
  },
  {
    label: 'Age-neutral buba -> didi -> bahini is always phupu',
    speaker: 'f',
    chain: ['buba', 'didi', 'bahini'],
    expectedDevanagari: 'फुपू',
    expectedRoman: 'phupu',
    expectedCallbackDevanagari: 'भदै'
  },
  {
    label: 'Child’s spouse’s parents (samdhi / samdhini)',
    speaker: 'f',
    chain: ['chhora', 'shrimati', 'buba'],
    expectedDevanagari: 'सम्धी',
    expectedRoman: 'samdhi',
    expectedCallbackDevanagari: 'सम्धिनी'
  },
  {
    label: 'Great-grandfather <-> great-grandson (panati, disputed)',
    speaker: 'm',
    chain: ['buba', 'buba', 'buba'],
    expectedDevanagari: 'जिजुबुबा',
    expectedRoman: 'jijububa',
    expectedCallbackDevanagari: 'पनाति'
  },
  {
    label: 'Great-great-grandfather <-> janati',
    speaker: 'm',
    chain: ['buba', 'buba', 'buba', 'buba'],
    expectedDevanagari: 'बराजु',
    expectedRoman: 'baraju',
    expectedCallbackDevanagari: 'जनाति'
  },
  {
    label: 'Great-great-grandmother <-> janatini',
    speaker: 'f',
    chain: ['ama', 'buba', 'ama', 'ama'],
    expectedDevanagari: 'बराज्यै',
    expectedRoman: 'barajyai',
    expectedCallbackDevanagari: 'जनातिनी'
  },
  {
    label: 'Five generations up <-> khanati',
    speaker: 'm',
    chain: ['ama', 'ama', 'ama', 'ama', 'buba'],
    expectedDevanagari: 'पुर्खा',
    expectedRoman: 'purkha',
    expectedCallbackDevanagari: 'खनाति'
  },
  {
    label: 'Great-great-granddaughter <-> baraju',
    speaker: 'm',
    chain: ['chhora', 'chhori', 'chhora', 'chhori'],
    expectedDevanagari: 'जनातिनी',
    expectedRoman: 'janatini',
    expectedCallbackDevanagari: 'बराजु'
  },
  {
    label: 'Five generations down <-> purkha',
    speaker: 'f',
    chain: ['chhora', 'chhora', 'chhora', 'chhora', 'chhora'],
    expectedDevanagari: 'खनाति',
    expectedRoman: 'khanati',
    expectedCallbackDevanagari: 'पुर्खा'
  },
  {
    label: 'Grandson’s wife (natibuhari) <-> spouse’s grandfather',
    speaker: 'm',
    chain: ['chhora', 'chhora', 'shrimati'],
    expectedDevanagari: 'नातिबुहारी',
    expectedRoman: 'natibuhari',
    expectedCallbackDevanagari: 'बुढाससुरा'
  },
  {
    label: 'Granddaughter’s husband (natijwain) <-> spouse’s grandmother',
    speaker: 'f',
    chain: ['chhori', 'chhori', 'shriman'],
    expectedDevanagari: 'नातिज्वाइँ',
    expectedRoman: 'natijwain',
    expectedCallbackDevanagari: 'बुढीसासू'
  },
  {
    label: 'Brother’s wife’s brother (solti, single source)',
    speaker: 'f',
    chain: ['dai', 'shrimati', 'bhai'],
    expectedDevanagari: 'सोल्टी',
    expectedRoman: 'solti',
    expectedCallbackDevanagari: 'सोल्टिनी'
  }
];

describe('Nepali kinship known answers and review regression tests', () => {
  it.each(KNOWN_ANSWERS)('$label', (tc) => {
    const res = resolveRelation(tc.chain, tc.speaker, tc.answers);
    expect(res.kind).toBe('resolved');
    if (res.kind !== 'resolved') return;

    expect(res.term.devanagari).toBe(tc.expectedDevanagari);
    expect(res.term.roman).toBe(tc.expectedRoman);
    expect(res.term.approved).toBeUndefined();

    if (tc.expectedDisputed !== undefined) {
      expect(res.term.reviewStatus === 'disputed').toBe(tc.expectedDisputed);
    }
    if (tc.expectedDescription !== undefined) {
      expect(res.term.description?.devanagari).toBe(tc.expectedDescription);
    }

    expect(res.callback.kind).toBe('resolved');
    if (res.callback.kind === 'resolved') {
      expect(res.callback.term.devanagari).toBe(tc.expectedCallbackDevanagari);
    }
  });

  it('never invents age on ama -> buba -> chhora -> bahini or buba -> buba -> chhori -> bhai', () => {
    const r1 = resolveRelation(['ama', 'buba', 'chhora', 'bahini'], 'm');
    expect(r1.kind).toBe('question');
    if (r1.kind === 'question' && r1.question.kind === 'person') {
      const rSame = resolveRelation(['ama', 'buba', 'chhora', 'bahini'], 'm', {
        [r1.question.position]: 'same'
      });
      expect(rSame.kind).toBe('resolved');
      if (rSame.kind === 'resolved') expect(rSame.term.devanagari).toBe('आमा');
    }

    const r2 = resolveRelation(['buba', 'buba', 'chhori', 'bhai'], 'f');
    expect(r2.kind).toBe('question');
    if (r2.kind === 'question' && r2.question.kind === 'person') {
      const rOlder = resolveRelation(['buba', 'buba', 'chhori', 'bhai'], 'f', {
        [r2.question.position]: 'older'
      });
      expect(rOlder.kind).toBe('resolved');
      if (rOlder.kind === 'resolved') expect(rOlder.term.devanagari).toBe('ठूलोबुबा');
    }
  });

  it('treats parent’s cousin as uncle/aunt, not speaker’s cousin (buba.buba.didi.chhora)', () => {
    const q = resolveRelation(['buba', 'buba', 'didi', 'chhora'], 'm');
    expect(q.kind).toBe('question');
    if (q.kind !== 'question' || q.question.kind !== 'person') return;
    const older = resolveRelation(['buba', 'buba', 'didi', 'chhora'], 'm', {
      [q.question.position]: 'older'
    });
    const younger = resolveRelation(['buba', 'buba', 'didi', 'chhora'], 'm', {
      [q.question.position]: 'younger'
    });
    expect(older.kind === 'resolved' && older.term.devanagari).toBe('ठूलोबुबा');
    expect(younger.kind === 'resolved' && younger.term.devanagari).toBe('काका');
  });

  it('uses distinct position-keyed answers in dai -> bhai -> didi -> bhai', () => {
    const firstQ = resolveRelation(['dai', 'bhai', 'didi', 'bhai'], 'm');
    expect(firstQ.kind).toBe('question');
    if (firstQ.kind !== 'question' || firstQ.question.kind !== 'person') return;

    const secondQ = resolveRelation(['dai', 'bhai', 'didi', 'bhai'], 'm', {
      [firstQ.question.position]: 'same'
    });
    expect(secondQ.kind).toBe('question');
    if (secondQ.kind !== 'question' || secondQ.question.kind !== 'person') return;
    expect(secondQ.question.position).not.toBe(firstQ.question.position);

    const finalRes = resolveRelation(['dai', 'bhai', 'didi', 'bhai'], 'm', {
      [firstQ.question.position]: 'same',
      [secondQ.question.position]: 'younger'
    });
    expect(finalRes.kind).toBe('resolved');
    if (finalRes.kind === 'resolved') {
      expect(finalRes.term.devanagari).toBe('भाइ');
    }
  });

  it('asks age for shriman -> buba -> chhori and shrimati -> ama -> chhora', () => {
    const r1 = resolveRelation(['shriman', 'buba', 'chhori'], 'f');
    expect(r1.kind).toBe('question');
    if (r1.kind === 'question' && r1.question.kind === 'person') {
      const older = resolveRelation(['shriman', 'buba', 'chhori'], 'f', {
        [r1.question.position]: 'older'
      });
      expect(older.kind).toBe('resolved');
      if (older.kind === 'resolved') expect(older.term.devanagari).toBe('आमाजू');
    }

    const r2 = resolveRelation(['shrimati', 'ama', 'chhora'], 'm');
    expect(r2.kind).toBe('question');
    if (r2.kind === 'question' && r2.question.kind === 'person') {
      const younger = resolveRelation(['shrimati', 'ama', 'chhora'], 'm', {
        [r2.question.position]: 'younger'
      });
      expect(younger.kind).toBe('resolved');
      if (younger.kind === 'resolved') expect(younger.term.devanagari).toBe('साला');
    }
  });

  it('uses woman-specific reason for husband’s brother’s grandson (never thulohajurbuba)', () => {
    const res = resolveRelation(['shriman', 'bhai', 'chhora', 'chhora'], 'f');
    expect(res.kind).toBe('resolved');
    if (res.kind !== 'resolved') return;
    expect(res.term.id).toBe('husband_brother_grandson');
    expect(res.term.reason).toContain('jethihajurama');
    expect(res.term.reason).not.toContain('thulohajurbuba');
    expect(res.callback.kind).toBe('resolved');
    if (res.callback.kind === 'resolved') {
      expect(res.callback.term.devanagari).toBe('जेठीहजुरआमा');
    }
  });

  it('rejects Object.prototype names in isStepId and invalid chains in isValidChain', () => {
    expect(isStepId('constructor')).toBe(false);
    expect(isStepId('toString')).toBe(false);
    expect(isStepId('__proto__')).toBe(false);
    expect(isStepId('ama')).toBe(true);

    expect(isValidChain(['shriman', 'dai'], 'm')).toBe(false);
    expect(isValidChain(['shriman', 'dai'], 'f')).toBe(true);
    expect(isValidChain(['ama', 'shrimati'], 'm')).toBe(false);
    expect(isValidChain(['ama', 'shriman'], 'm')).toBe(true);
  });

  it('handles buba -> chhora loop and preserves answer when chaining shrimati', () => {
    const forMan = resolveRelation(['buba', 'chhora'], 'm');
    expect(forMan.kind).toBe('question');
    if (forMan.kind !== 'question' || forMan.question.kind !== 'person') return;

    const manOlder = resolveRelation(['buba', 'chhora'], 'm', {
      [forMan.question.position]: 'older'
    });
    expect(manOlder.kind).toBe('resolved');
    if (manOlder.kind === 'resolved') {
      expect(manOlder.term.devanagari).toBe('दाइ');
    }

    const chained = resolveRelation(['buba', 'chhora', 'shrimati'], 'm', {
      [forMan.question.position]: 'older'
    });
    expect(chained.kind).toBe('resolved');
    if (chained.kind === 'resolved') {
      expect(chained.term.devanagari).toBe('भाउजू');
    }
  });

  it('gives the word you say to their face when it is not the formal word', () => {
    const say = Object.fromEntries(
      TERMS.filter((t) => t.address).map((t) => [
        t.id,
        [...t.address!.map((a) => a.devanagari), ...(t.byName ? ['name'] : [])].join(' / ')
      ])
    );
    expect(say).toEqual({
      shriman: 'हजुर / बुढा',
      shrimati: 'बुढी / name',
      chhora: 'छोरा / बाबु / name',
      chhori: 'छोरी / नानी / name',
      bhaibuhari: 'बुहारी / नानी / name',
      bahinijwain: 'ज्वाइँ',
      bhatija: 'छोरा / name',
      bhatiji: 'छोरी / name',
      solti: 'दाइ / भाइ',
      soltini: 'दिदी / बहिनी',
      buhari: 'नानी / छोरी / name',
      samdhi: 'सम्धीज्यू',
      samdhini: 'सम्धिनीज्यू',
      natibuhari: 'बुहारी / नानी / name',
      natijwain: 'ज्वाइँ',
      sasura: 'बुबा',
      sasu: 'आमा',
      spouse_hajurbuba: 'हजुरबुबा / बाजे',
      spouse_hajurama: 'हजुरआमा / बज्यै',
      jethan: 'दाइ',
      jethan_didi: 'दिदी',
      sala: 'भाइ / name',
      sala_wife: 'बहिनी / name',
      jethisasu: 'दिदी',
      sadhu_dai: 'दाइ',
      sali: 'बहिनी / name',
      sadhu_bhai: 'भाइ',
      jethaju: 'दाइ',
      jethani: 'दिदी',
      dewar: 'बाबु / भाइ / name',
      deurani: 'बहिनी / name',
      amaju: 'दिदी',
      amaju_husband: 'दाइ / बुबा',
      nanda: 'बहिनी / name',
      nandebhai: 'भाइ',
      spouse_brother_son_f: 'छोरा / name',
      spouse_brother_daughter_f: 'छोरी / name',
      bhatija_wife: 'बुहारी',
      bhatiji_husband: 'ज्वाइँ',
      bhanja_wife: 'बुहारी',
      bhanji_husband: 'ज्वाइँ',
      bhada_wife: 'बुहारी',
      bhadai_husband: 'ज्वाइँ',
      wife_brother_son_wife: 'बुहारी',
      wife_brother_daughter_husband: 'ज्वाइँ',
      husband_brother_son_wife: 'बुहारी',
      husband_brother_daughter_husband: 'ज्वाइँ',
      husband_sister_son_wife: 'बुहारी',
      husband_sister_daughter_husband: 'ज्वाइँ',
      santan: 'बाबु / नानी / name'
    });
  });

  // Rana 2005 tables 7, 26 and 29, Sinha 2012 table 19, van Driem 2019 and the Nepal Academy dictionary.
  it.each([
    ['shriman.buba.dai', 'f', 'ठूलोबुबाससुरा', 'भतिजाबुहारी'],
    ['shriman.buba.dai.shrimati', 'f', 'ठूलीआमासासू', 'भतिजाबुहारी'],
    ['shrimati.buba.bhai', 'm', 'काकाससुरा', 'भतिजीज्वाइँ'],
    ['shrimati.buba.bhai.shrimati', 'm', 'काकीसासू', 'भतिजीज्वाइँ'],
    ['shriman.buba.didi', 'f', 'फुपूसासू', 'भदाबुहारी'],
    ['shrimati.buba.bahini', 'm', 'फुपूसासू', 'भदेनीज्वाइँ'],
    ['shriman.buba.didi.shriman', 'f', 'फुपाजुससुरा', 'भदाबुहारी'],
    ['shriman.ama.dai', 'f', 'मामाससुरा', 'भान्जीबुहारी'],
    ['shrimati.ama.bhai', 'm', 'मामाससुरा', 'भान्जीज्वाइँ'],
    ['shriman.ama.dai.shrimati', 'f', 'माइजूसासू', 'भान्जीबुहारी'],
    ['shrimati.ama.didi', 'm', 'ठूलीआमासासू', 'ज्वाइँ'],
    ['shriman.ama.bahini', 'f', 'सानीआमासासू', 'बुहारी'],
    ['shriman.ama.bahini.shriman', 'f', 'सानोबुबाससुरा', 'बुहारी'],
    ['didi.chhora.shrimati', 'm', 'भान्जीबुहारी', 'मामाससुरा'],
    ['bahini.chhori.shriman', 'm', 'भान्जीज्वाइँ', 'मामाससुरा'],
    ['dai.chhora.shrimati', 'm', 'भतिजाबुहारी', 'काकाससुरा'],
    ['bhai.chhori.shriman', 'm', 'भतिजीज्वाइँ', 'ठूलोबुबाससुरा'],
    ['dai.chhora.shrimati', 'f', 'भदाबुहारी', 'फुपूसासू'],
    ['didi.chhora.shrimati', 'f', 'बुहारी', 'सानीआमासासू'],
    ['shriman.didi.chhori.shriman', 'f', 'भान्जीज्वाइँ', 'माइजूसासू']
  ] as const)('%s for %s is %s, who calls back %s', (path, speaker, word, back) => {
    const result = resolveRelation(path.split('.') as StepId[], speaker);
    if (result.kind !== 'resolved' || result.callback.kind !== 'resolved') throw new Error(result.kind);
    expect([result.term.devanagari, result.callback.term.devanagari]).toEqual([word, back]);
  });

  it('only offers a name next to a spoken word', () => {
    for (const term of TERMS) if (term.byName) expect(term.address, term.id).toBeTruthy();
  });

  it('never marks any term approved, never cites myrooots, and only omits sources on inferred terms', () => {
    const allTerms = [...TERMS, ...COUSINS.flatMap((c) => [c.older, c.younger])];
    for (const term of allTerms) {
      expect(term.approved).toBeUndefined();
      expect((term.sources as string[]).includes('myrooots')).toBe(false);
      if (term.sources.length === 0) {
        expect(term.reviewStatus).toBe('inferred');
        expect(term.reviewNote).toBeTruthy();
      }
    }
  });

  it('does not flag a phupu’s children: every source accepts the sibling word', () => {
    const result = resolveRelation(['ama', 'bhai', 'chhori'], 'f', { 2: 'older' });
    if (result.kind !== 'resolved' || result.callback.kind !== 'resolved') throw new Error();
    const { term } = result.callback;
    expect(term.devanagari).toBe('बहिनी');
    expect(term.reviewStatus).toBeUndefined();
    expect(term.variants?.map((v) => v.roman)).toEqual(['bhanji bahini', 'bahun bahini']);
  });

  it('adapts step 0 spouse when switching speaker', () => {
    expect(adaptChain(['shriman', 'dai'], 'm')).toEqual(['shrimati', 'dai']);
    expect(adaptChain(['shrimati', 'bahini'], 'f')).toEqual(['shriman', 'bahini']);
    expect(adaptChain(['ama', 'didi', 'shriman'], 'f')).toEqual(['ama', 'didi', 'shriman']);
  });
});

describe('Call-back symmetry and exhaustive 1-4 step UI verification', () => {
  const stepIds = Object.keys(STEPS) as StepId[];

  function enumerateUiChains(speaker: Gender | null, maxDepth: number): StepId[][] {
    const all: StepId[][] = [];
    function dfs(current: StepId[]) {
      if (current.length > 0) all.push(current);
      if (current.length >= maxDepth) return;
      for (const next of stepIds) {
        if (canAddStep(current, next, speaker)) dfs([...current, next]);
      }
    }
    dfs([]);
    return all;
  }

  function assertCleanText(text: string) {
    expect(text.trim().length).toBeGreaterThan(0);
    expect(text).not.toMatch(/thulobuba_paternal|spouse_brother_|selfOrSibling|parentBranch/);
  }

  function resolveFully(
    chain: StepId[],
    speaker: Gender,
    answers: Answers = {},
    depth = 0
  ) {
    expect(depth).toBeLessThan(6);
    const res = resolveRelation(chain, speaker, answers);
    expect(['resolved', 'question', 'self']).toContain(res.kind);

    if (res.kind === 'self') return;

    if (res.kind === 'question') {
      assertCleanText(res.question.prompt);
      if (res.question.kind === 'person') {
        expect(res.question.options.length).toBeGreaterThanOrEqual(2);
        for (const opt of res.question.options) {
          assertCleanText(opt.label);
          resolveFully(chain, speaker, { ...answers, [res.question.position]: opt.value }, depth + 1);
        }
      }
      return;
    }

    if (res.kind === 'resolved') {
      assertCleanText(res.term.devanagari);
      assertCleanText(res.term.roman);
      assertCleanText(res.term.reason);
      verifyCallBackSymmetry(res, speaker, answers);
    }
  }

  it.each<Gender>(['m', 'f'])(
    'verifies every UI chain up to 4 steps (including multi-question paths) for speaker=%s',
    (speaker) => {
      const chains = enumerateUiChains(speaker, 4);
      expect(chains.length).toBeGreaterThan(1000);
      for (const chain of chains) {
        resolveFully(chain, speaker);
      }
    }
  );

  it('verifies every UI chain up to 4 steps when speaker is not chosen yet', () => {
    const chains = enumerateUiChains(null, 4);
    expect(chains.length).toBeGreaterThan(500);
    for (const chain of chains) {
      const res = resolveRelation(chain, null);
      expect(['resolved', 'question', 'self']).toContain(res.kind);
      if (res.kind === 'resolved') {
        assertCleanText(res.term.devanagari);
        assertCleanText(res.term.roman);
        expect(res.callback.kind).toBe('needs-speaker');
      }
    }
  });
});

function verifyCallBackSymmetry(
  res: Extract<ReturnType<typeof resolveRelation>, { kind: 'resolved' }>,
  speaker: Gender,
  answers: Answers
) {
  expect(
    res.callback.kind,
    `No callback for chain=${res.chain.join('.')} speaker=${speaker} term=${res.term.id}`
  ).toBe('resolved');
  if (res.callback.kind !== 'resolved') return;

  // Verify the inverse chain resolves to the exact same call-back word from the other person's side.
  const inverseChain = invertChain(res.chain, speaker);
  const inverseSpeaker = genderAt(res.chain, speaker);
  const inverseAnswers: Record<number, 'older' | 'younger'> = {};
  const lastAnswer = answers[res.chain.length - 1];
  if (res.chain.length === 3 && (lastAnswer === 'older' || lastAnswer === 'younger')) {
    inverseAnswers[2] = lastAnswer === 'older' ? 'younger' : 'older';
  }
  const reComputed = resolveRelation(inverseChain, inverseSpeaker, inverseAnswers);
  if (reComputed.kind === 'resolved') {
    expect(reComputed.term.devanagari).toBe(res.callback.term.devanagari);
  }
}
