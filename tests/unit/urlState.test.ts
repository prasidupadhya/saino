import { describe, expect, it } from 'vitest';
import {
  parseUrlState,
  pruneAnswersForLength,
  pruneAnswersForSpeakerChange,
  serializeUrlState
} from '../../src/utils/urlState.ts';

describe('URL state roundtrip, validation, and answer pruning', () => {
  it('serializes and parses speaker, chain, and position-keyed answers', () => {
    const encoded = serializeUrlState({
      speaker: 'f',
      chain: ['ama', 'bhai', 'chhora'],
      answers: { 2: 'older' }
    });
    expect(encoded).toBe('?me=f&c=ama.bhai.chhora&a=2%3Aolder');
    expect(parseUrlState(encoded)).toEqual({
      state: {
        speaker: 'f',
        chain: ['ama', 'bhai', 'chhora'],
        answers: { 2: 'older' }
      },
      linkError: null
    });
  });

  it('keeps backward compatibility with legacy ?age=older and ?a=relativeAge:2:older links', () => {
    expect(parseUrlState('?me=m&c=ama.bhai.chhora&age=older')).toEqual({
      state: {
        speaker: 'm',
        chain: ['ama', 'bhai', 'chhora'],
        answers: { 2: 'older' }
      },
      linkError: null
    });
    expect(parseUrlState('?me=m&c=ama.bhai.chhora&a=relativeAge:2:younger')).toEqual({
      state: {
        speaker: 'm',
        chain: ['ama', 'bhai', 'chhora'],
        answers: { 2: 'younger' }
      },
      linkError: null
    });
  });

  it('rejects prototype names, bogus steps, and impossible speaker/spouse links', () => {
    const protoRes = parseUrlState('?c=constructor');
    expect(protoRes.linkError).toBeTruthy();
    expect(protoRes.state.chain).toEqual([]);

    const bogusRes = parseUrlState('?me=m&c=ama.bogus.didi');
    expect(bogusRes.linkError).toBeTruthy();
    expect(bogusRes.state.chain).toEqual([]);

    const impossibleRes = parseUrlState('?me=m&c=shriman.dai');
    expect(impossibleRes.linkError).toBeTruthy();
    expect(impossibleRes.state.chain).toEqual([]);
  });

  it('prunes answers cleanly on trim and speaker change without wiping valid answers', () => {
    expect(pruneAnswersForLength({ 1: 'older', 3: 'younger' }, 2)).toEqual({ 1: 'older' });

    expect(pruneAnswersForSpeakerChange({ 2: 'older', 1: 'same' }, false)).toEqual({
      2: 'older'
    });
  });

  it('produces empty string for default state', () => {
    expect(serializeUrlState({ speaker: null, chain: [], answers: {} })).toBe('');
  });
});
