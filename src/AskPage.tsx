import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ask, type AskReply, type Relation } from './ask/ask.ts';
import { Greeting } from './components/AskAnswer.tsx';
import { AskForm } from './components/AskForm.tsx';
import { AskReplies } from './components/AskReplies.tsx';
import { Header } from './components/Header.tsx';
import { IconTrash } from './components/Icons.tsx';
import { genderAt, STEPS, type Gender } from './kinship/index.ts';
import { useRouter } from './router.tsx';
import { fitScreen } from './utils/fitScreen.ts';
import { play, type Sound } from './utils/sound.ts';
import { askSearch, parseUrlState } from './utils/urlState.ts';

const EXAMPLES = [
  'My mother’s elder brother’s wife',
  'fupu ko chhora lai ke bhanne?',
  'What does my mama call me?',
  'आमाको दिदीको श्रीमान्'
];

interface Turn {
  question: string;
  replies: AskReply[];
}

/** Answers every question again, so switching between man and woman updates the whole talk. */
function talk(questions: readonly string[], speaker: Gender | null): Turn[] {
  let context: Relation[] = [];
  return questions.map((question) => {
    const replies = ask(question, speaker, context);
    for (const reply of replies) {
      if (reply.kind === 'answer' && (reply.about === 'call' || reply.about === 'back')) context = reply.relations;
    }
    return { question, replies };
  });
}

/** "Her husband" means nothing in a shared link, so the address spells the whole relation out. */
function sharable(question: string, turn: Turn, speaker: Gender | null): string {
  const reply = turn.replies.at(-1);
  if (reply?.kind !== 'answer' || ask(question, speaker).at(-1)?.kind === 'answer') return question;
  return reply.about === 'back' ? `What does my ${reply.person} call me?` : `my ${reply.person}`;
}

function soundOf(reply: AskReply): Sound {
  if (reply.kind === 'answer') {
    return reply.rows.length === 1 ? { kind: 'word', steps: reply.relations[0]!.chain.length } : { kind: 'ask' };
  }
  return { kind: ['chat', 'outside', 'self'].includes(reply.kind) ? 'ask' : 'oops' };
}

/** Things worth asking next about the same person. */
function nextQuestions(turn: Turn): string[] {
  const reply = turn.replies.at(-1);
  if (reply?.kind !== 'answer' || (reply.about !== 'call' && reply.about !== 'back') || reply.rows.length > 1) return [];
  const { chain, speaker } = reply.relations[0]!;
  const isWoman = genderAt(chain, speaker) === 'f';
  const their = isWoman ? 'Her' : 'His';
  const isSpouse = STEPS[chain.at(-1)!].group === 'spouse';
  return [
    reply.about === 'call' ? `What ${isWoman ? 'does she' : 'does he'} call me?` : '',
    isSpouse ? '' : `${their} ${isWoman ? 'husband' : 'wife'}`,
    `${their} son`,
    `${their} mother`
  ].filter(Boolean);
}

/** The talk so far, kept in this tab only, for coming back from another page or after a refresh. It goes when the tab does. */
interface Kept {
  questions: string[];
  /** The `q` each question had in the address. */
  queries: string[];
  top?: number;
}

const KEY = 'saino_ask';

function readKept(): Kept | undefined {
  try {
    const kept = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as Kept | null;
    const isList = (list: unknown) => Array.isArray(list) && list.every((text) => typeof text === 'string');
    return isList(kept?.questions) && isList(kept?.queries) ? kept! : undefined;
  } catch {
    return undefined;
  }
}

function keep(kept: Kept) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(kept));
  } catch {
    // Storage is off: the talk lasts until the page is left.
  }
}

/** Picks the talk up where it was. A question asked on another page joins the end of it. */
function start(search: string, isAgain: boolean): Kept & { old: number } {
  const query = new URLSearchParams(search).get('q')?.trim().slice(0, 200);
  const { questions, queries, top } = (isAgain ? undefined : readKept()) ?? { questions: [], queries: [] };
  const isKnown = !query || queries.includes(query);
  return {
    questions: isKnown ? questions : [...questions, query],
    queries: isKnown ? queries : [...queries, query],
    top: isKnown ? top : undefined,
    old: questions.length
  };
}

export function AskPage() {
  const { route, navigate } = useRouter();
  const speaker = useMemo(() => parseUrlState(route.search).state.speaker, [route.search]);
  const [first] = useState(() => start(route.search, route.isAgain ?? false));
  const [{ questions, queries }, setTalk] = useState<Kept>(first);
  const turns = useMemo(() => talk(questions, speaker), [questions, speaker]);
  const shell = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const lastTurn = useRef<HTMLDivElement>(null);
  const asked = useRef(false);

  useEffect(() => fitScreen(shell.current!), []);

  // With a real keyboard the next question can be typed right away. On a phone it would cover the page.
  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return;
    document.querySelector<HTMLInputElement>('.ask-form input')?.focus({ preventScroll: true });
  }, []);

  /** The newest question goes to the top when its answer is long, and rests above the box when it is short. */
  function showLast() {
    const box = scroller.current;
    const turn = lastTurn.current;
    if (!box || !turn) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const top = box.scrollTop + turn.getBoundingClientRect().top - box.getBoundingClientRect().top - 16;
    box.scrollTo({ top, behavior: still || turns.length === 1 ? 'auto' : 'smooth' });
  }

  useLayoutEffect(() => {
    if (first.top !== undefined && questions.length === first.old) scroller.current!.scrollTop = first.top;
    else showLast();
    keep({ questions, queries });
    const box = scroller.current!;
    return () => keep({ questions, queries, top: box.scrollTop });
  }, [questions]);

  function handleAsk(question: string) {
    const all = [...questions, question];
    const query = sharable(question, talk(all, speaker).at(-1)!, speaker);
    asked.current = true;
    setTalk({ questions: all, queries: [...queries, query] });
    navigate('ask', askSearch(speaker, query), {
      scrollTop: false,
      replace: true
    });
    play({ kind: 'tap' });
    // On a phone the keyboard would cover the answer.
    if (window.matchMedia('(pointer: coarse)').matches) {
      (document.activeElement as HTMLElement | null)?.blur();
    }
  }

  function handleReveal(turn: Turn) {
    showLast();
    if (asked.current) play(soundOf(turn.replies.at(-1)!));
  }

  /** The same as picking Ask in the menu again: an empty page, and nothing kept in the tab. */
  function handleClear() {
    play({ kind: 'back' });
    navigate('ask', askSearch(speaker, ''), { restart: true, replace: true });
  }

  function handleSpeakerChange(next: Gender) {
    const query = new URLSearchParams(route.search).get('q') ?? '';
    navigate('ask', askSearch(next, query), { scrollTop: false, replace: true });
  }

  const isStart = turns.length === 0;
  const next = isStart ? [] : nextQuestions(turns.at(-1)!);
  const suggestions = next.length > 0 ? next : EXAMPLES.filter((text) => !questions.includes(text));
  const chips = (
    <div className="ask-chips" role="group" aria-label="Try asking">
      {suggestions.map((text) => (
        <button key={text} type="button" className="pill-outline" onClick={() => handleAsk(text)}>
          {text}
        </button>
      ))}
    </div>
  );

  return (
    <div ref={shell} className="app-shell ask-shell">
      <a className="skip-link" href="#ask">
        Skip to ask
      </a>
      <Header page="ask" speaker={speaker} onSpeakerChange={handleSpeakerChange} />

      <main id="ask" className="ask" data-start={isStart}>
        <div ref={scroller} className="ask-scroll" tabIndex={-1}>
          <h1 className={isStart ? 'big-line' : 'sr-only'}>Just ask</h1>
          <div className="ask-talk" role="log" aria-label="Questions and answers">
            {isStart ? (
              <Greeting>
                <p className="ask-title">
                  <span className="ask-hello" lang="ne">
                    नमस्ते!
                  </span>
                </p>
                <p>Who are they to you? Tell me in English or Nepali, and I’ll tell you what to call them.</p>
              </Greeting>
            ) : null}
            {turns.map((turn, i) => {
              const isLatest = i === turns.length - 1;
              return (
                <div key={i} ref={isLatest ? lastTurn : undefined} className="ask-turn">
                  <p className="ask-you">
                    <span className="sr-only">You asked: </span>
                    {turn.question}
                  </p>
                  <AskReplies
                    replies={turn.replies}
                    isNew={i >= first.old}
                    isLatest={isLatest}
                    onReveal={() => handleReveal(turn)}
                  />
                </div>
              );
            })}
          </div>
          {isStart ? chips : null}
        </div>
        <div className="ask-bar">
          {isStart ? null : chips}
          <div className="ask-line">
            {isStart ? null : (
              <button type="button" className="ask-clear" aria-label="Clear chat" title="Clear chat" onClick={handleClear}>
                <IconTrash />
                <span aria-hidden="true">Clear chat</span>
              </button>
            )}
            <AskForm onAsk={handleAsk} hint={isStart ? undefined : 'my sister’s son'} />
          </div>
        </div>
      </main>
    </div>
  );
}
