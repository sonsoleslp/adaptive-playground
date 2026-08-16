import { bktUpdate, clamp01, EXPECTED_TIME } from './bkt'
import { BKT_PARAMS, SKILL_SEQUENCE } from './skills'
import { DIFFICULTY_ORDER, QUESTIONS } from './questions'
import type {
  Decision,
  Difficulty,
  FeatureContribution,
  Interaction,
  NextAction,
  Question,
} from './types'

const round = (x: number): number => Math.round(x)

function bumpDifficulty(d: Difficulty, delta: number): Difficulty {
  const i = DIFFICULTY_ORDER.indexOf(d)
  const j = Math.min(DIFFICULTY_ORDER.length - 1, Math.max(0, i + delta))
  return DIFFICULTY_ORDER[j]
}

export interface DecisionInput {
  difficulty: Difficulty
  /** Committed BKT mastery for the active skill (before this response). */
  priorMastery: number
  /** Blended recent accuracy (0..1), already folding in this interaction. */
  accuracy: number
  interaction: Interaction
  skillId: string
}

/**
 * Compute the signed feature contributions that drive the AI's next decision.
 * Each is expressed as a percentage in a bounded range so the bar chart reads
 * like the spec example (+40% Accuracy, +25% Time, -15% Hints, +10% Confidence).
 */
export function computeFeatures(input: DecisionInput): FeatureContribution[] {
  const { difficulty, accuracy, interaction } = input
  const expected = EXPECTED_TIME[difficulty]

  // Accuracy: dominant driver, centered at 50%.
  const accuracyC = round((accuracy - 0.5) * 80) // -40..+40

  // Time on task: faster than budget is positive, slower is negative.
  const fastness = clamp01((expected - interaction.timeSec) / expected + 0.5) * 2 - 1 // -1..1
  const timeC = round(fastness * 25) // -25..+25

  // Hint usage: each hint erodes the independence signal.
  const hintC = -round((Math.min(interaction.hintsUsed, 3) / 3) * 20) // 0..-20

  // Self-reported confidence, centered at 50%.
  const confidenceC = round((interaction.confidence - 0.5) * 40) // -20..+20

  return [
    { key: 'accuracy', label: 'Accuracy', value: accuracyC },
    { key: 'time', label: 'Time on Task', value: timeC },
    { key: 'hints', label: 'Hint Usage', value: hintC },
    { key: 'confidence', label: 'Confidence', value: confidenceC },
  ]
}

function readinessFrom(features: FeatureContribution[], projectedMastery: number): number {
  const featureSum = features.reduce((acc, f) => acc + f.value, 0) // roughly -105..+105
  // Blend the behavioral signal with the model's mastery estimate.
  return clamp01(0.55 * projectedMastery + 0.45 * (0.5 + featureSum / 170))
}

function chooseAction(projectedMastery: number, readiness: number): NextAction {
  if (projectedMastery >= 0.8 && readiness >= 0.68) return 'increase'
  if (projectedMastery < 0.3 && readiness < 0.4) return 'remediate'
  if (projectedMastery < 0.5 || readiness < 0.38) return 'decrease'
  return 'maintain'
}

function targetFor(action: NextAction, current: Difficulty): Difficulty {
  switch (action) {
    case 'increase':
      return bumpDifficulty(current, +1)
    case 'decrease':
      return bumpDifficulty(current, -1)
    case 'remediate':
      return 'Easy'
    case 'maintain':
      return current
  }
}

function rationaleFor(
  action: NextAction,
  target: Difficulty,
  input: DecisionInput,
  projectedMastery: number,
): string {
  const accPct = round(input.accuracy * 100)
  const confPct = round(input.interaction.confidence * 100)
  const masteryPct = round(projectedMastery * 100)
  const fast = input.interaction.timeSec <= EXPECTED_TIME[input.difficulty]
  const hints = input.interaction.hintsUsed

  switch (action) {
    case 'increase':
      return `Increasing difficulty to '${target}'. Rationale: High accuracy (${accPct}%) paired with strong confidence (${confPct}%) and ${
        fast ? 'quick' : 'steady'
      } solve times pushes P(mastery) to ${masteryPct}% — a signal of concept fluency.`
    case 'maintain':
      return `Holding difficulty at '${target}'. Rationale: Performance is solid, but P(mastery) (${masteryPct}%) hasn't cleared the fluency bar${
        hints > 0 ? ` and ${hints} hint${hints > 1 ? 's were' : ' was'} used` : ''
      }; more practice here consolidates the skill.`
    case 'decrease':
      return `Stepping difficulty back to '${target}'. Rationale: ${
        input.interaction.correct
          ? 'Slow, hint-assisted work'
          : 'An incorrect response'
      } lowered P(mastery) to ${masteryPct}%; easier items rebuild momentum before advancing.`
    case 'remediate':
      return `Remediating prerequisite skills at '${target}'. Rationale: Low P(mastery) (${masteryPct}%) with weak confidence (${confPct}%) points to a foundational gap; routing back to fundamentals first.`
  }
}

/** Full decision: features + readiness + action + rationale for the inspector. */
export function decide(input: DecisionInput): Decision {
  const params = BKT_PARAMS[input.skillId]
  const projectedMastery = bktUpdate(input.priorMastery, input.interaction.correct, params)
  const features = computeFeatures(input)
  const readiness = readinessFrom(features, projectedMastery)
  const action = chooseAction(projectedMastery, readiness)
  const targetDifficulty = targetFor(action, input.difficulty)
  const rationale = rationaleFor(action, targetDifficulty, input, projectedMastery)
  return { action, targetDifficulty, rationale, features, readiness, projectedMastery }
}

/** Prefer an unseen question for a skill; fall back to any of its items (never null if the skill has ≥2 questions besides `excludeId`, else may repeat). */
function questionForSkill(skillId: string, askedIds: string[], excludeId: string): Question | null {
  const others = QUESTIONS.filter((q) => q.skillId === skillId && q.id !== excludeId)
  if (others.length === 0) return null
  const unseen = others.filter((q) => !askedIds.includes(q.id))
  return unseen[0] ?? others[0]
}

/**
 * Pick the next question by stepping along the fixed pedagogical SKILL_SEQUENCE
 * (Basic → One-Step → Two-Step → Distributive → Multi-Step). Movement is always
 * gradual and never skips or wraps around:
 *   - increase:            the NEXT skill; at the top, stay on it.
 *   - decrease / remediate: the PREVIOUS skill (exactly one level down); at the
 *                           bottom (Basic), stay on it. Stepping one level at a
 *                           time never skips a rung or teleports top→bottom.
 *   - maintain:            another item on the same skill.
 */
export function pickNextQuestion(
  current: Question,
  decision: Decision,
  mastery: Record<string, number>,
  askedIds: string[],
): Question {
  const seq = SKILL_SEQUENCE as readonly string[]
  const idx = Math.max(0, seq.indexOf(current.skillId))
  const serve = (skillId: string) => questionForSkill(skillId, askedIds, current.id)

  switch (decision.action) {
    case 'increase': {
      // Advance exactly one level; keep going only if a level has no servable
      // item. At the top of the sequence, stay put (never wrap to the start).
      for (let i = idx + 1; i < seq.length; i++) {
        const q = serve(seq[i])
        if (q) return q
      }
      const stay = serve(current.skillId)
      if (stay) return stay
      break
    }
    case 'decrease':
    case 'remediate': {
      // Step back exactly one level (nearest earlier servable skill); at the
      // bottom, stay put. One level at a time — never skip a mastered rung.
      for (let i = idx - 1; i >= 0; i--) {
        const q = serve(seq[i])
        if (q) return q
      }
      const stay = serve(current.skillId)
      if (stay) return stay
      break
    }
    case 'maintain':
      break
  }

  // maintain / fallback: another item on the same skill first, then — only if
  // the current skill is exhausted — any unseen item (never a hard wrap-around).
  const stay = serve(current.skillId)
  if (stay) return stay
  const anyUnseen = QUESTIONS.filter((q) => q.id !== current.id && !askedIds.includes(q.id))
  if (anyUnseen.length > 0) return anyUnseen[0]
  return QUESTIONS.find((q) => q.id !== current.id) ?? QUESTIONS[0]
}

/** Blend recent history accuracy with the current response for the accuracy feature. */
export function blendedAccuracy(
  recentCorrect: boolean[],
  currentCorrect: boolean,
): number {
  const recent = recentCorrect.slice(-3)
  const history = recent.length > 0 ? recent.filter(Boolean).length / recent.length : 0.5
  return clamp01(0.5 * history + 0.5 * (currentCorrect ? 1 : 0))
}
