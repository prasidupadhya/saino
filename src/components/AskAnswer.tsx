import type { ReactNode, SyntheticEvent } from 'react';
import type { Topic } from '../ask/chat.ts';
import type { Road } from '../ask/read.ts';
import { callBacksFor, type AskReply, type AskRow } from '../ask/ask.ts';
import { describeChains } from '../ask/describe.ts';
import { genderAt, type ReviewStatus, type Term } from '../kinship/index.ts';
import { castFor } from './castFor.ts';
import { IconChevronRight } from './Icons.tsx';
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

function who(row: AskRow): MascotWho {
  const { chain, speaker } = row.open;
  return castFor(row.result.chain, genderAt(chain, speaker ?? 'm'), row.result.term.roman);
}

function titleOf({ about, caller, person: said, road, relations }: Answered): string {
  // "Stepmother" was read as mother with a note. In a longer chain the note is enough.
  const isAlone = road && relations[0]!.pieces.length === 1;
  const person = isAlone ? `${road === 'step' ? 'step' : 'ex-'}${said}` : said;
  if (about === 'theirs') return `What your ${caller} calls ${person}`;
  if (about === 'who') return `Who calls you ${person}`;
  return about === 'back' ? `What your ${person} calls you` : `Your ${person}`;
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

/** How the word is used out loud, when that differs from the word itself. */
function SayIt({ term, reply: { about, caller } }: { term: Term; reply: Answered }) {
  const { description } = term;
  if (!term.address && !description) return null;
  return (
    <p>
      {about === 'back' ? (
        <>
          To your face they say <SpokenWords term={term} whose="your" />.
        </>
      ) : (
        <>
          To their face, say <SpokenWords term={term} than={about === 'theirs' ? `your ${caller}` : 'you'} />.
        </>
      )}
      {description ? (
        <>
          {' '}
          To tell others who {about === 'back' ? 'you' : 'they'} are, the word is{' '}
          <strong lang="ne">{description.devanagari}</strong> {description.roman}.
        </>
      ) : null}
    </p>
  );
}

function CallsYou({ row }: { row: AskRow }) {
  const back = callBacksFor(row);
  if (back.length === 0) return null;
  return (
    <p>
      They call you{' '}
      {back.map(({ term, lines }, i) => (
        <span key={term.devanagari}>
          {i > 0 ? ' or ' : ''}
          <strong lang="ne">{term.devanagari}</strong> {term.roman}
          {lines[0]?.when ? ` if ${lines[0].when}` : ''}
        </span>
      ))}
      .
    </p>
  );
}

/** Why it is this word, and how else people say it. */
function Reason({ term, about }: { term: Term; about: Answered['about'] }) {
  const variants = term.variants ?? [];
  // Reasons are written for the one who speaks, and here that is somebody else.
  const isTheirWord = about === 'back' || about === 'theirs';
  const label = term.relationLabel.charAt(0).toLowerCase() + term.relationLabel.slice(1);
  return (
    <>
      <p>{isTheirWord ? `${about === 'back' ? 'You are' : 'That is'} their ${label}.` : term.reason}</p>
      {variants.length > 0 ? (
        <p>
          Also said:{' '}
          {variants.map((variant, i) => (
            <span key={`${variant.devanagari}-${variant.roman}`}>
              {i > 0 ? ', ' : ''}
              <strong lang="ne">{variant.devanagari}</strong> {variant.roman}
              {variant.note ? ` (${variant.note})` : ''}
            </span>
          ))}
        </p>
      ) : null}
      {term.reviewNote ? <p className="ask-note">{term.reviewNote}</p> : null}
    </>
  );
}

/** Opens under the line that was tapped, so nobody has to leave the talk. */
function Fold({ className, head, children }: { className: string; head: ReactNode; children: ReactNode }) {
  function handleToggle({ currentTarget }: SyntheticEvent<HTMLDetailsElement>) {
    if (!currentTarget.open) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    currentTarget.scrollIntoView({ block: 'nearest', behavior: still ? 'auto' : 'smooth' });
  }
  return (
    <details className={className} onToggle={handleToggle}>
      <summary>{head}</summary>
      <div className="ask-why">{children}</div>
    </details>
  );
}

function OneWord({ reply, row }: { reply: Answered; row: AskRow }) {
  const { term } = row;
  return (
    <>
      <p className="ask-title">{titleOf(reply)}</p>
      <p>
        <Word row={row} />
      </p>
      <SayIt term={term} reply={reply} />
      {reply.about === 'call' ? <CallsYou row={row} /> : null}
      {term.reviewStatus ? <p className="ask-note">{STATUS[term.reviewStatus]}</p> : null}
      <Fold
        className="ask-fold"
        head={
          <span className="pill-outline">
            See why <IconChevronRight />
          </span>
        }
      >
        <Reason term={term} about={reply.about} />
      </Fold>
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
        {rows.map((row) => (
          <li key={row.term.id + row.term.devanagari}>
            <Fold
              className="ask-fold-row"
              head={
                <span className="ask-row">
                  <Word row={row} />
                  <Lines row={row} whose={about === 'theirs' ? 'their ' : ''} isSame={isSame} />
                  <IconChevronRight />
                </span>
              }
            >
              <SayIt term={row.term} reply={reply} />
              {about === 'call' || about === 'who' ? <CallsYou row={row} /> : null}
              <Reason term={row.term} about={about} />
            </Fold>
          </li>
        ))}
      </ul>
    </>
  );
}

/** People who are not family are called by their age, as in shops and on buses. */
const BY_AGE: [string, string, string][] = [
  ['दाइ, दिदी', 'dai, didi', 'A little older than you'],
  ['भाइ, बहिनी', 'bhai, bahini', 'Younger than you'],
  ['अंकल, आन्टी', 'uncle, aunty', 'About your parents’ age'],
  ['हजुरबुबा, हजुरआमा', 'hajurbuba, hajurama', 'About your grandparents’ age']
];

const ByAge = () => (
  <ul className="ask-rows">
    {BY_AGE.map(([nepali, roman, who]) => (
      <li key={roman} className="ask-row">
        <span className="ask-word">
          <span lang="ne">{nepali}</span> <span className="ask-roman">{roman}</span>
        </span>
        <span className="ask-lines">{who}</span>
      </li>
    ))}
  </ul>
);

interface Said {
  title: ReactNode;
  text: ReactNode;
  mood?: MascotMood;
  /** The man and woman join their hands above the card. */
  namaste?: boolean;
  more?: ReactNode;
}

const Hello = ({ children }: { children: string }) => (
  <span className="ask-hello">
    <span lang="ne">{children}</span>
  </span>
);

const TALK: Record<Topic, Said> = {
  hello: {
    title: <Hello>नमस्ते!</Hello>,
    text: 'Namaste! Who do you want to know about? Try “my father’s sister”.',
    namaste: true
  },
  how: {
    title: <span lang="ne">सन्चै छु!</span>,
    text: 'Sanchai chhu, I’m well. How is your family? Ask me what to call any of them.',
    mood: 'happy'
  },
  thanks: { title: 'Any time!', text: 'Anyone else in the family you want to know about?', mood: 'cheer' },
  bye: {
    title: <Hello>नमस्ते!</Hello>,
    text: 'See you soon. Say namaste to your family for me.',
    namaste: true
  },
  who: {
    title: 'I’m Saino',
    text: 'साइनो means how two people are related. I’m not AI. I know the Nepali family words and the rules behind them.',
    mood: 'happy'
  },
  help: {
    title: 'Tell me who they are',
    text: 'Say it your way, in English or Nepali: “my mother’s brother’s wife”, “phupu ko chhora”, “what does my mama call me” or “who calls me kaka”. Then keep going with “his son”.',
    mood: 'happy'
  },
  maker: {
    title: 'Saino is free and open source',
    text: 'It was made so nobody has to guess what to call a relative.',
    mood: 'happy'
  },
  praise: { title: 'Thank you!', text: 'That’s kind. Who shall we look up next?', mood: 'cheer' },
  fine: { title: 'All right!', text: 'Who do you want to know about next?', mood: 'happy' }
};

/** What to say when it is not about one relative, and what to try instead. */
function talk(reply: Exclude<AskReply, Answered>): Said {
  switch (reply.kind) {
    case 'chat':
      return TALK[reply.topic];
    case 'outside':
      return {
        title: 'Not on the family tree, so go by age',
        text: 'People outside the family have no fixed word. Most Nepalis pick one like this:',
        mood: 'happy',
        more: <ByAge />
      };
    case 'off-topic':
      return {
        title: 'I only know family',
        text: 'But I know that well. Ask about anyone in yours, like “my sister’s husband”.',
        mood: 'oops'
      };
    case 'nobody':
      return {
        title: `Nobody calls a ${reply.speaker === 'm' ? 'man' : 'woman'} ${reply.word}`,
        text: `That word is only for a ${reply.speaker === 'm' ? 'woman' : 'man'}.`,
        mood: 'oops'
      };
    case 'self':
      return { title: 'That’s you', text: 'That goes around the family and comes back to you.', mood: 'happy' };
    case 'unknown':
      return {
        title: `I don’t know “${reply.word}”`,
        text: 'I only know family. Try words like mother, brother, uncle, mama or phupu.',
        mood: 'oops'
      };
    case 'who':
      return { title: 'Whose?', text: 'Start with “my”, such as “my sister’s husband”.', mood: 'oops' };
    case 'no-fit':
      return {
        title: 'No source lists a word for that',
        text: 'They only list a man’s wife and a woman’s husband. Going by age is safe: दाइ dai or दिदी didi if older than you, भाइ bhai or बहिनी bahini if younger.',
        mood: 'oops'
      };
    case 'too-long':
      return {
        title: 'That’s too far for me',
        text: 'I can follow up to 8 steps. Try fewer relatives at a time.',
        mood: 'oops'
      };
    case 'empty':
      return {
        title: 'Who are they to you?',
        text: 'Tell me like you would tell a friend: “my father’s sister’s daughter”.',
        mood: 'happy'
      };
  }
}

const ROAD: Record<Road, ReactNode> = {
  step: (
    <>
      Step family gets the same words. To explain, add <strong lang="ne">सौतेनी</strong> sauteni, which means step.
    </>
  ),
  former: (
    <>
      To say it is over, add <strong lang="ne">पूर्व</strong> purba, which means former.
    </>
  )
};

/** The man and woman with joined hands, standing on the card. */
export function Greeting({ children }: { children: ReactNode }) {
  return (
    <div className="ask-greeting">
      <div className="ask-pair">
        <Mascot who="man" mood="namaste" />
        <Mascot who="woman" mood="namaste" />
      </div>
      <div className="ask-card" data-kind="chat">
        {children}
      </div>
    </div>
  );
}

export function AskAnswer({ reply }: { reply: AskReply }) {
  let face: MascotWho = 'hajurama';
  let mood: MascotMood = 'idle';
  let body: ReactNode;
  if (reply.kind === 'answer') {
    const [row] = reply.rows;
    const isOne = reply.rows.length === 1;
    // One relative can say who they are. A list of them needs grandmother to explain.
    const isOnePerson = describeChains(reply.relations.map(({ chain }) => chain)).length === 1;
    if (isOne || (reply.about === 'back' && isOnePerson)) {
      face = who(row!);
      mood = 'happy';
    }
    body = (
      <>
        {isOne ? <OneWord reply={reply} row={row!} /> : <ManyWords reply={reply} />}
        {reply.road ? <p className="ask-note">{ROAD[reply.road]}</p> : null}
      </>
    );
  } else {
    const said = talk(reply);
    mood = said.mood ?? 'idle';
    body = (
      <>
        <p className="ask-title">{said.title}</p>
        <p>{said.text}</p>
        {said.more}
      </>
    );
    if (said.namaste) return <Greeting>{body}</Greeting>;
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
