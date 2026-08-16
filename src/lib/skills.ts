import type { BktParams, SkillNode } from './types'

// Prerequisite DAG for the "Linear Equations" module — a clean progression
// with a single side-branch (Distributive) that rejoins at Multi-Step:
//
//        Basic Operations
//              |
//        One-Step Equations
//              |
//        Two-Step Equations
//           |        \
//           |     Distributive Property
//           |        /
//        Multi-Step Equations
//
// Coordinates are in a 340 x 310 SVG viewBox (see SkillGraph.tsx).
export const SKILLS: SkillNode[] = [
  { id: 'basic', label: 'Basic Operations', prerequisites: [], x: 170, y: 32 },
  { id: 'one_step', label: 'One-Step Equations', prerequisites: ['basic'], x: 170, y: 96 },
  { id: 'two_step', label: 'Two-Step Equations', prerequisites: ['one_step'], x: 170, y: 160 },
  {
    id: 'distributive',
    label: 'Distributive Property',
    prerequisites: ['two_step'],
    x: 266,
    y: 214,
  },
  {
    id: 'multi_step',
    label: 'Multi-Step Equations',
    prerequisites: ['two_step', 'distributive'],
    x: 150,
    y: 262,
  },
]

/**
 * Pedagogical ordering used for adaptive routing. The heatmap above shows the
 * prerequisite structure; sequencing steps along this linear order so the
 * student always moves exactly one level at a time (no skips, no odd jumps).
 */
export const SKILL_SEQUENCE = [
  'basic',
  'one_step',
  'two_step',
  'distributive',
  'multi_step',
] as const

export const SKILL_BY_ID: Record<string, SkillNode> = Object.fromEntries(
  SKILLS.map((s) => [s.id, s]),
)

/**
 * Per-skill BKT parameters. Foundational skills start with a higher prior and
 * learn faster; advanced skills start low and are slipperier — so the heatmap
 * begins mostly red/amber and greens up as the student demonstrates fluency.
 */
export const BKT_PARAMS: Record<string, BktParams> = {
  basic: { pL0: 0.7, pT: 0.2, pS: 0.08, pG: 0.25 },
  one_step: { pL0: 0.45, pT: 0.18, pS: 0.1, pG: 0.22 },
  distributive: { pL0: 0.3, pT: 0.16, pS: 0.12, pG: 0.2 },
  two_step: { pL0: 0.28, pT: 0.15, pS: 0.12, pG: 0.2 },
  multi_step: { pL0: 0.18, pT: 0.13, pS: 0.14, pG: 0.18 },
}

/** Initial mastery map seeded from each skill's prior P(L0). */
export function initialMastery(): Record<string, number> {
  return Object.fromEntries(SKILLS.map((s) => [s.id, BKT_PARAMS[s.id].pL0]))
}

/** DAG edges (from -> to) derived from prerequisites, for drawing. */
export const SKILL_EDGES: { from: string; to: string }[] = SKILLS.flatMap((s) =>
  s.prerequisites.map((p) => ({ from: p, to: s.id })),
)

/** All transitive prerequisites (ancestors) of a skill, nearest first. */
export function transitivePrereqs(skillId: string): string[] {
  const out: string[] = []
  const visit = (id: string) => {
    for (const p of SKILL_BY_ID[id].prerequisites) {
      if (!out.includes(p)) {
        out.push(p)
        visit(p)
      }
    }
  }
  visit(skillId)
  return out
}

/** Skills that directly require the given skill (its downstream dependents). */
export function dependents(skillId: string): string[] {
  return SKILLS.filter((s) => s.prerequisites.includes(skillId)).map((s) => s.id)
}

/** Mastery at/above which a skill counts as "fluent" (green band cutoff). */
export const MASTERY_THRESHOLD = 0.8
