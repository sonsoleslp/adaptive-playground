import { BookOpen, Target } from 'lucide-react'
import type { Difficulty } from '../lib/types'
import { DifficultyBadge } from './DifficultyBadge'

interface Props {
  module: string
  difficulty: Difficulty
  questionNumber: number
  answered: number
  correct: number
}

export function TaskHeader({ module, difficulty, questionNumber, answered, correct }: Props) {
  const accuracy = answered > 0 ? Math.round((correct / answered) * 100) : 0
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <div className="grid h-10 w-10 place-items-center rounded-xl bg-sky-500/15 text-sky-300 ring-1 ring-sky-500/30">
          <BookOpen size={20} />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold text-slate-100">{module}</h2>
            <DifficultyBadge difficulty={difficulty} />
          </div>
          <p className="text-xs text-slate-400">Adaptive practice · module in progress</p>
        </div>
      </div>
      <div className="flex items-center gap-4 text-right">
        <div>
          <div className="text-[11px] uppercase tracking-wide text-slate-500">Question</div>
          <div className="text-sm font-semibold text-slate-200">#{questionNumber}</div>
        </div>
        <div className="flex items-center gap-1.5 rounded-lg bg-slate-800/60 px-3 py-1.5 ring-1 ring-slate-700">
          <Target size={14} className="text-emerald-400" />
          <span className="text-sm font-semibold text-slate-200">{accuracy}%</span>
          <span className="text-xs text-slate-500">
            ({correct}/{answered})
          </span>
        </div>
      </div>
    </div>
  )
}
