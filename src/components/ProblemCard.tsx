import { AnimatePresence, motion } from 'framer-motion'
import {
  CheckCircle2,
  ChevronRight,
  Lightbulb,
  ListOrdered,
  Sigma,
  Timer,
  XCircle,
} from 'lucide-react'
import type { Question } from '../lib/types'

export interface FeedbackState {
  correct: boolean
}

interface Props {
  question: Question
  answer: string
  onAnswerChange: (v: string) => void
  confidence: number
  onConfidenceChange: (v: number) => void
  elapsedSec: number
  hintsRevealed: number
  onRequestHint: () => void
  feedback: FeedbackState | null
  onSubmit: () => void
  onNext: () => void
  nextLabel: string
}

const HINT_ICONS = [Lightbulb, Sigma, ListOrdered]
const HINT_TITLES = ['Concept', 'Formula', 'Step-by-Step Solution']

function formatTime(sec: number): string {
  const s = Math.floor(sec)
  const mm = String(Math.floor(s / 60)).padStart(2, '0')
  const ss = String(s % 60).padStart(2, '0')
  return `${mm}:${ss}`
}

export function ProblemCard(props: Props) {
  const {
    question,
    answer,
    onAnswerChange,
    confidence,
    onConfidenceChange,
    elapsedSec,
    hintsRevealed,
    onRequestHint,
    feedback,
    onSubmit,
    onNext,
    nextLabel,
  } = props

  const answered = feedback !== null
  const confidencePct = Math.round(confidence * 100)

  // Assemble the revealed hint tiers.
  const hintTiers = [
    question.hints.concept,
    question.hints.formula,
    question.hints.steps.join('  →  '),
  ]

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 shadow-xl">
      {/* Problem statement */}
      <div className="rounded-xl bg-slate-950/60 p-5 ring-1 ring-slate-800">
        <div className="text-[11px] font-medium uppercase tracking-widest text-slate-500">
          Problem
        </div>
        <div className="mt-1 font-mono text-2xl font-semibold text-slate-100">
          {question.prompt}
        </div>
      </div>

      {/* Answer input + actions */}
      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <div className="flex flex-1 items-center gap-2 rounded-xl border border-slate-700 bg-slate-950/50 px-3 focus-within:border-sky-500">
          <span className="font-mono text-lg text-slate-500">x =</span>
          <input
            value={answer}
            onChange={(e) => onAnswerChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !answered && answer.trim() !== '') onSubmit()
            }}
            disabled={answered}
            inputMode="decimal"
            placeholder="your answer"
            className="w-full bg-transparent py-3 font-mono text-lg text-slate-100 placeholder:text-slate-600 focus:outline-none disabled:opacity-60"
          />
        </div>
        {!answered ? (
          <button
            onClick={onSubmit}
            disabled={answer.trim() === ''}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
          >
            Submit
            <ChevronRight size={16} />
          </button>
        ) : (
          <button
            onClick={onNext}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-400"
          >
            {nextLabel}
            <ChevronRight size={16} />
          </button>
        )}
      </div>

      {/* Metadata inputs: confidence slider + live timer */}
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <div className="flex items-center justify-between text-xs">
            <label className="font-medium text-slate-300">Self-Reported Confidence</label>
            <span className="font-mono text-sky-300">{confidencePct}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={confidencePct}
            disabled={answered}
            onChange={(e) => onConfidenceChange(Number(e.target.value) / 100)}
            className="mt-2 disabled:opacity-60"
          />
        </div>
        <div className="flex items-center justify-center gap-2 rounded-xl border border-slate-800 bg-slate-950/50 px-3 py-2">
          <Timer size={16} className={answered ? 'text-slate-500' : 'text-sky-400'} />
          <span className="font-mono text-lg font-semibold text-slate-100">
            {formatTime(elapsedSec)}
          </span>
        </div>
      </div>

      {/* Hint control */}
      <div className="mt-4">
        <button
          onClick={onRequestHint}
          disabled={hintsRevealed >= 3}
          className="inline-flex items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-300 transition hover:bg-amber-500/20 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Lightbulb size={14} />
          {hintsRevealed === 0
            ? 'Need a Hint?'
            : hintsRevealed < 3
              ? `Reveal ${HINT_TITLES[hintsRevealed]}`
              : 'All hints revealed'}
        </button>

        <div className="mt-3 space-y-2">
          <AnimatePresence initial={false}>
            {hintTiers.slice(0, hintsRevealed).map((text, i) => {
              const Icon = HINT_ICONS[i]
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: -6, height: 0 }}
                  animate={{ opacity: 1, y: 0, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex items-start gap-2 rounded-lg bg-amber-500/5 px-3 py-2 ring-1 ring-amber-500/20"
                >
                  <Icon size={15} className="mt-0.5 shrink-0 text-amber-400" />
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-amber-400/80">
                      {HINT_TITLES[i]}
                    </div>
                    <div className="text-sm text-slate-300">{text}</div>
                  </div>
                </motion.div>
              )
            })}
          </AnimatePresence>
        </div>
      </div>

      {/* Instant validation feedback */}
      <AnimatePresence>
        {feedback && (
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className={`mt-4 flex items-center gap-3 rounded-xl px-4 py-3 ring-1 ${
              feedback.correct
                ? 'bg-emerald-500/10 text-emerald-200 ring-emerald-500/30'
                : 'bg-rose-500/10 text-rose-200 ring-rose-500/30'
            }`}
          >
            {feedback.correct ? <CheckCircle2 size={20} /> : <XCircle size={20} />}
            <div className="text-sm">
              {feedback.correct ? (
                <span className="font-semibold">Correct! Nicely solved.</span>
              ) : (
                <span>
                  <span className="font-semibold">Not quite.</span> The correct answer is{' '}
                  <span className="font-mono font-semibold">x = {question.answer}</span>.
                </span>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
