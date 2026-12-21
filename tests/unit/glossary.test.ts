import { describe, expect, it } from 'vitest';
import {
  adaptChain,
  buildGlossary,
  isValidChain,
  matchesGlossaryQuery,
  resolveRelation,
  searchGlossary,
  TERMS
} from '../../src/kinship/index.ts';
import { parseUrlState, serializeUrlState } from '../../src/utils/urlState.ts';

const entries = buildGlossary().flatMap((s) => s.entries);

describe('dictionary', () => {
  it('lists every word once, plus all twelve cousins', () => {
    const ids = entries.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.filter((id) => !id.startsWith('cousin_')).sort()).toEqual(
      TERMS.map((t) => t.id).sort()
    );
    expect(ids.filter((id) => id.startsWith('cousin_'))).toHaveLength(12);
  });

  it.each(entries.map((e) => [e.id, e] as const))(
    '%s opens a valid builder link for every allowed speaker (never broken)',
    (_id, entry) => {
      for (const speaker of ['m', 'f'] as const) {
        if (entry.speaker && entry.speaker !== speaker) continue;
        const linkChain = adaptChain(entry.chain, speaker);
        expect(isValidChain(linkChain, speaker)).toBe(true);

        // Verify the serialized URL itself parses cleanly with zero linkError!
        const parsed = parseUrlState(serializeUrlState({ speaker, chain: linkChain, answers: {} }));
        expect(parsed.linkError).toBeNull();

        let first = resolveRelation(linkChain, speaker);
        if (first.kind === 'question' && first.question.kind === 'person') {
          first = resolveRelation(linkChain, speaker, { [first.question.position]: 'older' });
        }
        expect(first.kind === 'resolved' && first.term.id).toBe(entry.words[0]!.id);
        expect(entry.callBacks[speaker].length).toBeGreaterThan(0);
      }
    }
  );

  it('cousin call-backs match the builder', () => {
    for (const entry of entries.filter((e) => e.id.startsWith('cousin_'))) {
      for (const speaker of ['m', 'f'] as const) {
        const backs = (['older', 'younger'] as const).map((age) => {
          const r = resolveRelation(entry.chain, speaker, { 2: age });
          return r.kind === 'resolved' && r.callback.kind === 'resolved' && r.callback.term.devanagari;
        });
        expect(backs).toEqual(entry.callBacks[speaker].map((t) => t.devanagari));
      }
    }
  });

  it('finds words by English, Roman, Devanagari and other spellings', () => {
    const find = (q: string) => entries.filter((e) => matchesGlossaryQuery(e, q)).map((e) => e.id);
    expect(find('uncle')).toContain('mama');
    expect(find('मामा')).toContain('mama');
    expect(find('phupu')).toContain('phupu');
    expect(find('badabuba')).toContain('thulobuba_paternal');
    expect(find('brother in law')).toContain('sala');
    expect(find("wife's elder brother")).toContain('jethan');
    expect(find('cousin')).toHaveLength(12);
    expect(find('zzz')).toEqual([]);
  });

  it.each([
    ['kaaka', 'काका'],
    ['fupu', 'फुपू'],
    ['फुपु', 'फुपू'],
    ['vauju', 'भाउजू'],
    ['aama', 'आमा'],
    ['xora', 'छोरा'],
    ['chori', 'छोरी'],
    ['भाई', 'भाइ'],
    ['दाई', 'दाइ'],
    ['श्रीमान', 'श्रीमान्'],
    ['ठुलो बुवा', 'ठूलोबुबा'],
    ['thulo buba', 'ठूलोबुबा'],
    ['mausi', 'ठूलीआमा'],
    ['mom', 'आमा'],
    ['big brother', 'दाइ'],
    ['mother in law', 'सासू'],
    ['son in law', 'ज्वाइँ'],
    ['mama sasura', 'मामाससुरा']
  ])('searching %s puts %s first', (query, word) => {
    expect(searchGlossary(buildGlossary(), query)[0]?.entries[0]?.words[0]?.devanagari).toBe(word);
  });

  it('keeps in-law searches to that in-law', () => {
    expect(entries.filter((e) => matchesGlossaryQuery(e, 'son in law')).map((e) => e.id)).toEqual(['jwain']);
  });
});
