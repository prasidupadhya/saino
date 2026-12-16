import { describe, expect, it } from 'vitest';
import { parseUrlState, serializeUrlState } from '../../src/utils/urlState';

describe('URL state roundtrip and sanitization', () => {
  it('serializes and parses speaker, chain, and disambiguation answers', () => {
    const encoded = serializeUrlState({
      speaker: 'f',
      chain: ['ama', 'bhai', 'chhora'],
      answers: { relativeAge: 'older' }
    });
    expect(encoded).toBe('?me=f&c=ama.bhai.chhora&age=older');
    expect(parseUrlState(encoded)).toEqual({
      speaker: 'f',
      chain: ['ama', 'bhai', 'chhora'],
      answers: { relativeAge: 'older' }
    });
  });

  it('ignores invalid query parameters safely', () => {
    const parsed = parseUrlState('?me=alien&c=ama.bogus.didi.shriman.chhora.chhori&age=huge');
    expect(parsed).toEqual({
      speaker: null,
      chain: ['ama', 'didi', 'shriman', 'chhora'],
      answers: {}
    });
  });

  it('produces empty string for default state', () => {
    expect(serializeUrlState({ speaker: null, chain: [], answers: {} })).toBe('');
  });
});
