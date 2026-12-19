import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  adaptChain,
  MAX_STEPS,
  resolveRelation,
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
    case 'uncovered':
      return { kind: 'oops' };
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

  const commitState = useCallback(
    (next: AppUrlState) => {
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
      commitState({
        speaker: nextSpeaker,
        chain: adaptedChain,
        answers: nextAnswers
      });
    },
    [commitState, state.answers, state.chain, state.speaker]
  );

  const handleAddStep = useCallback(
    (step: StepId) => {
      const nextChain = [...state.chain, step];
      commitState({
        speaker: state.speaker,
        chain: nextChain,
        answers: pruneAnswersForLength(state.answers, nextChain.length)
      });
      if (nextChain.length >= MAX_STEPS || step === 'shriman' || step === 'shrimati') {
        setFocusResultSignal((n) => n + 1);
      }
    },
    [commitState, state.answers, state.chain, state.speaker]
  );

  const handleUndo = useCallback(() => {
    if (state.chain.length === 0) return;
    const nextChain = state.chain.slice(0, -1);
    commitState({
      speaker: state.speaker,
      chain: nextChain,
      answers: pruneAnswersForLength(state.answers, nextChain.length)
    });
    if (nextChain.length === 0) setFocusResultSignal((n) => n + 1);
  }, [commitState, state.answers, state.chain, state.speaker]);

  const handleReset = useCallback(() => {
    commitState({
      speaker: state.speaker,
      chain: [],
      answers: {}
    });
    setFocusResultSignal((n) => n + 1);
  }, [commitState, state.speaker]);

  const handleJumpTo = useCallback(
    (length: number) => {
      if (length === state.chain.length) return;
      const nextChain = state.chain.slice(0, length);
      commitState({
        speaker: state.speaker,
        chain: nextChain,
        answers: pruneAnswersForLength(state.answers, nextChain.length)
      });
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
      commitState({
        speaker: state.speaker,
        chain: state.chain,
        answers: nextAnswers
      });
      setFocusResultSignal((n) => n + 1);
    },
    [commitState, handleSpeakerChange, state.answers, state.chain, state.speaker]
  );

  const handleLoadExample = useCallback(
    (chain: StepId[], speakerOverride: Gender | null, answers: Answers = {}) => {
      commitState({
        speaker: state.speaker ?? speakerOverride,
        chain,
        answers
      });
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
            chain={state.chain}
            speaker={state.speaker}
            onAddStep={handleAddStep}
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
            onLoadExample={handleLoadExample}
          />
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
