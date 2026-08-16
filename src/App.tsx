import { useMemo, useState } from 'react'
import { Brain, FlaskConical, GraduationCap, Info } from 'lucide-react'
import { HelpPopover } from './components/HelpPopover'
import { ProblemCard } from './components/ProblemCard'
import { TaskHeader } from './components/TaskHeader'
import { WhatIfSimulator } from './components/WhatIfSimulator'
import { XaiInspector } from './components/XaiInspector'
import { useTimer } from './hooks/useTimer'
import { blendedAccuracy, decide, pickNextQuestion } from './lib/adaptive'
import { bktUpdate, EXPECTED_TIME } from './lib/bkt'
import { checkAnswer, FIRST_QUESTION_ID, QUESTION_BY_ID } from './lib/questions'
import { BKT_PARAMS, initialMastery, SKILL_BY_ID } from './lib/skills'
import type { Decision, Interaction } from './lib/types'

type Mode = 'student' | 'simulator'

interface HistoryEntry {
  id: string
  correct: boolean
}

export default function App() {
  // --- Dashboard mode: Student canvas OR Counterfactual simulator ---
  const [mode, setMode] = useState<Mode>('student')

  // --- Persistent adaptive state ---
  const [mastery, setMastery] = useState<Record<string, number>>(initialMastery)
  const [currentId, setCurrentId] = useState<string>(FIRST_QUESTION_ID)
  const [history, setHistory] = useState<HistoryEntry[]>([])
  // Mastery of the active skill BEFORE the current item (so decisions don't
  // double-count the response already folded into `mastery`).
  const [masteryBefore, setMasteryBefore] = useState<number>(
    () => initialMastery()[QUESTION_BY_ID[FIRST_QUESTION_ID].skillId],
  )

  // --- Per-question interaction state ---
  const [answerInput, setAnswerInput] = useState('')
  const [confidence, setConfidence] = useState(0.5)
  const [hintsRevealed, setHintsRevealed] = useState(0)
  const [feedback, setFeedback] = useState<{ correct: boolean } | null>(null)
  const [lastInteraction, setLastInteraction] = useState<Interaction | null>(null)

  // --- Counterfactual simulator state ---
  const [sim, setSim] = useState<Interaction>({
    correct: true,
    timeSec: 20,
    hintsUsed: 0,
    confidence: 0.7,
  })

  const question = QUESTION_BY_ID[currentId]
  const skillId = question.skillId
  const answered = feedback !== null
  const simulating = mode === 'simulator'
  // Timer runs only in student mode and freezes once answered.
  const elapsed = useTimer(currentId, answered || simulating)

  const recentCorrect = useMemo(() => history.map((h) => h.correct), [history])

  // Real response (once answered) or a neutral, on-pace preview before answering.
  const realOrPreview: Interaction = answered && lastInteraction
    ? lastInteraction
    : {
        correct: true,
        timeSec: EXPECTED_TIME[question.difficulty],
        hintsUsed: hintsRevealed,
        confidence,
      }

  // Inputs driving the inspector: the simulator overrides everything.
  const activeInputs: Interaction = simulating ? sim : realOrPreview

  // Decision shown in the inspector (hypothetical when simulating).
  const decision: Decision = useMemo(
    () =>
      decide({
        difficulty: question.difficulty,
        priorMastery: masteryBefore,
        accuracy: blendedAccuracy(recentCorrect, activeInputs.correct),
        interaction: activeInputs,
        skillId,
      }),
    [question.difficulty, masteryBefore, recentCorrect, activeInputs, skillId],
  )

  // REAL decision (ignores simulator) — drives question progression + Next label.
  const realDecision: Decision | null = useMemo(() => {
    if (!answered || !lastInteraction) return null
    return decide({
      difficulty: question.difficulty,
      priorMastery: masteryBefore,
      accuracy: blendedAccuracy(recentCorrect, lastInteraction.correct),
      interaction: lastInteraction,
      skillId,
    })
  }, [answered, lastInteraction, question.difficulty, masteryBefore, recentCorrect, skillId])

  // Projected mastery badge on the graph (while simulating, or before answering).
  const projected = simulating || !answered ? { skillId, value: decision.projectedMastery } : null

  const correctCount = history.filter((h) => h.correct).length

  // The next item the REAL decision would route to (drives the Next button).
  const nextQuestion = useMemo(() => {
    if (!answered || !realDecision) return null
    return pickNextQuestion(question, realDecision, mastery, history.map((h) => h.id))
  }, [answered, realDecision, question, mastery, history])

  // --- Handlers ---
  function handleSubmit() {
    if (answered || answerInput.trim() === '') return
    const correct = checkAnswer(question, answerInput)
    const interaction: Interaction = {
      correct,
      timeSec: elapsed,
      hintsUsed: hintsRevealed,
      confidence,
    }
    const updated = bktUpdate(masteryBefore, correct, BKT_PARAMS[skillId])
    setMastery((prev) => ({ ...prev, [skillId]: updated }))
    setLastInteraction(interaction)
    setHistory((h) => [...h, { id: currentId, correct }])
    setFeedback({ correct })
  }

  function handleNext() {
    const next =
      nextQuestion ??
      pickNextQuestion(question, realDecision ?? decision, mastery, history.map((h) => h.id))
    setMasteryBefore(mastery[next.skillId])
    setCurrentId(next.id)
    setAnswerInput('')
    setConfidence(0.5)
    setHintsRevealed(0)
    setFeedback(null)
    setLastInteraction(null)
  }

  function switchMode(next: Mode) {
    if (next === mode) return
    // Seed the simulator from the current real/preview inputs for continuity.
    if (next === 'simulator') setSim(realOrPreview)
    setMode(next)
  }

  return (
    <div className="min-h-full">
      {/* App bar */}
      <header className="border-b border-slate-800 bg-slate-950/70 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-sky-500 to-fuchsia-500 text-white">
              <Brain size={19} />
            </div>
            <div>
              <h1 className="text-base font-semibold text-slate-100">Adaptive Math XAI Playground</h1>
              <p className="text-[11px] text-slate-400">
                Explainable AI for adaptive learning · Bayesian Knowledge Tracing
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <HelpPopover />

          {/* Mode switch: Student canvas OR Simulator */}
          <div className="flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-900/60 p-1">
            <ModeButton
              active={mode === 'student'}
              onClick={() => switchMode('student')}
              icon={<GraduationCap size={15} />}
              label="Student"
            />
            <ModeButton
              active={mode === 'simulator'}
              onClick={() => switchMode('simulator')}
              icon={<FlaskConical size={15} />}
              label="Simulator"
              accent="fuchsia"
            />
          </div>
          </div>
        </div>
      </header>

      {/* Two-column dashboard */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {/* Left: Student Canvas OR Simulator (one or the other) */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-slate-500">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  simulating ? 'bg-fuchsia-400' : 'bg-sky-400'
                }`}
              />
              {simulating ? 'Counterfactual Simulator' : 'Student Canvas'}
            </div>

            <TaskHeader
              module={question.module}
              difficulty={question.difficulty}
              questionNumber={history.length + 1}
              answered={history.length}
              correct={correctCount}
            />

            {simulating ? (
              <>
                <WhatIfSimulator
                  sim={sim}
                  onChange={(patch) => setSim((s) => ({ ...s, ...patch }))}
                  onReset={() => setSim(realOrPreview)}
                  contextPrompt={question.prompt}
                  contextDifficulty={question.difficulty}
                />
                <div className="flex items-start gap-2 rounded-xl border border-fuchsia-500/20 bg-fuchsia-500/5 px-4 py-3 text-[11px] leading-relaxed text-slate-400">
                  <Info size={14} className="mt-0.5 shrink-0 text-fuchsia-400/70" />
                  <span>
                    You're in <span className="font-semibold text-fuchsia-300">Simulator</span>{' '}
                    mode. The inspector on the right shows what the AI <em>would</em> decide for
                    this hypothetical response — the student's real mastery and progress stay
                    frozen. Switch back to <span className="font-semibold">Student</span> to keep
                    solving.
                  </span>
                </div>
              </>
            ) : (
              <>
                <ProblemCard
                  question={question}
                  answer={answerInput}
                  onAnswerChange={setAnswerInput}
                  confidence={confidence}
                  onConfidenceChange={setConfidence}
                  elapsedSec={elapsed}
                  hintsRevealed={hintsRevealed}
                  onRequestHint={() => setHintsRevealed((n) => Math.min(3, n + 1))}
                  feedback={feedback}
                  onSubmit={handleSubmit}
                  onNext={handleNext}
                  nextLabel={
                    nextQuestion
                      ? `Next · ${SKILL_BY_ID[nextQuestion.skillId].label}`
                      : 'Next Question'
                  }
                />
                <div className="flex items-start gap-2 rounded-xl border border-slate-800 bg-slate-900/40 px-4 py-3 text-[11px] leading-relaxed text-slate-400">
                  <Info size={14} className="mt-0.5 shrink-0 text-slate-500" />
                  <span>
                    Every submission updates the Bayesian Knowledge Tracing model on the right in
                    real time. Expected solve time for this tier is{' '}
                    <span className="font-mono text-slate-300">
                      {EXPECTED_TIME[question.difficulty]}s
                    </span>
                    . Switch to <span className="font-semibold text-fuchsia-300">Simulator</span>{' '}
                    to explore counterfactual behaviors without affecting progress.
                  </span>
                </div>
              </>
            )}
          </div>

          {/* Right: XAI Inspector (always on) */}
          <div>
            <XaiInspector
              mastery={mastery}
              activeSkillId={skillId}
              projected={projected}
              decision={decision}
              simulated={simulating}
            />
          </div>
        </div>
      </main>

      <footer className="mx-auto max-w-7xl px-4 pb-8 pt-2 text-center text-[11px] text-slate-600 sm:px-6">
        Mock BKT + feature-attribution demo · all logic runs client-side · React · Vite ·
        Tailwind · Recharts · Framer Motion
      </footer>
    </div>
  )
}

function ModeButton({
  active,
  onClick,
  icon,
  label,
  accent = 'sky',
}: {
  active: boolean
  onClick: () => void
  icon: React.ReactNode
  label: string
  accent?: 'sky' | 'fuchsia'
}) {
  const activeCls =
    accent === 'fuchsia'
      ? 'bg-fuchsia-500/20 text-fuchsia-200 ring-1 ring-fuchsia-500/40'
      : 'bg-sky-500/20 text-sky-200 ring-1 ring-sky-500/40'
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
        active ? activeCls : 'text-slate-400 hover:text-slate-200'
      }`}
    >
      {icon}
      {label}
    </button>
  )
}
