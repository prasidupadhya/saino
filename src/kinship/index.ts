export type {
  CallBackResult,
  DisambiguationAnswers,
  DisambiguationOption,
  DisambiguationQuestion,
  QuestionKind,
  ResolutionResult,
  ReviewStatus,
  SourceKey,
  SpeakerGender,
  StepDef,
  StepGroup,
  StepId,
  TermEntry,
  TermVariant
} from './types.ts';

export {
  adaptChainForSpeaker,
  describeChainEnglish,
  formatChainNepali,
  formatChainRoman,
  getAvailableNextSteps,
  getCurrentNodeGender,
  isStepId,
  isValidChainForSpeaker,
  MAX_UI_STEPS,
  STEP_LIST,
  STEPS_BY_ID
} from './steps.ts';

export { buildCousinTerm, getAllReviewableTerms, TERMS } from './terms.ts';
export { invertChain, makeQuestionKey, reduceChain } from './reduce.ts';
export { resolveRelation } from './resolve.ts';
export {
  buildGlossary,
  getCallBackTerms,
  matchesGlossaryQuery,
  type GlossaryEntry,
  type GlossarySection
} from './glossary.ts';
