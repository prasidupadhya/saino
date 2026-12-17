import { describe, expect, it } from 'vitest';
import {
  buildGlossary,
  isValidChainForSpeaker,
  matchesGlossaryQuery,
  resolveRelation,
  TERMS
} from '../../src/kinship/index.ts';

const entries = buildGlossary().flatMap((s) => s.entries);

describe('dictionary', () => {
  it('lists every word once, plus all twelve cousins', () => {
    const ids = entries.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.filter((id) => !id.startsWith('cousin_')).sort()).toEqual(Object.keys(TERMS).sort());
    expect(ids.filter((id) => id.startsWith('cousin_'))).toHaveLength(12);
  });

  it.each(entries.map((e) => [e.id, e] as const))('%s opens the same word in the builder', (_id, entry) => {
    expect(isValidChainForSpeaker(entry.chain, entry.chainSpeaker)).toBe(true);
    let first = resolveRelation(entry.chain, entry.chainSpeaker);
    if (first.kind === 'question') {
      first = resolveRelation(entry.chain, entry.chainSpeaker, { [first.question.key]: 'older' });
    }
    expect(first.kind === 'resolved' && first.term.id).toBe(entry.words[0].id);

    for (const speaker of ['m', 'f'] as const) {
      if (entry.speakerScope !== 'both' && entry.speakerScope !== speaker) continue;
      expect(entry.callBacks[speaker].length).toBeGreaterThan(0);
    }
  });

  it('cousin call-backs match the builder', () => {
    for (const entry of entries.filter((e) => e.id.startsWith('cousin_'))) {
      for (const speaker of ['m', 'f'] as const) {
        const backs = ['older', 'younger'].map((age) => {
          const r = resolveRelation(entry.chain, speaker, { 'relativeAge:2': age });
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
});
