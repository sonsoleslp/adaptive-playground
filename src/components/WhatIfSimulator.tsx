import { Check, FlaskConical, RotateCcw, X } from 'lucide-react'
import type { Difficulty, Interaction } from '../lib/types'

interface Props {
  sim: Interaction
  onChange: (patch: Partial<Interaction>) => void
  onReset: () => void
  contextPrompt: string
  contextDifficulty: Difficulty
}

/**
 * Counterfactual canvas: takes the place of the Student problem card when the
 * dashboard is in Simulator mode. Every control feeds the XAI Inspector live,
 * but nothing here commits to the student's real mastery progress.
 */
export function WhatIfSimulator({ sim, onChange, onReset, contextPrompt, contextDifficulty }: Props) {
  return (
    <div className="rounded-2xl border border-fuchsia-500/30 bg-slate-900/60 p-5 shadow-xl">
      <div className="flex items-center gap-2">
        <div className="grid h-8 w-8 place-items-center rounded-lg bg-fuchsia-500/15 text-fuchsia-300 ring-1 ring-fuchsia-500/30">
          <FlaskConical size={17} />
        </div>
        <div>
          <div className="text-sm font-semibold text-slate-100">Counterfactual Simulator</div>
          <div className="text-[11px] text-slate-400">
            Explore hypothetical behavior — real progress is untouched
          </div>
        </div>
      </div>

      {/* Context: which item/skill the hypothetical applies to */}
      <div className="mt-4 rounded-xl bg-slate-950/60 p-4 ring-1 ring-slate-800">
        <div className="text-[11px] font-medium uppercase tracking-widest text-slate-500">
          Simulating a response to · {contextDifficulty}
        </div>
        <div className="mt-1 font-mono text-lg font-semibold text-slate-100">{contextPrompt}</div>
      </div>

      <div className="mt-5 space-y-4">
        {/* Correct / incorrect */}
        <div>
          <div className="mb-1.5 text-xs font-medium text-slate-300">Answer outcome</div>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => onChange({ correct: true })}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold ring-1 transition ${
                sim.correct
                  ? 'bg-emerald-500/20 text-emerald-200 ring-emerald-500/40'
                  : 'bg-slate-800/50 text-slate-400 ring-slate-700 hover:bg-slate-800'
              }`}
            >
              <Check size={15} /> Correct
            </button>
            <button
              onClick={() => onChange({ correct: false })}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold ring-1 transition ${
                !sim.correct
                  ? 'bg-rose-500/20 text-rose-200 ring-rose-500/40'
                  : 'bg-slate-800/50 text-slate-400 ring-slate-700 hover:bg-slate-800'
              }`}
            >
              <X size={15} /> Incorrect
            </button>
          </div>
        </div>

        {/* Time taken */}
        <SliderRow
          label="Time taken"
          value={`${Math.round(sim.timeSec)}s`}
          min={3}
          max={120}
          raw={Math.round(sim.timeSec)}
          onChange={(v) => onChange({ timeSec: v })}
        />

        {/* Hint usage */}
        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="font-medium text-slate-300">Hints used</span>
            <span className="font-mono text-fuchsia-300">{sim.hintsUsed}</span>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {[0, 1, 2, 3].map((n) => (
              <button
                key={n}
                onClick={() => onChange({ hintsUsed: n })}
                className={`rounded-md py-1.5 text-sm font-semibold ring-1 transition ${
                  sim.hintsUsed === n
                    ? 'bg-amber-500/20 text-amber-200 ring-amber-500/40'
                    : 'bg-slate-800/50 text-slate-400 ring-slate-700 hover:bg-slate-800'
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        {/* Confidence */}
        <SliderRow
          label="Self-reported confidence"
          value={`${Math.round(sim.confidence * 100)}%`}
          min={0}
          max={100}
          raw={Math.round(sim.confidence * 100)}
          onChange={(v) => onChange({ confidence: v / 100 })}
        />

        <button
          onClick={onReset}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/40 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-slate-800"
        >
          <RotateCcw size={13} /> Reset simulator
        </button>
      </div>
    </div>
  )
}

function SliderRow({
  label,
  value,
  min,
  max,
  raw,
  onChange,
}: {
  label: string
  value: string
  min: number
  max: number
  raw: number
  onChange: (v: number) => void
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-xs">
        <span className="font-medium text-slate-300">{label}</span>
        <span className="font-mono text-fuchsia-300">{value}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={raw}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  )
}
