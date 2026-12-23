import { useEffect, useMemo, useRef, useState } from 'react';
import { ask, type AskReply, type Relation } from './ask/ask.ts';
import { AskAnswer } from './components/AskAnswer.tsx';
import { AskForm } from './components/AskForm.tsx';
import { Header } from './components/Header.tsx';
import { Mascot } from './components/Mascot.tsx';
import { SiteFooter } from './components/SiteFooter.tsx';
import { genderAt, STEPS, type Gender } from './kinship/index.ts';
import { useRouter } from './router.tsx';
import { play } from './utils/sound.ts';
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
      if (reply.kind === 'answer' && reply.about !== 'theirs') context = reply.relations;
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

/** Things worth asking next about the same person. */
function nextQuestions(turn: Turn): string[] {
  const reply = turn.replies.at(-1);
  if (reply?.kind !== 'answer' || reply.about === 'theirs' || reply.rows.length > 1) return [];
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

export function AskPage() {
  const { route, navigate } = useRouter();
  const speaker = useMemo(() => parseUrlState(route.search).state.speaker, [route.search]);
  const [questions, setQuestions] = useState<string[]>(() => {
    const first = new URLSearchParams(route.search).get('q')?.trim();
    return first ? [first.slice(0, 200)] : [];
  });
  const turns = useMemo(() => talk(questions, speaker), [questions, speaker]);
  const lastTurn = useRef<HTMLDivElement>(null);
  const asked = useRef(false);

  function handleAsk(question: string) {
    const all = [...questions, question];
    const turn = talk(all, speaker).at(-1)!;
    const reply = turn.replies.at(-1)!;
    asked.current = true;
    setQuestions(all);
    navigate('ask', askSearch(speaker, sharable(question, turn, speaker)), {
      scrollTop: false,
      replace: true
    });
    play(
      reply.kind === 'answer'
        ? reply.rows.length === 1
          ? { kind: 'word', steps: reply.relations[0]!.chain.length }
          : { kind: 'ask' }
        : { kind: 'oops' }
    );
    // On a phone the keyboard would cover the answer.
    if (window.matchMedia('(pointer: coarse)').matches) {
      (document.activeElement as HTMLElement | null)?.blur();
    }
  }

  function handleSpeakerChange(next: Gender) {
    const query = new URLSearchParams(route.search).get('q') ?? '';
    navigate('ask', askSearch(next, query), { scrollTop: false, replace: true });
  }

  // With a real keyboard the next question can be typed right away. On a phone it would cover the page.
  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return;
    document.querySelector<HTMLInputElement>('.ask-form input')?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (!asked.current) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    lastTurn.current?.scrollIntoView({ block: 'start', behavior: still ? 'auto' : 'smooth' });
  }, [questions]);

  const suggestions = turns.length === 0 ? EXAMPLES : nextQuestions(turns.at(-1)!);

  return (
    <div className="app-shell">
      <a className="skip-link" href="#ask">
        Skip to ask
      </a>
      <Header page="ask" speaker={speaker} onSpeakerChange={handleSpeakerChange} />

      <main id="ask" className="ask container">
        <div className="ask-intro">
          <h1 className="big-line">Just ask</h1>
          <p className="poster-copy">
            Say who they are in English or Nepali. Answers come from Saino’s own dictionary, not AI.
          </p>
        </div>

        <div className="ask-talk" role="log" aria-label="Questions and answers">
          {turns.length === 0 ? (
            <div className="ask-reply">
              <Mascot who="hajurama" mood="happy" />
              <div className="ask-card">
                <p className="ask-title">Who are they to you?</p>
                <p>I’ll tell you what to call them, and what they call you.</p>
              </div>
            </div>
          ) : null}
          {turns.map(({ question, replies }, i) => (
            <div key={i} ref={i === turns.length - 1 ? lastTurn : undefined} className="ask-turn">
              <p className="ask-you">
                <span className="sr-only">You asked: </span>
                {question}
              </p>
              {replies.map((reply, k) => (
                <AskAnswer key={k} reply={reply} />
              ))}
            </div>
          ))}
        </div>

        <div className="ask-bar">
          {suggestions.length > 0 ? (
            <div className="ask-chips" role="group" aria-label="Try asking">
              {suggestions.map((text) => (
                <button key={text} type="button" className="pill-outline" onClick={() => handleAsk(text)}>
                  {text}
                </button>
              ))}
            </div>
          ) : null}
          <AskForm onAsk={handleAsk} />
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
