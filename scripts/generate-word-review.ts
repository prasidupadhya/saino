import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  adaptChainForSpeaker,
  getAllReviewableTerms,
  resolveRelation,
  type DisambiguationAnswers,
  type SpeakerGender,
  type StepId
} from '../src/kinship/index.ts';

interface ExampleLookup {
  speaker: SpeakerGender;
  chains: StepId[][];
  answers?: DisambiguationAnswers;
}

const EXAMPLE_CHAINS: Record<string, ExampleLookup> = {
  buba: { speaker: 'm', chains: [['buba']] },
  ama: { speaker: 'm', chains: [['ama']] },
  dai: { speaker: 'm', chains: [['dai']] },
  bhai: { speaker: 'm', chains: [['bhai']] },
  didi: { speaker: 'f', chains: [['didi']] },
  bahini: { speaker: 'f', chains: [['bahini']] },
  shriman: { speaker: 'f', chains: [['shriman']] },
  shrimati: { speaker: 'm', chains: [['shrimati']] },
  chhora: { speaker: 'm', chains: [['chhora']] },
  chhori: { speaker: 'f', chains: [['chhori']] },
  hajurbuba: { speaker: 'm', chains: [['buba', 'buba']] },
  hajurama: { speaker: 'f', chains: [['ama', 'ama']] },
  jijububa: { speaker: 'm', chains: [['buba', 'buba', 'buba']] },
  jijuama: { speaker: 'f', chains: [['ama', 'ama', 'ama']] },
  thulohajurbuba: { speaker: 'm', chains: [['buba', 'buba', 'dai']] },
  kanchhahajurbuba: { speaker: 'm', chains: [['buba', 'buba', 'bhai']] },
  jethihajurama: { speaker: 'm', chains: [['buba', 'buba', 'dai', 'shrimati']] },
  kanchhihajurama: { speaker: 'm', chains: [['buba', 'buba', 'bhai', 'shrimati']] },
  thulobuba_paternal: { speaker: 'm', chains: [['buba', 'dai']] },
  thuliama_paternal: { speaker: 'm', chains: [['buba', 'dai', 'shrimati']] },
  kaka: { speaker: 'm', chains: [['buba', 'bhai']] },
  kaki: { speaker: 'm', chains: [['buba', 'bhai', 'shrimati']] },
  phupu: { speaker: 'm', chains: [['buba', 'didi']] },
  phupaju: { speaker: 'm', chains: [['buba', 'didi', 'shriman']] },
  mama: { speaker: 'm', chains: [['ama', 'bhai']] },
  maiju: { speaker: 'm', chains: [['ama', 'bhai', 'shrimati']] },
  thuliama_maternal: { speaker: 'm', chains: [['ama', 'didi']] },
  thulobuba_maternal: { speaker: 'm', chains: [['ama', 'didi', 'shriman']] },
  saniama: { speaker: 'f', chains: [['ama', 'bahini']] },
  sanobuba: { speaker: 'm', chains: [['ama', 'bahini', 'shriman']] },
  bhauju: { speaker: 'm', chains: [['dai', 'shrimati']] },
  bhaibuhari: { speaker: 'm', chains: [['bhai', 'shrimati']] },
  bhinaju: { speaker: 'm', chains: [['didi', 'shriman']] },
  bahinijwain: { speaker: 'm', chains: [['bahini', 'shriman']] },
  bhatija: { speaker: 'm', chains: [['dai', 'chhora'], ['bhai', 'chhora']] },
  bhatiji: { speaker: 'm', chains: [['dai', 'chhori'], ['bhai', 'chhori']] },
  bhada: { speaker: 'f', chains: [['dai', 'chhora']] },
  bhadai: { speaker: 'f', chains: [['dai', 'chhori']] },
  bhanja: { speaker: 'm', chains: [['didi', 'chhora']] },
  bhanji: { speaker: 'm', chains: [['didi', 'chhori']] },
  sister_chhora_f: { speaker: 'f', chains: [['didi', 'chhora'], ['bahini', 'chhora']] },
  sister_chhori_f: { speaker: 'f', chains: [['didi', 'chhori'], ['bahini', 'chhori']] },
  spouse_brother_son_f: { speaker: 'f', chains: [['shriman', 'dai', 'chhora'], ['shriman', 'bhai', 'chhora']] },
  spouse_brother_daughter_f: { speaker: 'f', chains: [['shriman', 'dai', 'chhori'], ['shriman', 'bhai', 'chhori']] },
  spouse_sister_son_f: { speaker: 'f', chains: [['shriman', 'didi', 'chhora']] },
  spouse_sister_daughter_f: { speaker: 'f', chains: [['shriman', 'bahini', 'chhori']] },
  spouse_brother_son_m: { speaker: 'm', chains: [['shrimati', 'dai', 'chhora']] },
  spouse_brother_daughter_m: { speaker: 'm', chains: [['shrimati', 'bhai', 'chhori']] },
  spouse_sister_son_m: { speaker: 'm', chains: [['shrimati', 'didi', 'chhora'], ['shrimati', 'bahini', 'chhora']] },
  spouse_sister_daughter_m: { speaker: 'm', chains: [['shrimati', 'didi', 'chhori'], ['shrimati', 'bahini', 'chhori']] },
  buhari: { speaker: 'm', chains: [['chhora', 'shrimati']] },
  jwain: { speaker: 'm', chains: [['chhori', 'shriman']] },
  nati: { speaker: 'm', chains: [['chhora', 'chhora']] },
  natini: { speaker: 'f', chains: [['chhori', 'chhori']] },
  natibuhari: { speaker: 'm', chains: [['chhora', 'chhora', 'shrimati']] },
  natijwain: { speaker: 'f', chains: [['chhori', 'chhori', 'shriman']] },
  panati: { speaker: 'm', chains: [['chhora', 'chhora', 'chhora']] },
  panatini: { speaker: 'f', chains: [['chhori', 'chhori', 'chhori']] },
  samdhi: { speaker: 'm', chains: [['chhora', 'shrimati', 'buba']] },
  samdhini: { speaker: 'f', chains: [['chhori', 'shriman', 'ama']] },
  sasura: { speaker: 'm', chains: [['shrimati', 'buba']] },
  sasu: { speaker: 'f', chains: [['shriman', 'ama']] },
  spouse_hajurbuba: { speaker: 'm', chains: [['shrimati', 'buba', 'buba']] },
  spouse_hajurama: { speaker: 'f', chains: [['shriman', 'ama', 'ama']] },
  jethan: { speaker: 'm', chains: [['shrimati', 'dai']] },
  sala: { speaker: 'm', chains: [['shrimati', 'bhai']] },
  jethisasu: { speaker: 'm', chains: [['shrimati', 'didi']] },
  sali: { speaker: 'm', chains: [['shrimati', 'bahini']] },
  jethan_didi: { speaker: 'm', chains: [['shrimati', 'dai', 'shrimati']] },
  sala_wife: { speaker: 'm', chains: [['shrimati', 'bhai', 'shrimati']] },
  sadhu_dai: { speaker: 'm', chains: [['shrimati', 'didi', 'shriman']] },
  sadhu_bhai: { speaker: 'm', chains: [['shrimati', 'bahini', 'shriman']] },
  jethaju: { speaker: 'f', chains: [['shriman', 'dai']] },
  jethani: { speaker: 'f', chains: [['shriman', 'dai', 'shrimati']] },
  dewar: { speaker: 'f', chains: [['shriman', 'bhai']] },
  deurani: { speaker: 'f', chains: [['shriman', 'bhai', 'shrimati']] },
  amaju: { speaker: 'f', chains: [['shriman', 'didi']] },
  nanda: { speaker: 'f', chains: [['shriman', 'bahini']] },
  amaju_husband: { speaker: 'f', chains: [['shriman', 'didi', 'shriman']] },
  nandebhai: { speaker: 'f', chains: [['shriman', 'bahini', 'shriman']] },
  solti: { speaker: 'f', chains: [['dai', 'shrimati', 'bhai']] },
  soltini: { speaker: 'm', chains: [['dai', 'shrimati', 'bahini']] },
  sibling_grandson: { speaker: 'm', chains: [['bhai', 'chhora', 'chhora'], ['dai', 'chhora', 'chhora']] },
  sibling_granddaughter: { speaker: 'm', chains: [['bhai', 'chhori', 'chhori'], ['dai', 'chhori', 'chhori']] },
  husband_brother_grandson: { speaker: 'f', chains: [['shriman', 'bhai', 'chhora', 'chhora'], ['shriman', 'dai', 'chhora', 'chhora']] },
  husband_brother_granddaughter: { speaker: 'f', chains: [['shriman', 'bhai', 'chhori', 'chhori'], ['shriman', 'dai', 'chhori', 'chhori']] },
  cousin_thulobuba_m_older: { speaker: 'm', chains: [['buba', 'dai', 'chhora']], answers: { 'relativeAge:2': 'older' } },
  cousin_kaka_f_younger: { speaker: 'f', chains: [['buba', 'bhai', 'chhori']], answers: { 'relativeAge:2': 'younger' } },
  cousin_phupu_m_older: { speaker: 'm', chains: [['buba', 'didi', 'chhora']], answers: { 'relativeAge:2': 'older' } },
  cousin_mama_m_older: { speaker: 'm', chains: [['ama', 'bhai', 'chhora']], answers: { 'relativeAge:2': 'older' } },
  cousin_mama_f_younger: { speaker: 'f', chains: [['ama', 'dai', 'chhori']], answers: { 'relativeAge:2': 'younger' } },
  cousin_thuliama_f_older: { speaker: 'm', chains: [['ama', 'didi', 'chhori']], answers: { 'relativeAge:2': 'older' } },
  cousin_saniama_m_younger: { speaker: 'f', chains: [['ama', 'bahini', 'chhora']], answers: { 'relativeAge:2': 'younger' } }
};

function formatSpeaker(scope: 'both' | 'm' | 'f'): string {
  if (scope === 'm') return 'Man';
  if (scope === 'f') return 'Woman';
  return 'Both';
}

function escapeCell(value: string): string {
  return value.replace(/\|/g, '\\|').replace(/\n/g, ' ');
}

function collectCallBacks(
  chains: StepId[][],
  speaker: SpeakerGender,
  answers?: DisambiguationAnswers
): string[] {
  const unique = new Set<string>();
  for (const chain of chains) {
    const adapted = adaptChainForSpeaker(chain, speaker);
    const res = resolveRelation(adapted, speaker, answers);
    if (res.kind === 'resolved' && res.callback.kind === 'resolved') {
      const cb = res.callback.term;
      unique.add(`${cb.devanagari} (${cb.roman})`);
    }
  }
  return [...unique];
}

function getCallBackSummary(termId: string, speakerScope: 'both' | 'm' | 'f'): string {
  const sample = EXAMPLE_CHAINS[termId];
  if (!sample) return 'Check manually';

  if (speakerScope === 'both') {
    const cbM = collectCallBacks(sample.chains, 'm', sample.answers).join(' / ');
    const cbF = collectCallBacks(sample.chains, 'f', sample.answers).join(' / ');
    if (cbM && cbF) {
      return cbM === cbF ? cbM : `M: ${cbM} | F: ${cbF}`;
    }
    return cbM || cbF || 'Check manually';
  }

  return collectCallBacks(sample.chains, sample.speaker, sample.answers).join(' / ') || 'Check manually';
}

const terms = getAllReviewableTerms();

const lines: string[] = [
  '# Saino Word Review Table',
  '',
  'Every word below starts as **not approved** (`approved: false`). Hand this table to Nepali-speaking relatives to verify before launch.',
  '',
  '| Relation | Speaker | Devanagari | Roman | Variants | Called back | Approved | Doubts / Review notes |',
  '| --- | --- | --- | --- | --- | --- | --- | --- |'
];

for (const term of terms) {
  const calledBack = getCallBackSummary(term.id, term.speakerScope);
  const devCell = term.descriptionDevanagari
    ? `${term.devanagari} (desc: ${term.descriptionDevanagari})`
    : term.devanagari;
  const romanCell = term.descriptionRoman
    ? `${term.roman} (desc: ${term.descriptionRoman})`
    : term.roman;
  const variantsCell =
    term.variants.length > 0
      ? term.variants
          .map((v) => `${v.devanagari} (${v.roman}${v.note ? `, ${v.note}` : ''})`)
          .join('; ')
      : '-';

  const doubtsParts: string[] = [];
  if (term.reviewStatus === 'disputed' && term.reviewNote) {
    doubtsParts.push(`DISPUTED: ${term.reviewNote}`);
  } else if (term.reviewStatus === 'single-source' && term.reviewNote) {
    doubtsParts.push(`SINGLE SOURCE: ${term.reviewNote}`);
  } else if (term.reviewStatus === 'inferred' && term.reviewNote) {
    doubtsParts.push(`INFERRED: ${term.reviewNote}`);
  } else {
    const spellingNote =
      term.variants.length > 0
        ? `Check preferred spelling; sources (${term.sources.join(', ')})`
        : `Sources agree (${term.sources.join(', ')})`;
    doubtsParts.push(spellingNote);
  }

  lines.push(
    `| ${escapeCell(term.relationLabel)} | ${formatSpeaker(term.speakerScope)} | ${escapeCell(devCell)} | ${escapeCell(romanCell)} | ${escapeCell(variantsCell)} | ${escapeCell(calledBack)} | No | ${escapeCell(doubtsParts.join(' '))} |`
  );
}

lines.push('');

const outPath = resolve(process.cwd(), 'tmp/word-review.md');
writeFileSync(outPath, lines.join('\n'), 'utf8');
console.log(`Wrote ${terms.length} rows to ${outPath}`);
