// ---------------------------------------------------------------------------
// Shared domain types for the Adaptive Math XAI Playground.
// ---------------------------------------------------------------------------

export type Difficulty = 'Easy' | 'Medium' | 'Hard'

/** A node in the prerequisite skill DAG (drives the mastery heatmap). */
export interface SkillNode {
  id: string
  label: string
  /** Upstream skills that feed into this one. */
  prerequisites: string[]
  /** Layout coordinates in the SVG viewBox (see SkillGraph). */
  x: number
  y: number
}

/** Bayesian Knowledge Tracing parameters for a single skill. */
export interface BktParams {
  /** P(L0) — prior probability the skill is already mastered. */
  pL0: number
  /** P(T) — probability of learning the skill on each opportunity. */
  pT: number
  /** P(S) — probability of slipping (wrong despite mastery). */
  pS: number
  /** P(G) — probability of guessing (right despite non-mastery). */
  pG: number
}

export interface QuestionHints {
  concept: string
  formula: string
  steps: string[]
}

export interface Question {
  id: string
  module: string
  skillId: string
  difficulty: Difficulty
  /** Human-readable prompt, e.g. "Solve for x: 3x - 7 = 14". */
  prompt: string
  /** Numeric solution used for validation. */
  answer: number
  hints: QuestionHints
}

/** A single (possibly hypothetical) student response used to drive the AI. */
export interface Interaction {
  correct: boolean
  timeSec: number
  hintsUsed: number
  /** Self-reported confidence, 0..1. */
  confidence: number
}

export type NextAction = 'increase' | 'maintain' | 'decrease' | 'remediate'

/** One signed driver of the AI's next-step decision (feature importance). */
export interface FeatureContribution {
  key: string
  label: string
  /** Signed percentage contribution, e.g. +40 or -15. */
  value: number
}

export interface Decision {
  action: NextAction
  targetDifficulty: Difficulty
  rationale: string
  features: FeatureContribution[]
  /** Composite 0..1 readiness score behind the decision. */
  readiness: number
  /** Post-response BKT mastery estimate the decision is based on. */
  projectedMastery: number
}
