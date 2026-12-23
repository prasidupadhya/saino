import type { ReactNode } from 'react';
import { callBacksFor, type AskReply, type AskRow } from '../ask/ask.ts';
import { genderAt, type ReviewStatus } from '../kinship/index.ts';
import { RouteLink } from '../router.tsx';
import { serializeUrlState } from '../utils/urlState.ts';
import { castFor } from './castFor.ts';
import { Mascot, type MascotMood, type MascotWho } from './Mascot.tsx';
import { SpokenWords } from './SpokenWords.tsx';

type Answered = Extract<AskReply, { kind: 'answer' }>;

const upperFirst = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

const STATUS: Record<ReviewStatus, string> = {
  disputed: 'Sources disagree on this one.',
  'single-source': 'Few sources list this one.',
  inferred: 'No source lists this one, so we worked it out.'
};

function Word({ row }: { row: AskRow }) {
  return (
    <span className="ask-word">
      <span lang="ne">{row.term.devanagari}</span>{' '}
      <span className="ask-roman">{row.term.roman}</span>
    </span>
  );
}

function linkFor({ open }: AskRow): string {
  return serializeUrlState(open);
}

function who(row: AskRow): MascotWho {
  const { chain, speaker } = row.open;
  return castFor(row.result.chain, genderAt(chain, speaker ?? 'm'), row.result.term.roman);
}

function titleOf({ about, caller, person }: Answered): string {
  if (about === 'theirs') return `What your ${caller} calls ${person}`;
  // "Parent's brother or parent's sister's husband" is nobody's way to say uncle.
  const isVague = /\b(parent|sibling|child|spouse)\b| or /.test(person);
  if (about === 'back') return isVague ? 'What they call you' : `What your ${person} calls you`;
  return isVague ? 'It depends who you mean' : `Your ${person}`;
}

/** `who` is left out when every row is about the same person, and only the condition differs. */
function Lines({ row, whose, isSame }: { row: AskRow; whose: string; isSame: boolean }) {
  const shown = row.lines.slice(0, 3);
  return (
    <span className="ask-lines">
      {shown.map(({ who: name, when }) => (
        <span key={`${name}-${when ?? ''}`}>
          {isSame && when ? `If ${when}` : `${upperFirst(whose + name)}${when ? `, if ${when}` : ''}`}
        </span>
      ))}
      {row.lines.length > shown.length ? <span>and {row.lines.length - shown.length} more</span> : null}
    </span>
  );
}

function OneWord({ reply, row }: { reply: Answered; row: AskRow }) {
  const { term } = row;
  const describe = term.description;
  const back = reply.about === 'call' ? callBacksFor(row) : [];
  return (
    <>
      <p className="ask-title">{titleOf(reply)}</p>
      <p>
        <Word row={row} />
      </p>
      {term.address || describe ? (
        <p>
          Say <SpokenWords term={term} /> to their face.
          {describe ? (
            <>
              {' '}
              To tell others who they are, say <strong lang="ne">{describe.devanagari}</strong>{' '}
              {describe.roman}.
            </>
          ) : null}
        </p>
      ) : null}
      {back.length > 0 ? (
        <p>
          They call you{' '}
          {back.map(({ term: word, lines }, i) => (
            <span key={word.devanagari}>
              {i > 0 ? ' or ' : ''}
              <strong lang="ne">{word.devanagari}</strong> {word.roman}
              {lines[0]?.when ? ` if ${lines[0].when}` : ''}
            </span>
          ))}
          .
        </p>
      ) : null}
      {term.reviewStatus ? <p className="ask-note">{STATUS[term.reviewStatus]}</p> : null}
      {reply.about === 'theirs' ? null : (
        <RouteLink className="pill-outline ask-open" page="builder" search={linkFor(row)}>
          See why
        </RouteLink>
      )}
    </>
  );
}

function ManyWords({ reply }: { reply: Answered }) {
  const { about, rows } = reply;
  const isSame = new Set(rows.flatMap((row) => row.lines.map((line) => line.who))).size === 1;
  return (
    <>
      <p className="ask-title">{titleOf(reply)}</p>
      <ul className="ask-rows">
        {rows.map((row) => {
          const content = (
            <>
              <Word row={row} />
              <Lines row={row} whose={about === 'theirs' ? 'their ' : ''} isSame={isSame} />
            </>
          );
          return (
            <li key={row.term.id + row.term.devanagari}>
              {about === 'theirs' ? (
                <span className="ask-row">{content}</span>
              ) : (
                <RouteLink className="ask-row" page="builder" search={linkFor(row)}>
                  {content}
                </RouteLink>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}

/** What to say when there is no answer, and what to try instead. */
function sorry(reply: Exclude<AskReply, Answered>): { title: string; text: ReactNode } {
  switch (reply.kind) {
    case 'self':
      return { title: 'That’s you', text: 'That goes around the family and comes back to you.' };
    case 'unknown':
      return {
        title: `I don’t know “${reply.word}”`,
        text: 'I only know family. Try words like mother, brother, uncle, mama or phupu.'
      };
    case 'who':
      return { title: 'Whose?', text: 'Start with “my”, such as “my sister’s husband”.' };
    case 'no-fit':
      return {
        title: 'I have no word for that',
        text: 'The sources I use only list a man’s wife and a woman’s husband.'
      };
    case 'too-long':
      return { title: 'That’s too far for me', text: 'Try fewer relatives at a time. I can follow up to 8 steps.' };
    case 'empty':
      return {
        title: 'Who are they to you?',
        text: 'Tell me like you would tell a friend: “my father’s sister’s daughter”.'
      };
  }
}

export function AskAnswer({ reply }: { reply: AskReply }) {
  let face: MascotWho = 'hajurama';
  let mood: MascotMood = 'idle';
  let body: ReactNode;
  if (reply.kind === 'answer') {
    const [row] = reply.rows;
    const isOne = reply.rows.length === 1;
    // One relative can say who they are. A list of them needs grandmother to explain.
    if (isOne || (reply.about === 'back' && !reply.person.includes(' or '))) {
      face = who(row!);
      mood = 'happy';
    }
    body = isOne ? <OneWord reply={reply} row={row!} /> : <ManyWords reply={reply} />;
  } else {
    const { title, text } = sorry(reply);
    mood = reply.kind === 'self' || reply.kind === 'empty' ? 'happy' : 'oops';
    body = (
      <>
        <p className="ask-title">{title}</p>
        <p>{text}</p>
      </>
    );
  }
  return (
    <div className="ask-reply">
      <Mascot who={face} mood={mood} />
      <div className="ask-card" data-kind={reply.kind}>
        {body}
      </div>
    </div>
  );
}
