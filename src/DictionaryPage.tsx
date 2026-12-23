import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { ask } from './ask/ask.ts';
import { AskAnswer } from './components/AskAnswer.tsx';
import { Header } from './components/Header.tsx';
import { GlossaryRow } from './components/GlossaryRow.tsx';
import { Ledge, Mascot, type MascotWho } from './components/Mascot.tsx';
import { You } from './components/You.tsx';
import { SiteFooter } from './components/SiteFooter.tsx';
import {
  buildGlossary,
  isGlossaryWord,
  searchGlossary,
  type Gender,
  type SectionId
} from './kinship/index.ts';
import { useRouter } from './router.tsx';
import { askSearch, parseUrlState } from './utils/urlState.ts';

const GLOSSARY = buildGlossary();

/** Who leans on each list. */
const SECTION_CAST: Record<SectionId, MascotWho> = {
  home: 'ama',
  grandparents: 'hajurbuba',
  father: 'thulobuba',
  mother: 'saniama',
  cousins: 'dai',
  siblings: 'bahini',
  grandchildren: 'nati',
  spouse: 'jijuama',
  wife: 'buhari',
  husband: 'jwain'
};

export function DictionaryPage() {
  const { route, navigate } = useRouter();
  const speaker = useMemo(() => parseUrlState(route.search).state.speaker, [route.search]);
  const [query, setQuery] = useState(() => (new URLSearchParams(route.search).get('q') ?? '').slice(0, 200));
  const inputRef = useRef<HTMLInputElement>(null);
  const search = useDeferredValue(query.trim());

  // Keeps the search in the address, so it can be shared and Back returns to it. Waits for a pause,
  // since Safari refuses too many address changes in a row.
  const wanted = askSearch(speaker, query.trim());
  useEffect(() => {
    if (wanted === askSearch(speaker, new URLSearchParams(route.search).get('q') ?? '')) return;
    const timer = window.setTimeout(
      () => navigate('dictionary', wanted, { scrollTop: false, replace: true }),
      300
    );
    return () => window.clearTimeout(timer);
  }, [navigate, route.search, speaker, wanted]);

  function handleSpeakerChange(next: Gender | null) {
    navigate('dictionary', askSearch(next, query.trim()), { scrollTop: false, replace: true });
  }

  const forSpeaker = GLOSSARY.map((section) => ({
    ...section,
    entries: section.entries.filter(
      (entry) => speaker === null || !entry.speaker || entry.speaker === speaker
    )
  }));
  const sections = search === '' ? forSpeaker : searchGlossary(forSpeaker, search);

  // "My mother's elder brother's wife" is a question, so it gets an answer above the list.
  const asked = useMemo(() => {
    if (!search.includes(' ') || isGlossaryWord(GLOSSARY, search)) return undefined;
    const [reply] = ask(search, speaker);
    return reply?.kind === 'answer' ? reply : undefined;
  }, [search, speaker]);

  const count = sections.reduce((sum, section) => sum + section.entries.length, 0);
  const audience = speaker === null ? '' : speaker === 'm' ? ' for a man' : ' for a woman';

  return (
    <div className="app-shell">
      <a className="skip-link" href="#dictionary">
        Skip to dictionary
      </a>
      <Header page="dictionary" speaker={speaker} onSpeakerChange={handleSpeakerChange} />

      <main id="dictionary" className="dictionary container">
        <div className="dictionary-intro">
          <div>
            <h1 className="big-line">What to call everyone</h1>
            <p className="poster-copy">
              Every relation Saino knows, and what each person calls you back. Tap a relation to see
              why that word is used.
            </p>
          </div>
          <You speaker={speaker} />
        </div>

        <div className="dictionary-search">
          <label htmlFor="dictionary-query">Search</label>
          <p className="dictionary-count" role="status">
            {asked && count === 0 ? '1 answer' : `${count} ${count === 1 ? 'relation' : 'relations'}`}
            {audience}
            {speaker !== null ? (
              <>
                {'. '}
                <button type="button" className="text-btn" onClick={() => handleSpeakerChange(null)}>
                  Show all
                </button>
              </>
            ) : null}
          </p>
          <input
            id="dictionary-query"
            ref={inputRef}
            type="search"
            autoComplete="off"
            spellCheck={false}
            maxLength={200}
            placeholder="uncle, phupu, my mother’s brother…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>

        {asked ? (
          <div className="dictionary-ask">
            <AskAnswer reply={asked} />
          </div>
        ) : null}

        {sections.length === 0 && !asked ? (
          <div className="dictionary-empty">
            <Ledge who="hajurbuba" mood="oops" />
            <p className="big-line">Nobody here</p>
            <p className="poster-copy">
              No relation matches “{search}”{audience}. Try the English word, or describe them, such as
              “my father’s sister’s son”.
            </p>
            <button type="button" className="pill-primary" onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
            >
              Clear search
            </button>
          </div>
        ) : (
          <>
            {search === '' ? (
              <nav className="dictionary-jump" aria-label="Sections">
                {sections.map((section) => (
                  <a key={section.id} className="pill-outline" href={`#${section.id}`}>
                    {section.title}
                  </a>
                ))}
              </nav>
            ) : null}
            {sections.map((section) => (
              <section key={section.id} id={section.id} className="glossary-section">
                <div className="glossary-top">
                  <h2 className="section-title">{section.title}</h2>
                  <Mascot who={SECTION_CAST[section.id]} mood="idle" />
                </div>
                <ul className="poster-card glossary-list">
                  {section.entries.map((entry) => (
                    <GlossaryRow key={entry.id} entry={entry} speaker={speaker} />
                  ))}
                </ul>
              </section>
            ))}
          </>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
