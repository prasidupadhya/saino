import {
  adaptChain,
  STEPS,
  type Gender,
  type GlossaryEntry,
  type ReviewStatus,
  type Term
} from '../kinship/index.ts';
import { RouteLink } from '../router.tsx';
import { serializeUrlState } from '../utils/urlState.ts';
import { SpokenWords } from './SpokenWords.tsx';

const STATUS_LABEL: Record<ReviewStatus, string> = {
  disputed: 'Sources disagree',
  'single-source': 'Few sources',
  inferred: 'Our inference'
};

function Words({ terms }: { terms: Term[] }) {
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

function CallBack({ entry, speaker }: { entry: GlossaryEntry; speaker: Gender | null }) {
  const who = speaker ?? entry.speaker ?? null;
  if (who) return <Words terms={entry.callBacks[who]} />;

  const { m, f } = entry.callBacks;
  const key = (terms: Term[]) => terms.map((t) => t.devanagari).join();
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
  speaker: Gender | null;
}) {
  const [first] = entry.words;
  // Only a husband or wife has to know who is asking. Everyone else opens without picking for them.
  const startsWithSpouse = STEPS[entry.chain[0]!].group === 'spouse';
  const linkSpeaker = entry.speaker ?? speaker ?? (startsWithSpouse ? 'm' : null);
  const linkChain = linkSpeaker ? adaptChain(entry.chain, linkSpeaker) : entry.chain;
  const linkSearch = serializeUrlState({
    speaker: linkSpeaker,
    chain: linkChain,
    answers: {}
  });
  const variants = first.variants ?? [];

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
        <RouteLink className="glossary-link" page="builder" search={linkSearch}>
          {entry.relation}
        </RouteLink>
        {speaker === null && entry.speaker ? (
          <p className="glossary-detail">
            {entry.speaker === 'm' ? 'A man says this' : 'A woman says this'}
          </p>
        ) : null}
        {first.address ? (
          <p className="glossary-detail">
            To their face <SpokenWords term={first} />
          </p>
        ) : null}
        {first.description ? (
          <p className="glossary-detail">
            Described as{' '}
            <span className="devanagari" lang="ne">
              {first.description.devanagari}
            </span>{' '}
            {first.description.roman}
          </p>
        ) : null}
        {entry.words.length === 1 && variants.length > 0 ? (
          <p className="glossary-detail">
            Also{' '}
            {variants.map((v, i) => (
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
