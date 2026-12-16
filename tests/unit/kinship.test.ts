import { describe, expect, it } from 'vitest';
import {
  adaptChainForSpeaker,
  getAllReviewableTerms,
  getAvailableNextSteps,
  invertChain,
  resolveRelation,
  TERMS,
  type DisambiguationAnswers,
  type SpeakerGender,
  type StepId
} from '../../src/kinship';

interface KnownAnswerCase {
  label: string;
  speaker: SpeakerGender;
  chain: StepId[];
  answers?: DisambiguationAnswers;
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
    expectedCallbackDevanagari: 'छोरा'
  },
  {
    label: 'Mother’s elder sister’s husband (woman)',
    speaker: 'f',
    chain: ['ama', 'didi', 'shriman'],
    expectedDevanagari: 'ठूलोबुबा',
    expectedRoman: 'thulobuba',
    expectedCallbackDevanagari: 'छोरी'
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
    label: 'Woman -> elder sister’s son (chhora)',
    speaker: 'f',
    chain: ['didi', 'chhora'],
    expectedDevanagari: 'छोरा',
    expectedRoman: 'chhora',
    expectedCallbackDevanagari: 'सानीआमा'
  },
  {
    label: 'Woman -> younger sister’s daughter (chhori)',
    speaker: 'f',
    chain: ['bahini', 'chhori'],
    expectedDevanagari: 'छोरी',
    expectedRoman: 'chhori',
    expectedCallbackDevanagari: 'ठूलीआमा'
  },
  {
    label: 'Woman -> brother’s son (bhada, disputed with bhadaha)',
    speaker: 'f',
    chain: ['dai', 'chhora'],
    expectedDevanagari: 'भदा',
    expectedRoman: 'bhada',
    expectedCallbackDevanagari: 'फुपू',
    expectedDisputed: true
  },
  {
    label: 'Woman -> brother’s daughter (bhadai, disputed with bhadaini)',
    speaker: 'f',
    chain: ['bhai', 'chhori'],
    expectedDevanagari: 'भदै',
    expectedRoman: 'bhadai',
    expectedCallbackDevanagari: 'फुपू',
    expectedDisputed: true
  },

  // Trap 2: Mother's sisters & husbands, Father's brothers & wives
  {
    label: 'Mother’s elder sister',
    speaker: 'm',
    chain: ['ama', 'didi'],
    expectedDevanagari: 'ठूलीआमा',
    expectedRoman: 'thuliama',
    expectedCallbackDevanagari: 'छोरा'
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
    label: 'Mother’s younger sister’s husband (disputed: sanobuba vs sanaba vs buwa)',
    speaker: 'm',
    chain: ['ama', 'bahini', 'shriman'],
    expectedDevanagari: 'सानोबुबा',
    expectedRoman: 'sanobuba',
    expectedCallbackDevanagari: 'छोरा',
    expectedDisputed: true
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
    label: 'Wife’s elder sister (disputed: jethisasu vs didi vs thuli sali)',
    speaker: 'm',
    chain: ['shrimati', 'didi'],
    expectedDevanagari: 'जेठीसासू',
    expectedRoman: 'jethisasu',
    expectedCallbackDevanagari: 'ज्वाइँ',
    expectedDisputed: true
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
    expectedCallbackDevanagari: 'ज्वाइँ'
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
    label: 'Wife’s elder sister’s husband (sadhu-dai, disputed with dai)',
    speaker: 'm',
    chain: ['shrimati', 'didi', 'shriman'],
    expectedDevanagari: 'साढुदाइ',
    expectedRoman: 'sadhu-dai',
    expectedCallbackDevanagari: 'साढुभाइ',
    expectedDisputed: true
  },
  {
    label: 'Husband’s elder brother (jethaju)',
    speaker: 'f',
    chain: ['shriman', 'dai'],
    expectedDevanagari: 'जेठाजु',
    expectedRoman: 'jethaju',
    expectedCallbackDevanagari: 'बुहारी'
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
    expectedCallbackDevanagari: 'बुहारी'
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
    label: 'Husband’s elder sister’s husband (buba/buwa, flagged)',
    speaker: 'f',
    chain: ['shriman', 'didi', 'shriman'],
    expectedDevanagari: 'बुबा',
    expectedRoman: 'buba',
    expectedCallbackDevanagari: 'बहिनी',
    expectedDisputed: true
  },
  {
    label: 'Husband’s younger sister’s husband (nandebhai, flagged)',
    speaker: 'f',
    chain: ['shriman', 'bahini', 'shriman'],
    expectedDevanagari: 'नन्देभाइ',
    expectedRoman: 'nandebhai',
    expectedCallbackDevanagari: 'जेठान दिदी',
    expectedDisputed: true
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
    answers: { relativeAge: 'older' },
    expectedDevanagari: 'दाइ',
    expectedRoman: 'dai',
    expectedCallbackDevanagari: 'भाइ',
    expectedDescription: 'मामाको छोरा'
  },
  {
    label: 'Younger paternal younger uncle’s daughter (called bahini, described as kakaki chhori)',
    speaker: 'f',
    chain: ['buba', 'bhai', 'chhori'],
    answers: { relativeAge: 'younger' },
    expectedDevanagari: 'बहिनी',
    expectedRoman: 'bahini',
    expectedCallbackDevanagari: 'दिदी',
    expectedDescription: 'काकाकी छोरी'
  },

  // Trap 5: Loops and canonical reductions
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
    label: 'Grandson’s wife (natibuhari) <-> spouse’s grandfather',
    speaker: 'm',
    chain: ['chhora', 'chhora', 'shrimati'],
    expectedDevanagari: 'नातिबुहारी',
    expectedRoman: 'natibuhari',
    expectedCallbackDevanagari: 'हजुरबुबा'
  },
  {
    label: 'Granddaughter’s husband (natijwain) <-> spouse’s grandmother',
    speaker: 'f',
    chain: ['chhori', 'chhori', 'shriman'],
    expectedDevanagari: 'नातिज्वाइँ',
    expectedRoman: 'natijwain',
    expectedCallbackDevanagari: 'हजुरआमा'
  },
  {
    label: 'Brother’s wife’s brother (solti, flagged single source)',
    speaker: 'f',
    chain: ['dai', 'shrimati', 'bhai'],
    expectedDevanagari: 'सोल्टी',
    expectedRoman: 'solti',
    expectedCallbackDevanagari: 'सोल्टिनी',
    expectedDisputed: true
  }
];

describe('Nepali kinship known answers and traps', () => {
  it.each(KNOWN_ANSWERS)('$label', (tc) => {
    const res = resolveRelation(tc.chain, tc.speaker, tc.answers);
    expect(res.kind).toBe('resolved');
    if (res.kind !== 'resolved') return;

    expect(res.term.devanagari).toBe(tc.expectedDevanagari);
    expect(res.term.roman).toBe(tc.expectedRoman);
    expect(res.term.approved).toBe(false);

    if (tc.expectedDisputed !== undefined) {
      expect(res.term.disputed).toBe(tc.expectedDisputed);
    }
    if (tc.expectedDescription !== undefined) {
      expect(res.term.descriptionDevanagari).toBe(tc.expectedDescription);
    }

    expect(res.callback.kind).toBe('resolved');
    if (res.callback.kind === 'resolved') {
      expect(res.callback.term.devanagari).toBe(tc.expectedCallbackDevanagari);
    }
  });

  it('handles buba -> chhora loop by asking self vs sibling for a man and age for a woman', () => {
    const forMan = resolveRelation(['buba', 'chhora'], 'm');
    expect(forMan.kind).toBe('question');
    if (forMan.kind === 'question') {
      expect(forMan.question.id).toBe('selfOrSibling');
      expect(forMan.question.options.map((o) => o.value)).toEqual(['self', 'older', 'younger']);
    }

    const manSelf = resolveRelation(['buba', 'chhora'], 'm', { selfOrSibling: 'self' });
    expect(manSelf.kind).toBe('self');

    const manOlder = resolveRelation(['buba', 'chhora'], 'm', { selfOrSibling: 'older' });
    expect(manOlder.kind).toBe('resolved');
    if (manOlder.kind === 'resolved') {
      expect(manOlder.term.devanagari).toBe('दाइ');
    }

    const forWoman = resolveRelation(['buba', 'chhora'], 'f');
    expect(forWoman.kind).toBe('question');
    if (forWoman.kind === 'question') {
      expect(forWoman.question.id).toBe('relativeAge');
      expect(forWoman.question.options.map((o) => o.value)).toEqual(['older', 'younger']);
    }
  });

  it('asks cousin age before guessing dai/bhai', () => {
    const unanswered = resolveRelation(['ama', 'bhai', 'chhora'], 'm');
    expect(unanswered.kind).toBe('question');
    if (unanswered.kind === 'question') {
      expect(unanswered.question.id).toBe('relativeAge');
    }
  });

  it('never marks any term approved and never cites myrooots as a source', () => {
    for (const term of getAllReviewableTerms()) {
      expect(term.approved).toBe(false);
      expect(term.sources.length).toBeGreaterThan(0);
      expect((term.sources as string[]).includes('myrooots')).toBe(false);
    }
    for (const term of Object.values(TERMS)) {
      expect(term.approved).toBe(false);
    }
  });

  it('adapts step 0 spouse when switching speaker', () => {
    expect(adaptChainForSpeaker(['shriman', 'dai'], 'm')).toEqual(['shrimati', 'dai']);
    expect(adaptChainForSpeaker(['shrimati', 'bahini'], 'f')).toEqual(['shriman', 'bahini']);
    expect(adaptChainForSpeaker(['ama', 'didi', 'shriman'], 'f')).toEqual([
      'ama',
      'didi',
      'shriman'
    ]);
  });
});

describe('Call-back symmetry and exhaustive 1-4 step UI verification', () => {
  function enumerateUiChains(speaker: SpeakerGender | null, maxDepth: number): StepId[][] {
    const all: StepId[][] = [];
    function dfs(current: StepId[]) {
      if (current.length > 0) {
        all.push(current);
      }
      if (current.length >= maxDepth) return;
      for (const next of getAvailableNextSteps(current, speaker)) {
        dfs([...current, next.id]);
      }
    }
    dfs([]);
    return all;
  }

  function assertCleanText(text: string) {
    expect(text.trim().length).toBeGreaterThan(0);
    // Must never leak raw internal enum/term IDs
    expect(text).not.toMatch(/thulobuba_paternal|spouse_brother_|selfOrSibling|parentBranch/);
  }

  it.each<SpeakerGender>(['m', 'f'])(
    'verifies every UI chain up to 4 steps for speaker=%s (no crashes, blanks, raw IDs, and exact call-back match)',
    (speaker) => {
      const chains = enumerateUiChains(speaker, 4);
      expect(chains.length).toBeGreaterThan(1000);

      let resolvedCount = 0;
      let questionCount = 0;
      let uncoveredCount = 0;
      let selfCount = 0;

      for (const chain of chains) {
        const res = resolveRelation(chain, speaker);
        expect(['resolved', 'question', 'uncovered', 'self']).toContain(res.kind);

        if (res.kind === 'self') {
          selfCount++;
          assertCleanText(res.explanation);
          continue;
        }

        if (res.kind === 'uncovered') {
          uncoveredCount++;
          assertCleanText(res.message);
          continue;
        }

        if (res.kind === 'question') {
          questionCount++;
          assertCleanText(res.question.prompt);
          expect(res.question.options.length).toBeGreaterThanOrEqual(2);
          // Also verify every answer option resolves cleanly without crashing
          for (const opt of res.question.options) {
            assertCleanText(opt.label);
            const answered = resolveRelation(chain, speaker, {
              [res.question.id]: opt.value
            } as DisambiguationAnswers);
            expect(['resolved', 'question', 'uncovered', 'self']).toContain(answered.kind);
            if (answered.kind === 'resolved') {
              verifyCallBackSymmetry(answered, speaker, {
                [res.question.id]: opt.value
              } as DisambiguationAnswers);
            }
          }
          continue;
        }

        if (res.kind === 'resolved') {
          resolvedCount++;
          assertCleanText(res.term.devanagari);
          assertCleanText(res.term.roman);
          assertCleanText(res.term.reason);
          verifyCallBackSymmetry(res, speaker, {});
        }
      }

      expect(resolvedCount).toBeGreaterThan(100);
      expect(questionCount).toBeGreaterThan(10);
      expect(uncoveredCount).toBeGreaterThan(10);
      expect(selfCount).toBeGreaterThanOrEqual(1);
    }
  );

  it('verifies every UI chain up to 4 steps when speaker is not chosen yet', () => {
    const chains = enumerateUiChains(null, 4);
    expect(chains.length).toBeGreaterThan(500);
    for (const chain of chains) {
      const res = resolveRelation(chain, null);
      expect(['resolved', 'question', 'uncovered', 'self']).toContain(res.kind);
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
  speaker: SpeakerGender,
  answers: DisambiguationAnswers
) {
  expect(res.callback.kind).toBe('resolved');
  if (res.callback.kind !== 'resolved') return;

  const { inverseChain, inverseSpeaker } = invertChain(res.canonicalChain, speaker);
  const flipped: DisambiguationAnswers = {};
  if (answers.relativeAge) {
    flipped.relativeAge = answers.relativeAge === 'older' ? 'younger' : 'older';
  }

  const reComputed = resolveRelation(inverseChain, inverseSpeaker, flipped);
  expect(reComputed.kind).toBe('resolved');
  if (reComputed.kind !== 'resolved') return;

  expect(res.callback.term.id).toBe(reComputed.term.id);
  expect(res.callback.term.devanagari).toBe(reComputed.term.devanagari);
  expect(res.callback.inverseSpeaker).toBe(inverseSpeaker);
}
