import { describe, expect, it } from 'vitest';
import { buildHref, parseRoute } from '../../src/router.tsx';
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

describe('clean route parsing and URL building', () => {
  it('parses root, extensionless, trailing-slash, and legacy .html routes', () => {
    expect(parseRoute('/', '')).toEqual({ base: '/', page: 'builder', search: '' });
    expect(parseRoute('/index.html', '?me=m')).toEqual({
      base: '/',
      page: 'builder',
      search: '?me=m'
    });
    expect(parseRoute('/dictionary', '?me=f')).toEqual({
      base: '/',
      page: 'dictionary',
      search: '?me=f'
    });
    expect(parseRoute('/dictionary/', '')).toEqual({
      base: '/',
      page: 'dictionary',
      search: ''
    });
    expect(parseRoute('/dictionary.html', '?me=m')).toEqual({
      base: '/',
      page: 'dictionary',
      search: '?me=m'
    });
    expect(parseRoute('/sources', '')).toEqual({ base: '/', page: 'sources', search: '' });
    expect(parseRoute('/quiz', '?q=abc&s=5')).toEqual({
      base: '/',
      page: 'quiz',
      search: '?q=abc&s=5'
    });
    expect(parseRoute('/quiz.html', '?q=abc&s=5')).toEqual({
      base: '/',
      page: 'quiz',
      search: '?q=abc&s=5'
    });
  });

  it('preserves subpath deployments such as GitHub Pages /saino/', () => {
    expect(parseRoute('/saino/', '')).toEqual({ base: '/saino/', page: 'builder', search: '' });
    expect(parseRoute('/saino/quiz', '?q=abc&s=5')).toEqual({
      base: '/saino/',
      page: 'quiz',
      search: '?q=abc&s=5'
    });
    expect(buildHref('/saino/', 'builder', '?me=m')).toBe('/saino/?me=m');
    expect(buildHref('/saino/', 'dictionary', '?me=m')).toBe('/saino/dictionary?me=m');
    expect(buildHref('/saino/', 'quiz', '?q=abc&s=5')).toBe('/saino/quiz?q=abc&s=5');
  });

  it('keeps typed words after the #, where servers cannot see them', () => {
    expect(buildHref('/', 'ask', '?me=f&q=my+uncle')).toBe('/ask?me=f#q=my+uncle');
    expect(buildHref('/', 'dictionary', '?q=काका')).not.toContain('?');
    expect(parseRoute('/ask', '?me=f', '#q=my+uncle').search).toBe('?me=f&q=my+uncle');
    expect(parseRoute('/ask', '?q=my+uncle').search).toBe('?q=my+uncle');
    expect(parseRoute('/dictionary', '', '#father').search).toBe('');
  });

  it('builds extensionless root URLs', () => {
    expect(buildHref('/', 'builder')).toBe('/');
    expect(buildHref('/', 'builder', '?me=f')).toBe('/?me=f');
    expect(buildHref('/', 'dictionary')).toBe('/dictionary');
    expect(buildHref('/', 'quiz', '?q=abc&s=7')).toBe('/quiz?q=abc&s=7');
  });
});
