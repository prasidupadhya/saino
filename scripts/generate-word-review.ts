import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  callBacksOf,
  COUSINS,
  resolveRelation,
  TERMS,
  type Gender,
  type StepId,
  type Term
} from '../src/kinship/index.ts';

function formatSpeaker(speaker?: Gender): string {
  if (speaker === 'm') return 'Man';
  if (speaker === 'f') return 'Woman';
  return 'Both';
}

function escapeCell(value: string): string {
  return value.replace(/\|/g, '\\|').replace(/\n/g, ' ');
}

function getCallBackSummary(term: Term): string {
  const format = (speaker: Gender) =>
    !term.speaker || term.speaker === speaker
      ? callBacksOf(term, speaker)
          .map((t) => `${t.devanagari} (${t.roman})`)
          .join(' / ')
      : '';
  const cbM = format('m');
  const cbF = format('f');
  if (cbM && cbF && cbM !== cbF) return `M: ${cbM} | F: ${cbF}`;
  return cbM || cbF || 'Check manually';
}

const sampleCousins: Term[] = COUSINS.flatMap(({ older, younger }) => [older, younger]);
const allTerms: Term[] = [...TERMS, ...sampleCousins];

const lines: string[] = [
  '# Saino Word Review Table',
  '',
  'Every word below starts as **not approved**. Hand this table to Nepali-speaking relatives to verify before launch.',
  '',
  '| Relation | Speaker | Devanagari | Roman | Variants | Called back | Approved | Doubts / Review notes |',
  '| --- | --- | --- | --- | --- | --- | --- | --- |'
];

for (const term of allTerms) {
  const calledBack = getCallBackSummary(term);
  const devCell = term.description
    ? `${term.devanagari} (desc: ${term.description.devanagari})`
    : term.devanagari;
  const romanCell = term.description
    ? `${term.roman} (desc: ${term.description.roman})`
    : term.roman;
  const variants = [
    ...(term.address ?? []).map((a) => ({ ...a, note: 'to their face' })),
    ...(term.variants ?? [])
  ];
  const variantsCell =
    variants.length > 0
      ? variants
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
      variants.length > 0
        ? `Check preferred spelling; sources (${term.sources.join(', ')})`
        : `Sources agree (${term.sources.join(', ')})`;
    doubtsParts.push(spellingNote);
  }

  lines.push(
    `| ${escapeCell(term.relationLabel)} | ${formatSpeaker(term.speaker)} | ${escapeCell(devCell)} | ${escapeCell(romanCell)} | ${escapeCell(variantsCell)} | ${escapeCell(calledBack)} | No | ${escapeCell(doubtsParts.join(' '))} |`
  );
}

// Words that longer chains take from the rule "a cousin counts as a brother or sister".
const COUSIN_RULE_EXAMPLES: [Gender, StepId[]][] = [
  ['m', ['ama', 'bahini', 'chhori', 'shriman']],
  ['m', ['ama', 'bhai', 'chhora', 'shrimati']],
  ['m', ['ama', 'bhai', 'chhora', 'chhora']],
  ['m', ['ama', 'bhai', 'chhori', 'chhora']],
  ['f', ['ama', 'bhai', 'chhora', 'chhora']],
  ['f', ['ama', 'bhai', 'chhori', 'chhora']],
  ['m', ['buba', 'buba', 'bhai', 'chhora']],
  ['m', ['buba', 'buba', 'bhai', 'chhora', 'shrimati']],
  ['m', ['buba', 'buba', 'bhai', 'chhori']],
  ['m', ['buba', 'buba', 'bhai', 'chhori', 'shriman']],
  ['m', ['ama', 'ama', 'didi', 'chhora']],
  ['m', ['ama', 'ama', 'didi', 'chhora', 'shrimati']],
  ['m', ['ama', 'ama', 'didi', 'chhori']],
  ['m', ['ama', 'ama', 'didi', 'chhori', 'shriman']],
  ['m', ['buba', 'buba', 'bhai', 'chhora', 'chhora']],
  ['m', ['shrimati', 'ama', 'bhai', 'chhora']],
  ['m', ['shrimati', 'ama', 'bhai', 'chhori']],
  ['m', ['shrimati', 'ama', 'bhai', 'chhori', 'shriman']],
  ['f', ['shriman', 'ama', 'bhai', 'chhora']],
  ['f', ['shriman', 'ama', 'bhai', 'chhora', 'shrimati']],
  ['f', ['shriman', 'ama', 'bhai', 'chhori']]
];

lines.push(
  '',
  '## Relatives through a cousin',
  '',
  'These are worked out from the rule that a cousin counts as a brother or sister. Please check that people really say them.',
  '',
  '| Relation | Speaker | Cousin is | Word | Called back | Approved |',
  '| --- | --- | --- | --- | --- | --- |'
);

for (const [speaker, chain] of COUSIN_RULE_EXAMPLES) {
  const first = resolveRelation(chain, speaker);
  const cases =
    first.kind === 'question' && first.question.kind === 'person'
      ? first.question.options.map((option) => ({
          age: option.value,
          result: resolveRelation(chain, speaker, { [first.question.position]: option.value })
        }))
      : [{ age: 'any age', result: first }];
  for (const { age, result } of cases) {
    if (result.kind !== 'resolved' || result.callback.kind !== 'resolved') {
      throw new Error(`No word for ${chain.join('.')}`);
    }
    const { term, callback } = result;
    lines.push(
      `| ${term.relationLabel} | ${formatSpeaker(speaker)} | ${age} | ${term.devanagari} (${term.roman}) | ${callback.term.devanagari} (${callback.term.roman}) | No |`
    );
  }
}

lines.push('');

const outPath = resolve(process.cwd(), 'tmp/word-review.md');
writeFileSync(outPath, lines.join('\n'), 'utf8');
console.log(`Wrote ${allTerms.length} base/cousin rows to ${outPath}`);
