import type { GlossaryEntry, ReviewStatus, SpeakerGender, TermEntry } from '../kinship/index.ts';
import { serializeUrlState } from '../utils/urlState.ts';

const STATUS_LABEL: Record<ReviewStatus, string> = {
  disputed: 'Sources disagree',
  'single-source': 'Few sources',
  inferred: 'Our inference'
};

function Words({ terms }: { terms: TermEntry[] }) {
  return terms.map((term, i) => (
    <span key={term.devanagari} className="glossary-back-word">
      {i > 0 ? 'or ' : ''}
      <span className="devanagari" lang="ne">
        {term.devanagari}
      </span>{' '}
      {term.roman}
    </span>
  ));
}

function CallBack({ entry, speaker }: { entry: GlossaryEntry; speaker: SpeakerGender | null }) {
  const who = speaker ?? (entry.speakerScope === 'both' ? null : entry.speakerScope);
  if (who) return <Words terms={entry.callBacks[who]} />;

  const { m, f } = entry.callBacks;
  const key = (terms: TermEntry[]) => terms.map((t) => t.devanagari).join();
  if (key(m) === key(f)) return <Words terms={m} />;

  return (
    <>
      <span className="glossary-back-line">
        <Words terms={m} /> <span className="glossary-note">to a man</span>
      </span>
      <span className="glossary-back-line">
        <Words terms={f} /> <span className="glossary-note">to a woman</span>
      </span>
    </>
  );
}

export function GlossaryRow({
  entry,
  speaker
}: {
  entry: GlossaryEntry;
  speaker: SpeakerGender | null;
}) {
  const [first] = entry.words;
  const href = `./${serializeUrlState({
    speaker: entry.speakerScope === 'both' ? (speaker ?? entry.chainSpeaker) : entry.speakerScope,
    chain: entry.chain,
    answers: {}
  })}`;

  return (
    <li className="glossary-row" data-entry={entry.id}>
      <div className="glossary-words">
        {entry.words.map((term, i) => (
          <p key={term.id} className="glossary-word">
            <span className="glossary-devanagari" lang="ne">
              {term.devanagari}
            </span>{' '}
            <span className="glossary-roman">{term.roman}</span>
            {entry.words.length > 1 ? (
              <span className="glossary-note"> {i === 0 ? 'if older' : 'if younger'}</span>
            ) : null}
          </p>
        ))}
      </div>

      <div className="glossary-meaning">
        <a className="glossary-link" href={href}>
          {entry.relation}
        </a>
        {speaker === null && entry.speakerScope !== 'both' ? (
          <p className="glossary-detail">
            {entry.speakerScope === 'm' ? 'A man says this' : 'A woman says this'}
          </p>
        ) : null}
        {first.descriptionDevanagari ? (
          <p className="glossary-detail">
            Described as{' '}
            <span className="devanagari" lang="ne">
              {first.descriptionDevanagari}
            </span>{' '}
            {first.descriptionRoman}
          </p>
        ) : null}
        {entry.words.length === 1 && first.variants.length > 0 ? (
          <p className="glossary-detail">
            Also{' '}
            {first.variants.map((v, i) => (
              <span key={`${v.devanagari}-${v.roman}`}>
                {i > 0 ? ', ' : ''}
                <span className="devanagari" lang="ne">
                  {v.devanagari}
                </span>{' '}
                {v.roman}
              </span>
            ))}
          </p>
        ) : null}
        {first.reviewStatus ? (
          <p className="glossary-status">{STATUS_LABEL[first.reviewStatus]}</p>
        ) : null}
      </div>

      <div className="glossary-back">
        <span className="glossary-back-label">They call you</span>
        <CallBack entry={entry} speaker={speaker} />
      </div>
    </li>
  );
}
