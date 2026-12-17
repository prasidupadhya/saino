import { useDeferredValue, useState } from 'react';
import { Header } from './components/Header.tsx';
import { GlossaryRow } from './components/GlossaryRow.tsx';
import { SiteFooter } from './components/SiteFooter.tsx';
import { buildGlossary, matchesGlossaryQuery, type SpeakerGender } from './kinship/index.ts';
import { parseUrlState, serializeUrlState } from './utils/urlState.ts';

const GLOSSARY = buildGlossary();

export function DictionaryPage() {
  const [speaker, setSpeaker] = useState(() => parseUrlState(window.location.search).state.speaker);
  const [query, setQuery] = useState('');
  const search = useDeferredValue(query.trim());

  function handleSpeakerChange(next: SpeakerGender) {
    setSpeaker(next);
    const params = serializeUrlState({ speaker: next, chain: [], answers: {} });
    window.history.replaceState(null, '', `${window.location.pathname}${params}`);
  }

  const sections = GLOSSARY.map((section) => ({
    ...section,
    entries: section.entries.filter(
      (entry) =>
        (speaker === null || entry.speakerScope === 'both' || entry.speakerScope === speaker) &&
        (search === '' || matchesGlossaryQuery(entry, search))
    )
  })).filter((section) => section.entries.length > 0);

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
          <h1 className="dictionary-title">What to call everyone</h1>
          <p className="status-copy">
            Every relation Saino knows, and what each person calls you back. Tap a relation to see
            why that word is used.
          </p>
        </div>

        <div className="dictionary-search">
          <label htmlFor="dictionary-query">Search</label>
          <input
            id="dictionary-query"
            type="search"
            autoComplete="off"
            spellCheck={false}
            placeholder="uncle, phupu, मामा…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <p className="dictionary-count" role="status">
            {count} {count === 1 ? 'relation' : 'relations'}
            {audience}
          </p>
        </div>

        {sections.length === 0 ? (
          <div className="dictionary-empty">
            <p>
              No relation matches “{search}”{audience}. Try the English word, or build the relation
              step by step.
            </p>
            <button type="button" className="action-pill" onClick={() => setQuery('')}>
              Clear search
            </button>
          </div>
        ) : (
          <>
            {search === '' ? (
              <nav className="dictionary-jump" aria-label="Sections">
                {sections.map((section) => (
                  <a key={section.id} className="action-pill" href={`#${section.id}`}>
                    {section.title}
                  </a>
                ))}
              </nav>
            ) : null}
            {sections.map((section) => (
              <section key={section.id} id={section.id} className="glossary-section">
                <h2 className="glossary-heading">{section.title}</h2>
                <ul className="glossary-list">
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
