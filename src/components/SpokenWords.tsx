import type { Term } from '../kinship/index.ts';

/** Words you can say to someone's face: "बाबु babu, भाइ bhai or their name". */
export function SpokenWords({ term, whose = 'their' }: { term: Term; whose?: 'their' | 'your' }) {
  const parts = (term.address ?? [term]).map((word) => (
    <span key={word.devanagari}>
      <strong lang="ne">{word.devanagari}</strong> {word.roman}
    </span>
  ));
  if (term.byName) parts.push(<span key="name">{whose} name</span>);

  return parts.map((part, i) => [
    i === 0 ? '' : i === parts.length - 1 ? ' or ' : ', ',
    part
  ]);
}
