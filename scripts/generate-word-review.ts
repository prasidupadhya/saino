import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  getAllReviewableTerms,
  resolveRelation,
  type DisambiguationAnswers,
  type SpeakerGender,
  type StepId
} from '../src/kinship/index.ts';

interface ExampleLookup {
  termId: string;
  speaker: SpeakerGender;
  chain: StepId[];
  answers?: DisambiguationAnswers;
}

const EXAMPLE_CHAINS: Record<string, ExampleLookup> = {
  buba: { termId: 'buba', speaker: 'm', chain: ['buba'] },
  ama: { termId: 'ama', speaker: 'm', chain: ['ama'] },
  dai: { termId: 'dai', speaker: 'm', chain: ['dai'] },
  bhai: { termId: 'bhai', speaker: 'm', chain: ['bhai'] },
  didi: { termId: 'didi', speaker: 'f', chain: ['didi'] },
  bahini: { termId: 'bahini', speaker: 'f', chain: ['bahini'] },
  shriman: { termId: 'shriman', speaker: 'f', chain: ['shriman'] },
  shrimati: { termId: 'shrimati', speaker: 'm', chain: ['shrimati'] },
  chhora: { termId: 'chhora', speaker: 'm', chain: ['chhora'] },
  chhori: { termId: 'chhori', speaker: 'f', chain: ['chhori'] },
  hajurbuba: { termId: 'hajurbuba', speaker: 'm', chain: ['buba', 'buba'] },
  hajurama: { termId: 'hajurama', speaker: 'f', chain: ['ama', 'ama'] },
  jijububa: { termId: 'jijububa', speaker: 'm', chain: ['buba', 'buba', 'buba'] },
  jijuama: { termId: 'jijuama', speaker: 'f', chain: ['ama', 'ama', 'ama'] },
  thulohajurbuba: { termId: 'thulohajurbuba', speaker: 'm', chain: ['buba', 'buba', 'dai'] },
  kanchhahajurbuba: { termId: 'kanchhahajurbuba', speaker: 'm', chain: ['buba', 'buba', 'bhai'] },
  jethihajurama: { termId: 'jethihajurama', speaker: 'm', chain: ['buba', 'buba', 'dai', 'shrimati'] },
  kanchhihajurama: { termId: 'kanchhihajurama', speaker: 'm', chain: ['buba', 'buba', 'bhai', 'shrimati'] },
  thulobuba_paternal: { termId: 'thulobuba_paternal', speaker: 'm', chain: ['buba', 'dai'] },
  thuliama_paternal: { termId: 'thuliama_paternal', speaker: 'm', chain: ['buba', 'dai', 'shrimati'] },
  kaka: { termId: 'kaka', speaker: 'm', chain: ['buba', 'bhai'] },
  kaki: { termId: 'kaki', speaker: 'm', chain: ['buba', 'bhai', 'shrimati'] },
  phupu: { termId: 'phupu', speaker: 'm', chain: ['buba', 'didi'] },
  phupaju: { termId: 'phupaju', speaker: 'm', chain: ['buba', 'didi', 'shriman'] },
  mama: { termId: 'mama', speaker: 'm', chain: ['ama', 'bhai'] },
  maiju: { termId: 'maiju', speaker: 'm', chain: ['ama', 'bhai', 'shrimati'] },
  thuliama_maternal: { termId: 'thuliama_maternal', speaker: 'm', chain: ['ama', 'didi'] },
  thulobuba_maternal: { termId: 'thulobuba_maternal', speaker: 'm', chain: ['ama', 'didi', 'shriman'] },
  saniama: { termId: 'saniama', speaker: 'f', chain: ['ama', 'bahini'] },
  sanobuba: { termId: 'sanobuba', speaker: 'm', chain: ['ama', 'bahini', 'shriman'] },
  bhauju: { termId: 'bhauju', speaker: 'm', chain: ['dai', 'shrimati'] },
  bhaibuhari: { termId: 'bhaibuhari', speaker: 'm', chain: ['bhai', 'shrimati'] },
  bhinaju: { termId: 'bhinaju', speaker: 'm', chain: ['didi', 'shriman'] },
  bahinijwain: { termId: 'bahinijwain', speaker: 'm', chain: ['bahini', 'shriman'] },
  bhatija: { termId: 'bhatija', speaker: 'm', chain: ['dai', 'chhora'] },
  bhatiji: { termId: 'bhatiji', speaker: 'm', chain: ['dai', 'chhori'] },
  bhada: { termId: 'bhada', speaker: 'f', chain: ['dai', 'chhora'] },
  bhadai: { termId: 'bhadai', speaker: 'f', chain: ['dai', 'chhori'] },
  bhanja: { termId: 'bhanja', speaker: 'm', chain: ['didi', 'chhora'] },
  bhanji: { termId: 'bhanji', speaker: 'm', chain: ['didi', 'chhori'] },
  sister_chhora_f: { termId: 'sister_chhora_f', speaker: 'f', chain: ['didi', 'chhora'] },
  sister_chhori_f: { termId: 'sister_chhori_f', speaker: 'f', chain: ['bahini', 'chhori'] },
  spouse_brother_son_f: { termId: 'spouse_brother_son_f', speaker: 'f', chain: ['shriman', 'dai', 'chhora'] },
  spouse_brother_daughter_f: { termId: 'spouse_brother_daughter_f', speaker: 'f', chain: ['shriman', 'bhai', 'chhori'] },
  spouse_sister_son_f: { termId: 'spouse_sister_son_f', speaker: 'f', chain: ['shriman', 'didi', 'chhora'] },
  spouse_sister_daughter_f: { termId: 'spouse_sister_daughter_f', speaker: 'f', chain: ['shriman', 'bahini', 'chhori'] },
  spouse_brother_son_m: { termId: 'spouse_brother_son_m', speaker: 'm', chain: ['shrimati', 'dai', 'chhora'] },
  spouse_brother_daughter_m: { termId: 'spouse_brother_daughter_m', speaker: 'm', chain: ['shrimati', 'bhai', 'chhori'] },
  spouse_sister_son_m: { termId: 'spouse_sister_son_m', speaker: 'm', chain: ['shrimati', 'bahini', 'chhora'] },
  spouse_sister_daughter_m: { termId: 'spouse_sister_daughter_m', speaker: 'm', chain: ['shrimati', 'didi', 'chhori'] },
  buhari: { termId: 'buhari', speaker: 'm', chain: ['chhora', 'shrimati'] },
  jwain: { termId: 'jwain', speaker: 'm', chain: ['chhori', 'shriman'] },
  nati: { termId: 'nati', speaker: 'm', chain: ['chhora', 'chhora'] },
  natini: { termId: 'natini', speaker: 'f', chain: ['chhori', 'chhori'] },
  natibuhari: { termId: 'natibuhari', speaker: 'm', chain: ['chhora', 'chhora', 'shrimati'] },
  natijwain: { termId: 'natijwain', speaker: 'f', chain: ['chhori', 'chhori', 'shriman'] },
  panati: { termId: 'panati', speaker: 'm', chain: ['chhora', 'chhora', 'chhora'] },
  panatini: { termId: 'panatini', speaker: 'f', chain: ['chhori', 'chhori', 'chhori'] },
  samdhi: { termId: 'samdhi', speaker: 'm', chain: ['chhora', 'shrimati', 'buba'] },
  samdhini: { termId: 'samdhini', speaker: 'f', chain: ['chhori', 'shriman', 'ama'] },
  sasura: { termId: 'sasura', speaker: 'm', chain: ['shrimati', 'buba'] },
  sasu: { termId: 'sasu', speaker: 'f', chain: ['shriman', 'ama'] },
  spouse_hajurbuba: { termId: 'spouse_hajurbuba', speaker: 'm', chain: ['shrimati', 'buba', 'buba'] },
  spouse_hajurama: { termId: 'spouse_hajurama', speaker: 'f', chain: ['shriman', 'ama', 'ama'] },
  jethan: { termId: 'jethan', speaker: 'm', chain: ['shrimati', 'dai'] },
  sala: { termId: 'sala', speaker: 'm', chain: ['shrimati', 'bhai'] },
  jethisasu: { termId: 'jethisasu', speaker: 'm', chain: ['shrimati', 'didi'] },
  sali: { termId: 'sali', speaker: 'm', chain: ['shrimati', 'bahini'] },
  jethan_didi: { termId: 'jethan_didi', speaker: 'm', chain: ['shrimati', 'dai', 'shrimati'] },
  sala_wife: { termId: 'sala_wife', speaker: 'm', chain: ['shrimati', 'bhai', 'shrimati'] },
  sadhu_dai: { termId: 'sadhu_dai', speaker: 'm', chain: ['shrimati', 'didi', 'shriman'] },
  sadhu_bhai: { termId: 'sadhu_bhai', speaker: 'm', chain: ['shrimati', 'bahini', 'shriman'] },
  jethaju: { termId: 'jethaju', speaker: 'f', chain: ['shriman', 'dai'] },
  jethani: { termId: 'jethani', speaker: 'f', chain: ['shriman', 'dai', 'shrimati'] },
  dewar: { termId: 'dewar', speaker: 'f', chain: ['shriman', 'bhai'] },
  deurani: { termId: 'deurani', speaker: 'f', chain: ['shriman', 'bhai', 'shrimati'] },
  amaju: { termId: 'amaju', speaker: 'f', chain: ['shriman', 'didi'] },
  nanda: { termId: 'nanda', speaker: 'f', chain: ['shriman', 'bahini'] },
  amaju_husband: { termId: 'amaju_husband', speaker: 'f', chain: ['shriman', 'didi', 'shriman'] },
  nandebhai: { termId: 'nandebhai', speaker: 'f', chain: ['shriman', 'bahini', 'shriman'] },
  solti: { termId: 'solti', speaker: 'f', chain: ['dai', 'shrimati', 'bhai'] },
  soltini: { termId: 'soltini', speaker: 'm', chain: ['dai', 'shrimati', 'bahini'] },
  sibling_grandson: { termId: 'sibling_grandson', speaker: 'm', chain: ['bhai', 'chhora', 'chhora'] },
  sibling_granddaughter: { termId: 'sibling_granddaughter', speaker: 'm', chain: ['dai', 'chhori', 'chhori'] },
  cousin_thulobuba_m_older: { termId: 'cousin_thulobuba_m_older', speaker: 'm', chain: ['buba', 'dai', 'chhora'], answers: { relativeAge: 'older' } },
  cousin_kaka_f_younger: { termId: 'cousin_kaka_f_younger', speaker: 'f', chain: ['buba', 'bhai', 'chhori'], answers: { relativeAge: 'younger' } },
  cousin_phupu_m_older: { termId: 'cousin_phupu_m_older', speaker: 'm', chain: ['buba', 'didi', 'chhora'], answers: { relativeAge: 'older' } },
  cousin_mama_m_older: { termId: 'cousin_mama_m_older', speaker: 'm', chain: ['ama', 'bhai', 'chhora'], answers: { relativeAge: 'older' } },
  cousin_mama_f_younger: { termId: 'cousin_mama_f_younger', speaker: 'f', chain: ['ama', 'dai', 'chhori'], answers: { relativeAge: 'younger' } },
  cousin_thuliama_f_older: { termId: 'cousin_thuliama_f_older', speaker: 'm', chain: ['ama', 'didi', 'chhori'], answers: { relativeAge: 'older' } },
  cousin_saniama_m_younger: { termId: 'cousin_saniama_m_younger', speaker: 'f', chain: ['ama', 'bahini', 'chhora'], answers: { relativeAge: 'younger' } }
};

function formatSpeaker(scope: 'both' | 'm' | 'f'): string {
  if (scope === 'm') return 'Man';
  if (scope === 'f') return 'Woman';
  return 'Both';
}

function escapeCell(value: string): string {
  return value.replace(/\|/g, '\\|').replace(/\n/g, ' ');
}

function getCallBackSummary(termId: string, speakerScope: 'both' | 'm' | 'f'): string {
  const sample = EXAMPLE_CHAINS[termId];
  if (!sample) return 'Check manually';

  if (speakerScope === 'both') {
    const resM = resolveRelation(sample.chain, 'm', sample.answers);
    const resF = resolveRelation(sample.chain, 'f', sample.answers);
    const cbM =
      resM.kind === 'resolved' && resM.callback.kind === 'resolved'
        ? `${resM.callback.term.devanagari} (${resM.callback.term.roman})`
        : null;
    const cbF =
      resF.kind === 'resolved' && resF.callback.kind === 'resolved'
        ? `${resF.callback.term.devanagari} (${resF.callback.term.roman})`
        : null;
    if (cbM && cbF) {
      return cbM === cbF ? cbM : `M: ${cbM} / F: ${cbF}`;
    }
    return cbM ?? cbF ?? 'Check manually';
  }

  const res = resolveRelation(sample.chain, sample.speaker, sample.answers);
  if (res.kind === 'resolved' && res.callback.kind === 'resolved') {
    const cb = res.callback.term;
    return `${cb.devanagari} (${cb.roman})`;
  }
  return 'Check manually';
}

const terms = getAllReviewableTerms();

const lines: string[] = [
  '# Saino Word Review Table',
  '',
  'Every word below starts as **not approved** (`approved: false`). Hand this table to Nepali-speaking relatives to verify before launch.',
  '',
  '| Relation | Speaker | Devanagari | Roman | Called back | Approved | Doubts / Review notes |',
  '| --- | --- | --- | --- | --- | --- | --- |'
];

for (const term of terms) {
  const calledBack = getCallBackSummary(term.id, term.speakerScope);
  const devCell = term.descriptionDevanagari
    ? `${term.devanagari} (desc: ${term.descriptionDevanagari})`
    : term.devanagari;
  const romanCell = term.descriptionRoman
    ? `${term.roman} (desc: ${term.descriptionRoman})`
    : term.roman;

  const doubtsParts: string[] = [];
  if (term.disputed && term.disputeNote) {
    doubtsParts.push(`DISPUTED: ${term.disputeNote}`);
  }
  if (term.reviewNote) {
    doubtsParts.push(term.reviewNote);
  }
  if (doubtsParts.length === 0) {
    doubtsParts.push(`Sources agree (${term.sources.join(', ')})`);
  }

  lines.push(
    `| ${escapeCell(term.relationLabel)} | ${formatSpeaker(term.speakerScope)} | ${escapeCell(devCell)} | ${escapeCell(romanCell)} | ${escapeCell(calledBack)} | No | ${escapeCell(doubtsParts.join(' '))} |`
  );
}

lines.push('');

const outPath = resolve(process.cwd(), 'tmp/word-review.md');
writeFileSync(outPath, lines.join('\n'), 'utf8');
console.log(`Wrote ${terms.length} rows to ${outPath}`);
