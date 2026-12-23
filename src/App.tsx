import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  adaptChain,
  MAX_STEPS,
  resolveRelation,
  STEPS,
  type Answer,
  type Answers,
  type Gender,
  type Question,
  type Result,
  type StepId
} from './kinship/index.ts';
import { ChainBar } from './components/ChainBar.tsx';
import { Header } from './components/Header.tsx';
import { IconAlert } from './components/Icons.tsx';
import { ResultStage } from './components/ResultStage.tsx';
import { SiteFooter } from './components/SiteFooter.tsx';
import { StepPicker } from './components/StepPicker.tsx';
import { useRouter } from './router.tsx';
import { play, type Sound } from './utils/sound.ts';
import {
  askSearch,
  parseUrlState,
  pruneAnswersForLength,
  pruneAnswersForSpeakerChange,
  serializeUrlState,
  type AppUrlState
} from './utils/urlState.ts';

function soundFor(result: Result, steps: number, stepsBefore: number): Sound {
  if (steps < stepsBefore) return { kind: 'back' };
  switch (result.kind) {
    case 'resolved':
    case 'self':
      return { kind: 'word', steps };
    case 'question':
      return { kind: 'ask' };
    case 'empty':
      return { kind: 'pop' };
  }
}

export function App() {
  const { route, navigate } = useRouter();
  const { state, linkError } = useMemo(() => parseUrlState(route.search), [route.search]);
  const [focusResultSignal, setFocusResultSignal] = useState(0);

  /** Set by a tap, so opening a link or going back stays quiet. */
  const stepsBeforeTap = useRef<number | null>(null);

  /**
   * The last relative is only being looked at until the user goes inside, so the next tap swaps
   * it instead of building on it. Holds the chain they went inside, if any.
   */
  const [insideOf, setInsideOf] = useState<string | null>(null);
  const isInside = insideOf === state.chain.join('.');
  const base = isInside ? state.chain : state.chain.slice(0, -1);
  const shown = isInside ? undefined : state.chain.at(-1);
  const wentInsideAt = useRef(-Infinity);

  const commitState = useCallback(
    (next: AppUrlState, inside: boolean) => {
      setInsideOf(inside ? next.chain.join('.') : null);
      stepsBeforeTap.current = state.chain.length;
      navigate('builder', serializeUrlState(next), { scrollTop: false });
    },
    [navigate, state.chain.length]
  );

  const handleSpeakerChange = useCallback(
    (nextSpeaker: Gender) => {
      if (state.speaker === nextSpeaker) return;
      const adaptedChain = adaptChain(state.chain, nextSpeaker);
      const step0Flipped = state.chain.length > 0 && adaptedChain[0] !== state.chain[0];
      const nextAnswers = pruneAnswersForSpeakerChange(state.answers, step0Flipped);
      commitState(
        {
          speaker: nextSpeaker,
          chain: adaptedChain,
          answers: nextAnswers
        },
        isInside
      );
    },
    [commitState, isInside, state.answers, state.chain, state.speaker]
  );

  /** One tap shows a relative, another tap on the same one goes inside to build from there. */
  function handleTapStep(step: StepId) {
    if (step === shown) {
      if (state.chain.length >= MAX_STEPS) return;
      setInsideOf(state.chain.join('.'));
      wentInsideAt.current = performance.now();
      // The spouse key goes away once inside, so focus needs somewhere to land.
      if (STEPS[step].group === 'spouse') setFocusResultSignal((n) => n + 1);
      return;
    }
    // Looking first and then double tapping makes three taps. The last one is not a new step.
    const isSpareTap =
      isInside && state.chain.at(-1) === step && performance.now() - wentInsideAt.current < 400;
    if (isSpareTap) return;
    commitState(
      {
        speaker: state.speaker,
        chain: [...base, step],
        answers: pruneAnswersForLength(state.answers, base.length)
      },
      false
    );
  }

  const handleUndo = useCallback(() => {
    if (state.chain.length === 0) return;
    const nextChain = state.chain.slice(0, -1);
    commitState(
      {
        speaker: state.speaker,
        chain: nextChain,
        answers: pruneAnswersForLength(state.answers, nextChain.length)
      },
      true
    );
    if (nextChain.length === 0) setFocusResultSignal((n) => n + 1);
  }, [commitState, state.answers, state.chain, state.speaker]);

  const handleReset = useCallback(() => {
    commitState(
      {
        speaker: state.speaker,
        chain: [],
        answers: {}
      },
      false
    );
    setFocusResultSignal((n) => n + 1);
  }, [commitState, state.speaker]);

  const handleJumpTo = useCallback(
    (length: number) => {
      if (length === state.chain.length) return;
      const nextChain = state.chain.slice(0, length);
      commitState(
        {
          speaker: state.speaker,
          chain: nextChain,
          answers: pruneAnswersForLength(state.answers, nextChain.length)
        },
        true
      );
      setFocusResultSignal((n) => n + 1);
    },
    [commitState, state.answers, state.chain, state.speaker]
  );

  const handleAnswerQuestion = useCallback(
    (question: Question, value: string) => {
      if (question.kind === 'speaker') {
        if (value === 'm' || value === 'f') {
          handleSpeakerChange(value);
          setFocusResultSignal((n) => n + 1);
        }
        return;
      }
      const nextAnswers: Answers = {
        ...state.answers,
        [question.position]: value as Answer
      };
      commitState(
        {
          speaker: state.speaker,
          chain: state.chain,
          answers: nextAnswers
        },
        isInside
      );
      setFocusResultSignal((n) => n + 1);
    },
    [commitState, handleSpeakerChange, isInside, state.answers, state.chain, state.speaker]
  );

  const handleLoadExample = useCallback(
    (chain: StepId[], speakerOverride: Gender | null, answers: Answers = {}) => {
      commitState(
        {
          speaker: state.speaker ?? speakerOverride,
          chain,
          answers
        },
        false
      );
    },
    [commitState, state.speaker]
  );

  const result = resolveRelation(state.chain, state.speaker, state.answers);

  useEffect(() => {
    if (stepsBeforeTap.current === null) return;
    play(soundFor(result, state.chain.length, stepsBeforeTap.current));
    stepsBeforeTap.current = null;
  });

  return (
    <div className="app-shell">
      <a className="skip-link" href="#builder">
        Skip to relation builder
      </a>

      <Header page="builder" speaker={state.speaker} onSpeakerChange={handleSpeakerChange} />

      <main id="builder" className="workspace container">
        {linkError ? (
          <div className="poster-card link-error" role="alert">
            <IconAlert />
            <p>
              <strong>That link is broken.</strong> {linkError} Start a new one below.
            </p>
          </div>
        ) : null}

        <div className="workspace-grid">
          <StepPicker
            base={base}
            shown={shown}
            speaker={state.speaker}
            onTapStep={handleTapStep}
            onUndo={handleUndo}
            onReset={handleReset}
          />

          <ResultStage
            chain={state.chain}
            speaker={state.speaker}
            answers={state.answers}
            result={result}
            focusResultSignal={focusResultSignal}
            trail={<ChainBar chain={state.chain} onJumpTo={handleJumpTo} />}
            onSelectSpeaker={handleSpeakerChange}
            onAnswerQuestion={handleAnswerQuestion}
            onAsk={(question) => navigate('ask', askSearch(state.speaker, question))}
            onLoadExample={handleLoadExample}
          />
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
