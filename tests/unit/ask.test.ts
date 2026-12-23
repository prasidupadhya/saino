import { describe, expect, it } from 'vitest';
import { ask, callBacksFor, type AskReply } from '../../src/ask/ask.ts';
import { canAddStep, describeChain, STEPS, type Gender, type StepId } from '../../src/kinship/index.ts';

const words = (reply: AskReply | undefined) =>
  reply?.kind === 'answer' ? reply.rows.map((row) => row.term.roman) : reply?.kind;
const askFor = (question: string, speaker: Gender | null = null) => words(ask(question, speaker)[0]);

describe('questions in plain words', () => {
  it.each<[string, string[]]>([
    // The two questions people sent in
    ['what should i call my mothers elder brothers wife', ['maiju']],
    ['my fathers sister daughter', ['didi', 'bahini']],
    // The same person, said many ways
    ['wife of my mother’s brother', ['maiju']],
    ['my mom’s big bro’s wife', ['maiju']],
    ['the person married to my mother’s brother', ['maiju']],
    ['mero ama ko dai ko shrimati lai ke bhanne', ['maiju']],
    ['mamako budhi', ['maiju']],
    ['आमाको दाइको श्रीमतीलाई के भन्ने?', ['maiju']],
    ['Ram, my mother’s brother', ['mama']],
    ['my mohter’s borther', ['mama']],
    // One word for several people
    ['my father’s brother', ['thulobuba', 'kaka']],
    ['uncle', ['thulobuba', 'kaka', 'mama', 'phupaju', 'sanobuba']],
    ['maternal uncle', ['mama', 'thulobuba', 'sanobuba']],
    ['aunt on my father’s side', ['phupu', 'thuliama', 'kaki']],
    ['my older cousin sister', ['didi']],
    ['my brother who is older than me', ['dai']],
    ['co-sister', ['jethani', 'deurani']],
    // In-laws and generations
    ['mother-in-law', ['sasu']],
    ['my great great grandfather', ['baraju']],
    ['my great uncle’s wife', ['jethihajurama', 'kanchhihajurama', 'maiju hajurama']],
    ['my mom’s sister has a daughter, what do I call her', ['didi', 'bahini']],
    // Who is asking, in the question itself
    ['I am a woman, what do I call my sister’s son', ['chhora']],
    ['as a man what do i call my sisters son', ['bhanja']],
    ['my sister’s son', ['bhanja', 'chhora']],
    ['my husband’s sister', ['amaju', 'nanda']]
  ])('%s', (question, expected) => {
    expect([...(askFor(question) as string[])].sort()).toEqual([...expected].sort());
  });

  it('says who each word is for, in as few lines as it can', () => {
    const [reply] = ask('cousin', null);
    if (reply?.kind !== 'answer') throw new Error();
    expect(reply.rows[0]!.lines).toEqual([{ who: 'cousin brother', when: 'older than you' }]);
    const [uncle] = ask('uncle', null);
    if (uncle?.kind !== 'answer') throw new Error();
    expect(uncle.rows[0]!.lines.map((line) => line.who)).toEqual([
      'father’s elder brother',
      'mother’s elder sister’s husband'
    ]);
  });

  it('keeps the words of the question and only says what differs', () => {
    const read = (question: string) => {
      const [reply] = ask(question, null);
      if (reply?.kind !== 'answer') throw new Error(question);
      const lines = reply.rows.map((row) => [
        row.term.roman,
        ...row.lines.map(({ who, when }) => (when ? `${who}, if ${when}` : who))
      ]);
      return { person: reply.person, lines };
    };
    expect(read('grandfathers aunty son daughter')).toEqual({
      person: 'grandfather’s aunt’s son’s daughter',
      lines: [
        ['phupu', 'on your father’s side'],
        ['thuliama', 'on your mother’s side, if older than your mother'],
        ['saniama', 'on your mother’s side, if younger than your mother']
      ]
    });
    expect(read('my father’s uncle').lines.slice(0, 2)).toEqual([
      ['thulohajurbuba', 'grandfather’s elder brother', 'grandmother’s elder sister’s husband'],
      ['kanchhahajurbuba', 'grandfather’s younger brother']
    ]);
    expect(read('my aunt’s son or daughter')).toEqual({
      person: 'aunt’s child',
      lines: [
        ['dai', 'aunt’s son, if older than you'],
        ['bhai', 'aunt’s son, if younger than you'],
        ['didi', 'aunt’s daughter, if older than you'],
        ['bahini', 'aunt’s daughter, if younger than you']
      ]
    });
  });

  it('understands its own words for a person', () => {
    const said =
      'uncle,great uncle,great great grandmother,elder brother,younger cousin sister,female cousin,mother-in-law,' +
      'co-sister,second cousin,nephew,mama,phupu,dai,thulobuba,sala,aunt on my father’s side,' +
      'cousin brother on my mother’s side,brother on my husband’s side,maternal grandfather';
    const chains = (reply: AskReply | undefined) =>
      reply?.kind === 'answer' ? reply.relations.map((r) => r.chain.join('.')).sort() : reply?.kind;
    for (const person of said.split(',').flatMap((one) => [one, `${one}’s son`, `wife of my ${one}’s son`])) {
      const [reply] = ask(`my ${person}`, null);
      if (reply?.kind !== 'answer') throw new Error(person);
      expect(chains(ask(`my ${reply.person}`, null)[0]), `${person} → ${reply.person}`).toEqual(chains(reply));
    }
  });

  it('tells apart two words that one short name would cover', () => {
    const [reply] = ask('what does my brother’s son call me', 'm');
    if (reply?.kind !== 'answer') throw new Error();
    expect(reply.rows.map((row) => [row.term.roman, row.lines[0]!.who])).toEqual([
      ['kaka', 'elder brother’s son'],
      ['thulobuba', 'younger brother’s son']
    ]);
  });

  it('turns the question around', () => {
    expect(askFor('what does my mother’s brother call me', 'm')).toEqual(['bhanja']);
    expect(askFor('mero mama le malai ke bhanchha', 'f')).toEqual(['bhanji']);
    expect(askFor('what does my son call my younger brother', 'm')).toEqual(['kaka']);
    expect(askFor('what does my sister call her husband')).toEqual(['shriman']);
  });

  it('remembers who the last question was about', () => {
    const [first] = ask('my mother’s sister', null);
    if (first?.kind !== 'answer') throw new Error();
    expect(words(ask('and her husband?', null, first.relations)[0])).toEqual(['thulobuba', 'sanobuba']);
    expect(words(ask('what does she call me', 'f', first.relations)[0])).toEqual(['chhori']);
    expect(ask('my father and his sister', null).map(words)).toEqual([['buba'], ['phupu']]);
    expect(askFor('her husband')).toBe('who');
  });

  it('never answers about someone else when it did not understand', () => {
    expect(ask('my friend’s mother', null)).toEqual([{ kind: 'outside', word: 'friend' }]);
    expect(ask('sathi ko ama', null)).toEqual([{ kind: 'outside', word: 'sathi' }]);
    expect(ask('my son’s teacher', null)).toEqual([{ kind: 'outside', word: 'teacher' }]);
    expect(ask('my boss', null)).toEqual([{ kind: 'outside', word: 'boss' }]);
    expect(ask('my dog’s mother', null)).toEqual([{ kind: 'unknown', word: 'dog' }]);
    expect(askFor('what is the weather in pokhara today')).toBe('off-topic');
    expect(askFor('my brother’s husband')).toBe('no-fit');
    expect(askFor('my father side call me')).toEqual(['chhora', 'chhori']);
    expect(askFor(`my father${'’s son’s father'.repeat(5)}`)).toBe('too-long');
    for (const nothing of ['', '???', 'what do i call']) expect(askFor(nothing)).toBe('empty');
  });

  it.each<[string, string]>([
    ['hello', 'hello'], ['Hiiii!!', 'hello'], ['नमस्ते', 'hello'], ['Namaskar 🙏', 'hello'], ['namaste didi', 'hello'],
    ['good morning uncle', 'hello'], ['hello my friend', 'hello'], ['k cha khabar?', 'how'], ['Thank you so much', 'thanks'],
    ['धन्यवाद', 'thanks'], ['who are you', 'who'], ['are you AI?', 'who'], ['what can you do?', 'help'], ['bye', 'bye'], ['ok', 'fine']
  ])('chats back to %s', (message, topic) => {
    expect(ask(message, null)).toEqual([{ kind: 'chat', topic }]);
  });

  it.each<[string, string, string[]]>([
    ['mero baba ko dd ko chori ko chori?', 'father’s elder sister’s daughter’s daughter', ['bhanji']],
    ['mero vai ko xori lai k vanne', 'younger brother’s daughter', ['bhatiji']],
    ['muwa ko dd ko logne', 'mother’s elder sister’s husband', ['thulobuba']],
    ['budi ko dd', 'wife’s elder sister', ['jethisasu']],
    ['thulo mummy', 'thuliama', ['thuliama']],
    ['sano mummy ko xora', 'mother’s younger sister’s son', ['dai', 'bhai']],
    ['dai ko xora mero k parxa', 'elder brother’s son', ['bhatija']],
    ['baba ko dada ko xori', 'father’s elder brother’s daughter', ['didi', 'bahini']],
    ['दादाको छोरा', 'elder brother’s son', ['bhatija']],
    ['my mil', 'mother-in-law', ['sasu']]
  ])('reads texting: %s', (question, person, expected) => {
    const [reply] = ask(question, 'm');
    expect(reply).toMatchObject({ kind: 'answer', person });
    expect(words(reply)).toEqual(expected);
  });

  it('knows he, she, usle and uslai from the question before', () => {
    const [before] = ask('mero baba ko dd ko chori ko chori?', 'm');
    if (before?.kind !== 'answer') throw new Error();
    const then = (question: string) => words(ask(question, 'm', before.relations)[0]);
    for (const back of ['ani usle k vancha malai?', 'usle malai k vanxa', 'usle k bhancha', 'what does she call me', 'उसले मलाई के भन्छ'])
      expect(then(back), back).toEqual(['mama']);
    for (const same of ['uslai k vanne', 'what do i call her', 'who is she to me', 'उसलाई के भन्ने']) expect(then(same), same).toEqual(['bhanji']);
    expect(then('what does she call my wife')).toEqual(['maiju']);
    // My father is her grandmother's brother.
    expect(then('usle mero buba lai k vanxa')).toEqual(['mama hajurbuba']);
    expect(askFor('usle malai k vanxa')).toBe('who');
  });

  it('never skips a word that could be a relative', () => {
    for (const strange of ['dt', 'pp', 'qq', 'zzz', 'xyz']) {
      expect(askFor(`mero baba ko ${strange} ko chori`), strange).toBe('unknown');
      expect(askFor(`my father’s ${strange} daughter`), strange).toBe('unknown');
    }
  });

  it('still answers when a greeting comes with a question', () => {
    expect(askFor('hello, what do I call my mother’s brother?')).toEqual(['mama']);
    expect(askFor('namaste, mama ko chhora', 'm')).toEqual(['dai', 'bhai']);
    expect(askFor('thanks! and my father’s sister?')).toEqual(['phupu']);
    const [first] = ask('my mother’s brother', 'm');
    if (first?.kind !== 'answer') throw new Error();
    expect(words(ask('ok and what does he call me', 'm', first.relations)[0])).toEqual(['bhanja']);
  });

  it('gives step and former family the usual words, with a note', () => {
    for (const [question, word, road] of [
      ['my stepmother', 'ama', 'step'], ['my step-mother', 'ama', 'step'], ['सौतेनी आमा', 'ama', 'step'], ['my ex-wife', 'shrimati', 'former']
    ] as const) {
      const [reply] = ask(question, null);
      expect(words(reply), question).toEqual([word]);
      expect(reply, question).toMatchObject({ road });
    }
  });

  it('knows who calls you a word', () => {
    expect(askFor('who calls me mama')).toEqual(['bhanja', 'bhanji']);
    expect(askFor('malai kaka kasle bhanchha')).toEqual(['bhatija', 'bhatiji']);
    expect(askFor('who calls me phupu', 'f')).toEqual(['bhada', 'bhadai']);
    expect(ask('who calls me phupu', 'm')).toEqual([{ kind: 'nobody', word: 'phupu', speaker: 'm' }]);
  });

  it('gives the call-back for both speakers when nobody said who is asking', () => {
    const [reply] = ask('my mother’s brother', null);
    if (reply?.kind !== 'answer') throw new Error();
    expect(callBacksFor(reply.rows[0]!).map((row) => [row.term.roman, row.lines[0]!.when])).toEqual([
      ['bhanja', 'you are a man'],
      ['bhanji', 'you are a woman']
    ]);
  });

  it('reads any chain back from its own description, in English and in Nepali', () => {
    let seed = 11;
    const random = (n: number) => {
      seed = (seed * 48271) % 2147483647;
      return seed % n;
    };
    const ids = Object.keys(STEPS) as StepId[];
    for (let i = 0; i < 1500; i++) {
      const speaker: Gender = i % 2 ? 'm' : 'f';
      const chain: StepId[] = [];
      while (chain.length < 1 + (i % 6)) {
        const options = ids.filter((id) => canAddStep(chain, id, speaker));
        chain.push(options[random(options.length)]!);
      }
      const join = (key: 'devanagari' | 'roman', joiner: string) =>
        chain.map((id) => STEPS[id][key]).join(joiner);
      for (const question of [
        `what do i call my ${describeChain(chain)}?`,
        describeChain(chain).replaceAll('’', ''),
        `mero ${join('roman', ' ko ')} lai ke bhanne`,
        `मेरो ${join('devanagari', 'को ')}लाई के भन्ने?`
      ]) {
        const [reply] = ask(question, speaker);
        if (reply?.kind === 'self') continue;
        if (reply?.kind !== 'answer') throw new Error(`${question}: ${reply?.kind}`);
        expect(reply.relations.map((r) => r.chain.join('.')), question).toEqual([chain.join('.')]);
      }
    }
  });
});

describe('one short reason for each word', () => {
  const lines = (question: string, speaker: Gender | null = null) => {
    const [reply] = ask(question, speaker);
    if (reply?.kind !== 'answer') throw new Error(reply?.kind);
    return Object.fromEntries(
      reply.rows.map((row) => [row.term.roman, row.lines.map((l) => (l.when ? `${l.who}, if ${l.when}` : l.who))])
    );
  };

  it('says whose age decides instead of listing every mix of brothers', () => {
    for (const speaker of [null, 'm', 'f'] as const) {
      expect(lines('my brothers brother wife', speaker)).toEqual({
        bhauju: ['brother’s brother’s wife, if her husband is older than you'],
        bhaibuhari: ['brother’s brother’s wife, if her husband is younger than you']
      });
    }
    expect(lines('my mother’s sibling’s sibling')).toEqual({
      mama: ['mother’s sibling’s brother'],
      thuliama: ['mother’s sibling’s sister, if older than your mother'],
      saniama: ['mother’s sibling’s sister, if younger than your mother']
    });
  });

  it('asks about no age that changes nothing', () => {
    expect(lines('my brothers brothers son', 'm')).toEqual({ bhatija: ['brother’s brother’s son'] });
  });
});
