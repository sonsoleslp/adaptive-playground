import type { BktParams, Difficulty } from './types'

/** Clamp a probability into the open-ish unit interval. */
export const clamp01 = (x: number): number => Math.min(1, Math.max(0, x))

/**
 * Bayesian Knowledge Tracing update.
 *
 * 1. Bayesian posterior of mastery given the observed response:
 *      correct:   P(L|c)  = P(L)(1-S) / [ P(L)(1-S) + (1-P(L))G ]
 *      incorrect: P(L|~c) = P(L)S     / [ P(L)S     + (1-P(L))(1-G) ]
 * 2. Apply the learning transition:
 *      P(L') = P(L|obs) + (1 - P(L|obs)) * T
 *
 * Returns the updated P(mastery).
 */
export function bktUpdate(prior: number, correct: boolean, p: BktParams): number {
  const { pS, pG, pT } = p
  const L = clamp01(prior)
  let posterior: number
  if (correct) {
    const num = L * (1 - pS)
    posterior = num / (num + (1 - L) * pG)
  } else {
    const num = L * pS
    posterior = num / (num + (1 - L) * (1 - pG))
  }
  return clamp01(posterior + (1 - posterior) * pT)
}

export type MasteryBand = 'low' | 'mid' | 'high'

/** Map a mastery probability to a band (Red < 0.5, Yellow 0.5–0.8, Green > 0.8). */
export function masteryBand(p: number): MasteryBand {
  if (p < 0.5) return 'low'
  if (p <= 0.8) return 'mid'
  return 'high'
}

export const BAND_COLOR: Record<MasteryBand, string> = {
  low: '#ef4444',
  mid: '#f59e0b',
  high: '#22c55e',
}

export const BAND_LABEL: Record<MasteryBand, string> = {
  low: 'Not mastered',
  mid: 'Developing',
  high: 'Mastered',
}

/** Solve-time budget (seconds) per difficulty tier, used for the time feature. */
export const EXPECTED_TIME: Record<Difficulty, number> = {
  Easy: 20,
  Medium: 35,
  Hard: 55,
}
