# Adaptive Math XAI Playground

A single-screen, fully client-side app that demonstrates **Explainable AI (XAI)** in an
adaptive math tutor. A student solves linear-equation problems on the left; on the right, a
**glass-box "XAI Inspector"** shows exactly why the AI makes its next-step decisions —
in real time.

Built with **Vite + React + TypeScript + Tailwind CSS + lucide-react**, with **Recharts**
for the feature-importance chart and **Framer Motion** for transitions. No backend; all
logic (Bayesian Knowledge Tracing, feature attribution, adaptive sequencing) runs in the
browser.

## Two modes, one canvas

The left column is a **single canvas that switches between two mutually-exclusive modes**
via the toggle in the app bar:

- **Student** — solve real problems. Each submission commits to the student's real mastery
  state and advances the adaptive question sequence.
- **Simulator** — a counterfactual "what-if" canvas. Dial in a hypothetical response
  (correct/incorrect, time taken, hints used, confidence) and watch the inspector respond,
  **without touching real progress**.

The **XAI Inspector** on the right is always on and reflects whichever mode is active
(a *Simulated* badge appears in Simulator mode).

## What the glass box shows

- **Skill Mastery Heatmap** — a prerequisite DAG (Basic Operations → One-/Two-/Multi-Step
  Equations, plus Distributive Property) with each node colored by its **Bayesian Knowledge
  Tracing** mastery probability: **red < 0.5**, **amber 0.5–0.8**, **green > 0.8**. A dashed
  ring marks the active skill; a badge previews the projected mastery for the pending/simulated
  response.
- **Feature Importance** — a signed bar chart of the drivers behind the next decision
  (e.g. *+40% Accuracy, +25% Time on Task, −15% Hint Usage, +10% Confidence*).
- **Algorithmic Rationale** — a natural-language explanation of the chosen action
  (increase / maintain / decrease difficulty, or remediate prerequisites) plus a composite
  *readiness* meter.

## The model (mock BKT)

Each skill has its own BKT parameters — `P(L0)` prior, `P(T)` transit, `P(S)` slip,
`P(G)` guess (see `src/lib/skills.ts`). On every response the mastery estimate is updated:

```
posterior  = correct ? P(L)(1−S) / [P(L)(1−S) + (1−P(L))G]
                     : P(L)S     / [P(L)S     + (1−P(L))(1−G)]
P(L')      = posterior + (1 − posterior) · P(T)
```

The adaptive engine (`src/lib/adaptive.ts`) blends recent accuracy, time-on-task vs. the
tier's expected budget, hint usage, and self-reported confidence into signed feature
contributions and a readiness score, which together choose the next difficulty and the item
to serve from the 7-question bank across 3 tiers.

## Getting started

```bash
npm install
npm run dev      # http://localhost:5174
```

Build for production with `npm run build` (output written to **`docs/`**) and preview with
`npm run preview`.

## Deploying to GitHub Pages

Like the sibling *predictive-playground*, the production build is written to **`docs/`**
(see `vite.config.ts`) with a relative `base: './'` and a `.nojekyll` file, so GitHub Pages
can serve it directly:

1. `npm run build` — regenerates `docs/`.
2. Commit `docs/` and push.
3. **Settings → Pages → Source: Deploy from a branch**, then pick your branch and the
   **`/docs`** folder.

## Project layout

```
src/
  lib/
    types.ts        Shared domain types
    bkt.ts          BKT update + mastery bands/colors + expected times
    skills.ts       Prerequisite DAG, per-skill BKT params, initial mastery
    questions.ts    Adaptive question bank (7 items, 3 tiers) + answer checking
    adaptive.ts     Feature attribution, decision logic, next-question selection
  hooks/
    useTimer.ts     Live, pausable time-on-task timer
  components/
    TaskHeader.tsx        Module, difficulty badge, progress/accuracy
    DifficultyBadge.tsx   Easy/Medium/Hard pill
    ProblemCard.tsx       Problem, answer input, confidence, timer, tiered hints, feedback
    WhatIfSimulator.tsx   Counterfactual canvas (Simulator mode)
    SkillGraph.tsx        BKT-colored prerequisite DAG (inline SVG)
    FeatureImportance.tsx Signed feature bar chart (Recharts)
    ExplanationBox.tsx    Natural-language rationale + readiness meter
    XaiInspector.tsx      Right-hand "glass box" panel
  App.tsx           Orchestration + all adaptive state
```

## Notes

- This is a **mock** BKT + feature-attribution demo for illustrating XAI concepts, not a
  calibrated psychometric model. Tune parameters in `src/lib/skills.ts` and the attribution
  weights in `src/lib/adaptive.ts`.
