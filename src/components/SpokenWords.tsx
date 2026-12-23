import type { SpokenWord, Term } from '../kinship/index.ts';

interface Props {
  term: Term;
  whose?: 'their' | 'your';
  /** Who does the talking, for words that go by age. */
  than?: string;
}

/** Words you can say to someone's face: "बाबु babu, भाइ bhai or their name". */
export function SpokenWords({ term, whose = 'their', than = 'you' }: Props) {
  // The other person is named once: "didi if older than you or bahini if younger".
  const firstAge = (when: string) => (whose === 'your' ? `you are ${when}` : `${when} than ${than}`);
  const words: readonly SpokenWord[] = term.address ?? [term];
  const parts = words.map((word, i) => (
    <span key={word.devanagari}>
      <strong lang="ne">{word.devanagari}</strong> {word.roman}
      {word.when ? ` if ${i === 0 ? firstAge(word.when) : word.when}` : null}
    </span>
  ));
  if (term.byName) parts.push(<span key="name">{whose} name</span>);

  return parts.map((part, i) => [
    i === 0 ? '' : i === parts.length - 1 ? ' or ' : ', ',
    part
  ]);
}
