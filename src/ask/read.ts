import type { Gender } from '../kinship/index.ts';
import { sound } from '../kinship/search.ts';
import { nearMiss, wordFor, type Word } from './words.ts';

export type Age = 'older' | 'younger';

/** A question, cut into the parts that matter. */
export type Part =
  | ({ kind: 'kin'; great: number; owns: boolean; role?: 'subject' | 'object' } & Word)
  | { kind: 'age'; age: Age }
  | { kind: 'gender'; gender: Gender }
  /** `blocks` when skipping it would answer about the wrong person: "friend's mother". */
  | { kind: 'unknown'; text: string; blocks: boolean }
  | {
      /** `they` speaks: he, usle. `them` is spoken to: him, uslai. */
      kind: 'my' | 'their' | 'they' | 'them' | 'me' | 'of' | 'side' | 'call' | 'than' | 'and' | 'pause' | 'do';
    };

type Kind = Part['kind'];

const keysOf = (words: string) => new Set(words.split(' ').map(sound));

/** "Son or daughter" is one person of either kind, not the son's daughter. */
const EITHER: [string, string, string][] = [
  ['sons?|chhora', 'daughters?|chhori', 'child'],
  ['brothers?', 'sisters?', 'sibling'],
  ['husband', 'wife', 'spouse']
];

const SMALL_WORDS: [Kind, Set<string>][] = [
  ['my', keysOf('my our your mero meri mera timro tapai timi hamro hamri hamra afno aafno मेरो मेरी मेरा हाम्रो हाम्री हाम्रा आफ्नो')],
  ['their', keysOf('his her their hers usko uski unko unki uhako uhanko उसको उसकी उनको उनकी उहाँको')],
  ['they', keysOf('he she they usle unle unile uhale uhanle wahale wahanle tesle tyesle tinle yesle yinle उसले उनले उहाँले त्यसले यसले')],
  ['them', keysOf('him them uslai unlai unilai uhalai uhanlai wahalai wahanlai teslai tyeslai tinlai yeslai yinlai उसलाई उनलाई उहाँलाई त्यसलाई यसलाई')],
  ['me', keysOf('me malai mlai मलाई')],
  ['of', keysOf('of to')],
  ['side', keysOf('side sides')],
  ['call', keysOf('call calls say says address')],
  ['than', keysOf('than bhanda भन्दा')],
  ['and', keysOf('and ra ani & र अनि')],
  ['do', keysOf('do does did should would will can shall must')]
];
const OLDER = keysOf('elder older big bigger eldest oldest senior thulo thuli thula jetho jethi jetha ठूलो ठूली जेठो जेठी जेठा');
const YOUNGER = keysOf('younger little small smaller youngest junior sano sani sana kanchho kanchhi kanchha सानो सानी कान्छो कान्छी कान्छा');
const MAN = keysOf('male boy man');
const WOMAN = keysOf('female girl woman lady');

/** People and prefixes Saino has no words for. */
const OUTSIDE = keysOf(
  'friend friends teacher boss neighbor neighbour neighbors neighbours boyfriend girlfriend fiance fiancee sathi saathi guru ' +
    'stranger strangers coworker colleague classmate roommate shopkeeper driver waiter doctor landlord god ' +
    'chhimeki sir miss madam साथी गुरु छिमेकी डाक्टर'
);

export const isOutside = (word: string) => OUTSIDE.has(sound(word)) || OUTSIDE.has(sound(word.replace(ENDINGS, '')));

/** Family by another road. They get the same words, so the prefix is taken off and remembered. */
const ROADS: [Road, RegExp][] = [
  ['step', /(^|[^\p{L}\p{M}])(?:step|half|sauteni|sautini|sautela|sautelo|सौतेनी|सौतेनि|सौतेलो)[\s-]*(?=[\p{L}])/giu],
  ['former', /(^|[^\p{L}\p{M}])(?:ex|former|purba|पूर्व)[\s-]+(?=[\p{L}])/giu]
];
export type Road = 'step' | 'former';

export function readRoad(question: string): { road?: Road; rest: string } {
  for (const [road, prefix] of ROADS) {
    const rest = question.replace(prefix, '$1');
    if (rest !== question) return { road, rest };
  }
  return { rest: question };
}

const FILLER = keysOf(
  // Words that carry no meaning here.
  'a an the i you we it this that these those what whats which who whom whos whose how ' +
    'is are was were be been being am im has have had having get got if when in on at from by for with as so then or not no ' +
    'called word words name named term title relation relationship related kinship nepali nepal language english ' +
    'mean means meaning about ok okay please pls tell know want need hi hello hey namaste dear thanks thank ' +
    'would like supposed use used using back also too just actually exactly correct right proper properly ' +
    'one ones person people relative relatives family there here person other married late own real same ' +
    'first second third middle twin adopted foster only new baby s ll re ve ' +
    'maila maili saila saili kaila kaili माइला माइली साइँला साइँली काइँला काइँली ' +
    'ke k ho hola hun hunchha huncha lai le ko ka ki kun kasari kasko kaso garne garnu parchha parcha ' +
    'bhanne bhanna bhannu bhanchha bhanchhan bhanchan bhancha bhaneko bhanera bhandinchha bolaune bolauna bolaunchha bolaunu bolauchha ' +
    'ma hami sanga cha chha chhan nata saino sambandha ra ta ni po hajur kasle nepalima ' +
    'के हो हुन् हुन्छ कसरी कुन को का की लाई ले भन्ने भन्नु भन्छ भन्छन् भन्छु भन्न भनेको बोलाउने बोलाउनु बोलाउँछ पर्छ म हामी साइनो नाता मा नेपालीमा छ'
);

/** "Didiko", "mamalai" and "आमाको" carry small words at the end. */
const ENDINGS = /(?:haruko|harulai|haru|ko|ka|ki|lai|le|हरूको|हरुको|हरू|हरु|को|का|की|लाई|ले)$/;
const OWNS = /^(?:haruko|ko|ka|ki|हरूको|हरुको|को|का|की)$/;

const keyOf = (text: string) => sound(text).replace(/ /g, '');

/** What people type on a phone. Written out before anything else, since "dd" folds to one letter. */
const SHORT: Record<string, string> = {
  dd: 'didi', ddi: 'didi', bf: 'boyfriend', gf: 'girlfriend', frn: 'friend', frnd: 'friend',
  mil: 'mother in law', fil: 'father in law', sil: 'sister in law', bil: 'brother in law', dil: 'daughter in law',
  gma: 'grandma', gpa: 'grandpa', hubs: 'husband', jwai: 'jwain', juwai: 'jwain'
};
const SHORT_WORD = new RegExp(`(?<![\\p{L}\\p{M}])(${Object.keys(SHORT).join('|')})(?=s?(?: ?(?:ko|ka|ki|lai|le))?(?![\\p{L}\\p{M}]))`, 'gu');

/** "Thulo mummy" is thuliama and "sano baba" is sanobuba, whatever word is used for mother and father. */
function bigOrSmallParent(size: string, parent: string): Word | undefined {
  const isBig = /^(thulo|thuli|jetho|jethi|ठूलो|ठूली|ठुलो|ठुली|जेठो|जेठी)$/.test(size);
  if (!isBig && !/^(sano|sani|kanchho|kanchhi|kancho|kanchi|सानो|सानी|कान्छो|कान्छी)$/.test(size)) return undefined;
  const chains = (wordFor(keyOf(parent)) ?? wordFor(keyOf(parent.replace(ENDINGS, ''))))?.meanings;
  if (chains?.length !== 1 || chains[0]!.chain.length !== 1) return undefined;
  const [step] = chains[0]!.chain;
  if (step === 'ama') return wordFor(keyOf(isBig ? 'thuliama' : 'saniama'));
  if (step === 'buba') return wordFor(keyOf(isBig ? 'thulobuba' : 'sanobuba'));
  return undefined;
}

interface Token {
  text: string;
  owns: boolean;
}

function tokens(question: string): Token[] {
  let text = question
    .toLowerCase()
    .normalize('NFC')
    .replace(/[‘’`´]/g, "'")
    .replace(/[-–—/]/g, ' ')
    .replace(/[,.;:?!।()"“”]+/g, ' , ')
    .replace(SHORT_WORD, (short) => SHORT[short]!)
    .replace(/\bmarried to\b/g, 'spouse of')
    .replace(/\b(mom|mum)(?='?s? in ?laws?\b)/g, 'mother')
    .replace(/\bdad(?='?s? in ?laws?\b)/g, 'father')
    .replace(/\b(\w+?)s? in ?law(s?)\b/g, (whole, who: string) =>
      wordFor(keyOf(`${who}inlaw`)) ? `${who}inlaw` : whole
    )
    .replace(/\bin laws\b/g, 'inlaw')
    .replace(/\bgrand (?=[a-z])/g, 'grand')
    .replace(/\bcousins? (brother|sister)/g, 'cousin$1')
    .replace(/\bco (brother|sister)/g, 'co$1')
    .replace(/\bsecond (?=cousin)/g, 'second')
    .replace(/\bmaternal\b/g, "from mother's side")
    .replace(/\bpaternal\b/g, "from father's side");
  for (const [man, woman, either] of EITHER) {
    text = text.replace(new RegExp(`\\b(?:(?:${man}) (?:or|and|ra) (?:${woman})|(?:${woman}) (?:or|and|ra) (?:${man}))\\b`, 'g'), either);
  }
  return text
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => {
      const bare = word.replace(/'s?$|'/g, '');
      return { text: bare, owns: /'s?$/.test(word) };
    })
    .filter((token) => token.text !== '');
}

export function readQuestion(question: string): Part[] {
  const words = tokens(question);
  const parts: Part[] = [];
  let great = 0;

  for (let i = 0; i < words.length; i++) {
    const { text, owns } = words[i]!;
    const kin = (word: Word, extra: { owns: boolean; ending?: string }) => {
      const role =
        extra.ending === 'le' || extra.ending === 'ले'
          ? ('subject' as const)
          : extra.ending === 'lai' || extra.ending === 'लाई'
            ? ('object' as const)
            : undefined;
      parts.push({ kind: 'kin', ...word, great, owns: extra.owns, role });
      great = 0;
    };

    if (text === ',') {
      parts.push({ kind: 'pause' });
      continue;
    }
    if (text === 'great') {
      great++;
      continue;
    }

    // "Thulo buba" is one word written as two, so the longer reading goes first.
    const next = words[i + 1];
    if (next && !owns && next.text !== ',') {
      const whole = wordFor(keyOf(text + next.text));
      const pair = whole ?? wordFor(keyOf(text + next.text.replace(ENDINGS, ''))) ?? bigOrSmallParent(text, next.text);
      if (pair) {
        const ending = whole || wordFor(keyOf(next.text)) ? undefined : next.text.match(ENDINGS)?.[0];
        kin(pair, { owns: next.owns || OWNS.test(ending ?? ''), ending });
        i++;
        continue;
      }
    }

    const key = keyOf(text);
    // "Ma" is I in Nepali, and mom in "ma's brother" and "ma ko dai".
    if (key === 'ma' && (owns || next?.text === 'ko')) {
      kin(wordFor(keyOf('mother'))!, { owns: true });
      continue;
    }

    const greatWord = great > 0 ? wordFor(keyOf(`grand${text}`)) : undefined;
    if (greatWord && !text.startsWith('grand')) {
      great--;
      kin(greatWord, { owns });
      continue;
    }
    const known = wordFor(key);
    if (known) {
      kin(known, { owns });
      continue;
    }

    // Endings written as their own word: "didi ko", "mama le".
    const last = parts.at(-1);
    if (last?.kind === 'kin' && /^(ko|ka|ki|को|का|की)$/.test(text)) {
      last.owns = true;
      continue;
    }
    if (last?.kind === 'kin' && /^(le|ले)$/.test(text)) {
      last.role = 'subject';
      continue;
    }
    if (last?.kind === 'kin' && /^(lai|लाई)$/.test(text)) {
      last.role = 'object';
      continue;
    }

    const small = SMALL_WORDS.find(([, keys]) => keys.has(key));
    if (small) {
      parts.push({ kind: small[0] } as Part);
      continue;
    }
    if (OLDER.has(key) || YOUNGER.has(key)) {
      parts.push({ kind: 'age', age: OLDER.has(key) ? 'older' : 'younger' });
      continue;
    }
    if (MAN.has(key) || WOMAN.has(key)) {
      parts.push({ kind: 'gender', gender: MAN.has(key) ? 'm' : 'f' });
      continue;
    }
    // "Boss" sounds like a small word, so people come first.
    if (FILLER.has(key) && !OUTSIDE.has(key)) continue;

    const ending = text.match(ENDINGS)?.[0];
    const stem = ending ? wordFor(keyOf(text.slice(0, -ending.length))) : undefined;
    if (stem) {
      kin(stem, { owns: owns || OWNS.test(ending!), ending });
      continue;
    }
    const typo = nearMiss(key);
    if (typo) kin(typo, { owns });
    else {
      const isOwner = owns || OWNS.test(ending ?? '') || /^(ko|ka|ki|को|का|की)$/.test(next?.text ?? '');
      const isTheirs = last?.kind === 'kin' && last.owns;
      parts.push({ kind: 'unknown', text, blocks: isOwner || isTheirs || OUTSIDE.has(key) });
    }
  }
  // A strange word between two relatives may be one too, so it is not skipped.
  for (const [i, part] of parts.entries()) {
    if (part.kind === 'unknown' && parts[i - 1]?.kind === 'kin' && parts[i + 1]?.kind === 'kin') part.blocks = true;
  }
  return withoutThan(parts);
}

const A_MAN = 'man|boy|male|guy|dude|keta|ketaa|purush|केटा|पुरुष';
const A_WOMAN = 'woman|girl|female|lady|gal|keti|mahila|aimai|केटी|महिला|आइमाई';
const SAYS_WHO = '(?:i am|im|i\'m|as|if i was|if i were|ma|म|for|by|being)';
const isSaid = (who: string) => new RegExp(`(?:^|\\s)${SAYS_WHO}\\s+(?:an?\\s+|the\\s+)?(?:${who})(?=$|[\\s,.?!।])`, 'i');

/** "Older than my mother" only repeats who the age is counted from. */
function withoutThan(parts: Part[]): Part[] {
  const at = parts.findIndex((part) => part.kind === 'than');
  if (at === -1) return parts;
  const end = parts.findIndex((part, i) => i > at && (part.kind === 'kin' || part.kind === 'me'));
  return withoutThan([...parts.slice(0, at), ...parts.slice(end === -1 ? at + 1 : end + 1)]);
}

/** "I am a girl" and "as a man", taken out so they are not read as relatives. */
export function readSpeaker(question: string): { speaker: Gender | null; rest: string } {
  const text = question.replace(/[‘’`´]/g, "'");
  for (const [speaker, who] of [['f', A_WOMAN], ['m', A_MAN]] as const) {
    if (isSaid(who).test(text)) return { speaker, rest: text.replace(isSaid(who), ' ') };
  }
  return { speaker: null, rest: text };
}
