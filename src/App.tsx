import { useCallback, useEffect, useState } from 'react';
import {
  adaptChainForSpeaker,
  MAX_UI_STEPS,
  resolveRelation,
  type DisambiguationAnswers,
  type QuestionKind,
  type SpeakerGender,
  type StepId
} from './kinship/index.ts';
import { ChainBar } from './components/ChainBar.tsx';
import { Header } from './components/Header.tsx';
import { IconAlert } from './components/Icons.tsx';
import { ResultStage } from './components/ResultStage.tsx';
import { SiteFooter } from './components/SiteFooter.tsx';
import { StepPicker } from './components/StepPicker.tsx';
import {
  parseUrlState,
  pruneAnswersForLength,
  pruneAnswersForSpeakerChange,
  serializeUrlState,
  type AppUrlState
} from './utils/urlState.ts';

function readInitialUrl() {
  if (typeof window === 'undefined') {
    return {
      state: { speaker: null, chain: [], answers: {} } as AppUrlState,
      linkError: null as string | null
    };
  }
  return parseUrlState(window.location.search);
}

export function App() {
  const initial = readInitialUrl();
  const [state, setState] = useState<AppUrlState>(initial.state);
  const [linkError, setLinkError] = useState<string | null>(initial.linkError);
  const [focusResultSignal, setFocusResultSignal] = useState(0);

  const commitState = useCallback((next: AppUrlState) => {
    setState(next);
    setLinkError(null);
    const nextSearch = serializeUrlState(next);
    const targetUrl = `${window.location.pathname}${nextSearch}${window.location.hash}`;
    const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (targetUrl !== currentUrl) {
      window.history.pushState(next, '', targetUrl);
    }
  }, []);

  useEffect(() => {
    function handlePopState() {
      const parsed = parseUrlState(window.location.search);
      setState(parsed.state);
      setLinkError(parsed.linkError);
    }
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleSpeakerChange = useCallback(
    (nextSpeaker: SpeakerGender) => {
      if (state.speaker === nextSpeaker) return;
      const adaptedChain = adaptChainForSpeaker(state.chain, nextSpeaker);
      const step0Flipped =
        state.chain.length > 0 && adaptedChain[0] !== state.chain[0];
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
      // These taps remove the button that was tapped, so focus moves to the answer instead.
      if (nextChain.length >= MAX_UI_STEPS || step === 'shriman' || step === 'shrimati') {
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
    (questionKey: string, kind: QuestionKind, value: string) => {
      if (kind === 'speaker' && (value === 'm' || value === 'f')) {
        handleSpeakerChange(value);
        setFocusResultSignal((n) => n + 1);
        return;
      }
      const nextAnswers: DisambiguationAnswers = {
        ...state.answers,
        [questionKey]: value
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
    (
      chain: StepId[],
      speakerOverride: SpeakerGender | null,
      answers: DisambiguationAnswers = {}
    ) => {
      commitState({
        speaker: state.speaker ?? speakerOverride,
        chain,
        answers
      });
    },
    [commitState, state.speaker]
  );

  const result = resolveRelation(state.chain, state.speaker, state.answers);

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
