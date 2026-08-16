import { AnimatePresence, motion } from 'framer-motion'
import { LifeBuoy, Minus, TrendingDown, TrendingUp } from 'lucide-react'
import type { Decision, NextAction } from '../lib/types'

const ACTION_META: Record<
  NextAction,
  { label: string; Icon: typeof TrendingUp; cls: string; accent: string }
> = {
  increase: {
    label: 'Increase Difficulty',
    Icon: TrendingUp,
    cls: 'bg-emerald-500/10 ring-emerald-500/30',
    accent: 'text-emerald-300',
  },
  maintain: {
    label: 'Maintain Difficulty',
    Icon: Minus,
    cls: 'bg-sky-500/10 ring-sky-500/30',
    accent: 'text-sky-300',
  },
  decrease: {
    label: 'Decrease Difficulty',
    Icon: TrendingDown,
    cls: 'bg-amber-500/10 ring-amber-500/30',
    accent: 'text-amber-300',
  },
  remediate: {
    label: 'Remediate Prerequisites',
    Icon: LifeBuoy,
    cls: 'bg-rose-500/10 ring-rose-500/30',
    accent: 'text-rose-300',
  },
}

export function ExplanationBox({ decision }: { decision: Decision }) {
  const meta = ACTION_META[decision.action]
  const { Icon } = meta
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={decision.action + decision.rationale}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.25 }}
        className={`rounded-xl p-4 ring-1 ${meta.cls}`}
      >
        <div className="flex items-center gap-2">
          <div className={`grid h-8 w-8 place-items-center rounded-lg bg-slate-950/40 ${meta.accent}`}>
            <Icon size={17} />
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-wide text-slate-400">AI Decision</div>
            <div className={`text-sm font-semibold ${meta.accent}`}>
              {meta.label} → {decision.targetDifficulty}
            </div>
          </div>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-slate-300">{decision.rationale}</p>
        <div className="mt-3 flex items-center gap-2">
          <span className="text-[11px] text-slate-500">Readiness</span>
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-800">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-sky-500 to-emerald-400"
              animate={{ width: `${Math.round(decision.readiness * 100)}%` }}
              transition={{ duration: 0.4 }}
            />
          </div>
          <span className="font-mono text-[11px] text-slate-400">
            {Math.round(decision.readiness * 100)}%
          </span>
        </div>
      </motion.div>
    </AnimatePresence>
  )
}
