import { describe, expect, it } from 'vitest';
import { castFor } from '../../src/components/castFor.ts';
import type { Gender, StepId } from '../../src/kinship/index.ts';

describe('castFor', () => {
  it.each<[string, Gender, string, string]>([
    ['bhai', 'm', 'bhai', 'bhai'],
    ['ama.bhai.chhora', 'm', 'dai', 'dai'],
    ['ama.bhai.chhora', 'm', 'bhai', 'bhai'],
    ['buba.dai.chhori', 'f', 'didi', 'didi'],
    ['shrimati.buba', 'm', 'sasura', 'buba'],
    ['ama.didi.shriman', 'm', 'thulobuba', 'thulobuba'],
    ['ama.bhai.shrimati', 'f', 'maiju', 'maiju'],
    ['bahini.shriman', 'm', 'bahinijwain', 'jwain'],
    ['shrimati', 'f', 'shrimati', 'woman'],
    ['chhori', 'f', 'chhori', 'chhori'],
    ['didi.chhora', 'm', 'bhanja', 'bhanja'],
    ['chhora.chhori', 'f', 'natini', 'natini'],
    ['buba.buba.ama', 'f', 'jijuama', 'jijuama']
  ])('%s as %s (%s) looks like %s', (chain, gender, roman, who) => {
    expect(castFor(chain.split('.') as StepId[], gender, roman)).toBe(who);
  });
});
