import { useCallback, useEffect, useState } from 'react';
import {
  adaptChainForSpeaker,
  resolveRelation,
  type DisambiguationAnswers,
  type QuestionKind,
  type SpeakerGender,
  type StepId
} from './kinship/index.ts';
import { ChainBar } from './components/ChainBar.tsx';
import { Header } from './components/Header.tsx';
import { ResultStage } from './components/ResultStage.tsx';
import { StepPicker } from './components/StepPicker.tsx';
import { parseUrlState, serializeUrlState, type AppUrlState } from './utils/urlState.ts';

function readInitialState(): AppUrlState {
  if (typeof window === 'undefined') {
    return { speaker: null, chain: [], answers: {} };
  }
  return parseUrlState(window.location.search);
}

export function App() {
  const [state, setState] = useState<AppUrlState>(readInitialState);

  const commitState = useCallback((next: AppUrlState) => {
    setState(next);
    const nextSearch = serializeUrlState(next);
    const targetUrl = `${window.location.pathname}${nextSearch}${window.location.hash}`;
    const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (targetUrl !== currentUrl) {
      window.history.pushState(next, '', targetUrl);
    }
  }, []);

  useEffect(() => {
    function handlePopState() {
      setState(parseUrlState(window.location.search));
    }
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleSpeakerChange = useCallback(
    (nextSpeaker: SpeakerGender) => {
      const adaptedChain = adaptChainForSpeaker(state.chain, nextSpeaker);
      commitState({
        speaker: nextSpeaker,
        chain: adaptedChain,
        answers: {}
      });
    },
    [commitState, state.chain]
  );

  const handleAddStep = useCallback(
    (step: StepId) => {
      commitState({
        speaker: state.speaker,
        chain: [...state.chain, step],
        answers: {}
      });
    },
    [commitState, state.chain, state.speaker]
  );

  const handleUndo = useCallback(() => {
    if (state.chain.length === 0) return;
    commitState({
      speaker: state.speaker,
      chain: state.chain.slice(0, -1),
      answers: {}
    });
  }, [commitState, state.chain, state.speaker]);

  const handleReset = useCallback(() => {
    commitState({
      speaker: state.speaker,
      chain: [],
      answers: {}
    });
  }, [commitState, state.speaker]);

  const handleJumpTo = useCallback(
    (length: number) => {
      if (length === state.chain.length) return;
      commitState({
        speaker: state.speaker,
        chain: state.chain.slice(0, length),
        answers: {}
      });
    },
    [commitState, state.chain, state.speaker]
  );

  const handleAnswerQuestion = useCallback(
    (kind: QuestionKind, value: string) => {
      if (kind === 'speaker' && (value === 'm' || value === 'f')) {
        handleSpeakerChange(value);
        return;
      }
      const nextAnswers: DisambiguationAnswers = { ...state.answers };
      if (kind === 'relativeAge' && (value === 'older' || value === 'younger')) {
        nextAnswers.relativeAge = value;
      } else if (
        kind === 'selfOrSibling' &&
        (value === 'self' || value === 'older' || value === 'younger')
      ) {
        nextAnswers.selfOrSibling = value;
      } else if (
        kind === 'parentBranch' &&
        (value === 'same' || value === 'older' || value === 'younger')
      ) {
        nextAnswers.parentBranch = value;
      }
      commitState({
        speaker: state.speaker,
        chain: state.chain,
        answers: nextAnswers
      });
    },
    [commitState, handleSpeakerChange, state.answers, state.chain, state.speaker]
  );

  const handleLoadExample = useCallback(
    (chain: StepId[], speaker: SpeakerGender, answers: DisambiguationAnswers = {}) => {
      commitState({
        speaker: state.speaker ?? speaker,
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

      <Header
        speaker={state.speaker}
        onSpeakerChange={handleSpeakerChange}
        onBrandClick={handleReset}
      />

      <main id="builder" className="workspace container">
        <div className="workspace-grid">
          <div className="builder-column">
            <ChainBar
              chain={state.chain}
              onUndo={handleUndo}
              onReset={handleReset}
              onJumpTo={handleJumpTo}
            />
            <StepPicker
              chain={state.chain}
              speaker={state.speaker}
              onAddStep={handleAddStep}
            />
          </div>

          <ResultStage
            chain={state.chain}
            speaker={state.speaker}
            answers={state.answers}
            result={result}
            onSelectSpeaker={handleSpeakerChange}
            onAnswerQuestion={handleAnswerQuestion}
            onLoadExample={handleLoadExample}
          />
        </div>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <p>
            Saino covers standard Khas-Nepali usage. Household words vary by family and region.
          </p>
          <p>Words are drafted from public references and awaiting review by Nepali speakers.</p>
        </div>
      </footer>
    </div>
  );
}
