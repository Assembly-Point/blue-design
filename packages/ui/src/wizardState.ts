// Guided step wizard, pure state. No DOM: the component (next task) renders from this state.
// A step is "answered" once it has a value, or "skipped" when the user passes an optional step.
// Progress counts both, so a finished wizard reads 100% whatever the user chose.

export interface WizardStep {
  id: string;
  /** A required step must be answered before the wizard moves past it. */
  required?: boolean;
}

export interface WizardState {
  readonly steps: readonly WizardStep[];
  /** Index of the step on screen, 0 based. */
  readonly current: number;
  readonly answers: Readonly<Record<string, unknown>>;
  readonly skipped: readonly string[];
}

export interface WizardMove {
  state: WizardState;
  /** True when the move was refused; the state is returned unchanged. */
  refused: boolean;
}

export interface WizardProgress {
  done: number;
  total: number;
}

export function createWizard(steps: readonly WizardStep[]): WizardState {
  return { steps, current: 0, answers: {}, skipped: [] };
}

function refuse(state: WizardState): WizardMove {
  return { state, refused: true };
}

function accept(state: WizardState): WizardMove {
  return { state, refused: false };
}

function isDone(state: WizardState, id: string): boolean {
  return state.answers[id] !== undefined || state.skipped.includes(id);
}

/** A step index is reachable when every required step before it is answered. */
function unansweredRequiredBefore(state: WizardState, index: number): boolean {
  return state.steps
    .slice(0, index)
    .some((step) => step.required && state.answers[step.id] === undefined);
}

export function answerStep(state: WizardState, id: string, value: unknown): WizardState {
  const answers = { ...state.answers, [id]: value };
  const skipped = state.skipped.filter((s) => s !== id);
  return { ...state, answers, skipped };
}

/** Passes an optional step without an answer and moves on (stays put on the last step). */
export function skipStep(state: WizardState): WizardMove {
  const step = state.steps[state.current];
  if (!step || step.required) return refuse(state);
  const skipped = [...state.skipped.filter((s) => s !== step.id), step.id];
  const current = Math.min(state.current + 1, state.steps.length - 1);
  return accept({ ...state, skipped, current });
}

export function nextStep(state: WizardState): WizardMove {
  const step = state.steps[state.current];
  if (!step) return refuse(state);
  if (step.required && state.answers[step.id] === undefined) return refuse(state);
  if (state.current >= state.steps.length - 1) return refuse(state);
  return accept({ ...state, current: state.current + 1 });
}

export function backStep(state: WizardState): WizardMove {
  if (state.current <= 0) return refuse(state);
  return accept({ ...state, current: state.current - 1 });
}

/**
 * Moves to any step. Going back or to a finished step always works; going forward is refused
 * while a required step before the target has no answer.
 */
export function jumpToStep(state: WizardState, index: number): WizardMove {
  if (!Number.isInteger(index) || index < 0 || index >= state.steps.length) return refuse(state);
  if (index > state.current && unansweredRequiredBefore(state, index)) return refuse(state);
  return accept({ ...state, current: index });
}

/** Back to step 1. Answers and skips stay unless `clearAnswers` is asked for. */
export function resetWizard(
  state: WizardState,
  options: { clearAnswers?: boolean } = {},
): WizardState {
  if (options.clearAnswers) return { ...state, current: 0, answers: {}, skipped: [] };
  return { ...state, current: 0 };
}

export function wizardProgress(state: WizardState): WizardProgress {
  const total = state.steps.length;
  const done = state.steps.filter((step) => isDone(state, step.id)).length;
  return { done, total };
}
