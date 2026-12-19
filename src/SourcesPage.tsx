import { Header } from './components/Header.tsx';
import { Mascot, type MascotWho } from './components/Mascot.tsx';
import { SiteFooter } from './components/SiteFooter.tsx';
import { ALSO_READ, SOURCES } from './kinship/index.ts';
import { RouteLink, useRouter } from './router.tsx';
import { parseUrlState, serializeUrlState } from './utils/urlState.ts';

/** What each source says for one relation that looked like a disagreement and was not. */
const PHUPU_CHILDREN: { word: string; roman: string; who: string }[] = [
  {
    word: 'दाइ, भाइ, दिदी, बहिनी',
    roman: 'dai, bhai, didi, bahini',
    who: 'The everyday words. Van Driem, Matthews, Encyclopedia.com, Bamsawali, Omniglot, Nepalgo, Nepalansh, Sinha, NepalaYak, Learn Nepali, Coco’s Nepal and The Kathmandu Post.'
  },
  {
    word: 'भानिज दाइ, भान्दाइ, भान्जी दिदी',
    roman: 'bhanij dai, bhandai, bhanji didi',
    who: 'Omniglot and Rana. Bhanij means a sister’s child, which is who they are to your father.'
  },
  {
    word: 'बाहुन दाजु, बाहुन दिदी',
    roman: 'bahun daju, bahun didi',
    who: 'Gautam, for Nepali-speaking Bhutanese families. Some of them say bhanje or bhan instead.'
  },
  {
    word: 'फुपूको छोरा, फुपूकी छोरी',
    roman: 'phupuko chhora, phupuki chhori',
    who: 'Naatri, Nepalansh and ImNepal. For describing them to someone else.'
  },
  {
    word: 'सोल्टी, सोल्टिनी',
    roman: 'solti, soltini',
    who: 'NepaliSabda, Sirjana and Turner, in communities such as Tamang and Gurung, where cousins on this side could marry.'
  }
];

function SourceList({
  id,
  title,
  who,
  sources
}: {
  id: string;
  title: string;
  who: MascotWho;
  sources: readonly { title: string; by: string; url: string; use: string }[];
}) {
  return (
    <section className="glossary-section" aria-labelledby={id}>
      <div className="glossary-top">
        <h2 id={id} className="section-title">
          {title}
        </h2>
        <Mascot who={who} mood="idle" />
      </div>
      <ul className="poster-card source-list">
        {sources.map((source) => (
          <li key={source.url}>
            <a href={source.url} target="_blank" rel="noreferrer">
              {source.title}
            </a>
            <p className="source-by">{source.by}</p>
            <p>{source.use}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function SourcesPage() {
  const { route } = useRouter();
  const { speaker } = parseUrlState(route.search).state;

  return (
    <div className="app-shell">
      <a className="skip-link" href="#sources">
        Skip to sources
      </a>
      <Header page="sources" speaker={speaker} />

      <main id="sources" className="dictionary sources container">
        <h1 className="big-line">Where the words come from</h1>
        <p className="poster-copy">
          We compared each word across these pages and wrote the explanations ourselves. No Nepali
          speaker has approved the list yet, and your family may say something else.
        </p>

        <SourceList id="checked" title="Checked against" who="hajurbuba" sources={Object.values(SOURCES)} />
        <SourceList id="also" title="Also read" who="bhanji" sources={ALSO_READ} />

        <section className="glossary-section" aria-labelledby="phupu-children">
          <div className="glossary-top">
            <h2 id="phupu-children" className="section-title">
              A phupu’s children, up close
            </h2>
            <Mascot who="maiju" mood="idle" />
          </div>
          <div className="poster-card">
            <p>
              Your father’s sister’s children have more than one right word. Most
              people call them brother or sister, and no page here says that is wrong. The other words
              are more exact, or belong to some communities.
            </p>
            <ul className="source-list">
              {PHUPU_CHILDREN.map(({ word, roman, who }) => (
                <li key={roman}>
                  <p>
                    <strong className="source-word" lang="ne">
                      {word}
                    </strong>{' '}
                    {roman}
                  </p>
                  <p className="source-by">{who}</p>
                </li>
              ))}
            </ul>
            <RouteLink
              className="pill-outline"
              page="builder"
              search={serializeUrlState({ speaker, chain: ['buba', 'didi', 'chhori'], answers: {} })}
            >
              See it in the builder
            </RouteLink>
          </div>
        </section>

        <section className="glossary-section" aria-labelledby="notes">
          <h2 id="notes" className="section-title">
            What the notes mean
          </h2>
          <ul className="poster-card source-list">
            <li>
              <strong>Sources disagree</strong>
              <p>
                Careful sources still give different words for the same person. We show the most
                common one first. When the Nepal Academy dictionary and most others agree, there is
                no warning, and the other words are under “Also said”.
              </p>
            </li>
            <li>
              <strong>Few sources</strong>
              <p>Only one page lists this word.</p>
            </li>
            <li>
              <strong>Our inference</strong>
              <p>No page lists it directly. We worked it out from a related word.</p>
            </li>
          </ul>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
