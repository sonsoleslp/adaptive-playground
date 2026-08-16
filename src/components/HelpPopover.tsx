import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  BarChart3,
  Braces,
  FlaskConical,
  GraduationCap,
  HelpCircle,
  Network,
  X,
} from 'lucide-react'

/** A self-contained "How to read this" help popover for the app bar. */
export function HelpPopover() {
  const [open, setOpen] = useState(false)

  // Close on Escape.
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/60 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-slate-800"
        aria-haspopup="dialog"
      >
        <HelpCircle size={14} /> How to read this
      </button>

      {/*
        Portal to <body>: the app header uses backdrop-blur (backdrop-filter),
        which makes it the containing block for position:fixed descendants —
        without the portal this overlay would be sized to the header, not the
        viewport, pushing it to the top and clipping the close button.
      */}
      {createPortal(
        <AnimatePresence>
          {open && (
            <motion.div
              className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm sm:items-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-label="How to read the dashboard"
          >
            <motion.div
              className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900 p-5 shadow-2xl"
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-base font-semibold text-slate-100">How to read this</h2>
                  <p className="text-[11px] text-slate-400">
                    The left canvas is the input; the right inspector is the AI's reasoning.
                  </p>
                </div>
                <button
                  onClick={() => setOpen(false)}
                  className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-800 hover:text-slate-200"
                  aria-label="Close"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="mt-4 space-y-4 text-sm text-slate-300">
                {/* Heatmap */}
                <HelpItem icon={<Network size={15} />} title="Skill Mastery Heatmap">
                  <p>
                    Each node is a skill; the number is its Bayesian Knowledge Tracing mastery
                    probability. Arrows mean “is a prerequisite for.”
                  </p>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[12px]">
                    <Dot color="#ef4444" label="< 50% — not mastered" />
                    <Dot color="#f59e0b" label="50–80% — developing" />
                    <Dot color="#22c55e" label="> 80% — mastered" />
                  </div>
                  <p className="mt-2 text-[12px] text-slate-400">
                    A dashed ring marks the active skill; a badge previews the projected mastery
                    for the pending or simulated response.
                  </p>
                </HelpItem>

                {/* Feature importance */}
                <HelpItem icon={<BarChart3 size={15} />} title="Feature Importance">
                  <p>
                    Signed drivers of the next decision. <span className="text-emerald-400">Green (+)</span>{' '}
                    pushes to advance; <span className="text-rose-400">red (−)</span> holds back.
                  </p>
                  <ul className="mt-1.5 space-y-0.5 text-[12px] text-slate-400">
                    <li>• Accuracy — recent + current correctness (dominant)</li>
                    <li>• Time on Task — faster than the tier budget is positive</li>
                    <li>• Hint Usage — always negative (less independent)</li>
                    <li>• Confidence — your self-report vs. 50%</li>
                  </ul>
                </HelpItem>

                {/* Rationale */}
                <HelpItem icon={<Braces size={15} />} title="Algorithmic Rationale">
                  <p>
                    The chosen action — increase / maintain / decrease difficulty, or remediate
                    prerequisites — in plain words. The <b>Readiness</b> meter is the composite
                    score behind it: high mastery <i>and</i> high readiness ⇒ advance; low ⇒ step
                    back or remediate down the prerequisite graph.
                  </p>
                </HelpItem>

                {/* Modes */}
                <div className="rounded-xl bg-slate-950/50 p-3 ring-1 ring-slate-800">
                  <div className="flex items-center gap-2 text-[13px] font-semibold text-slate-200">
                    Two modes
                  </div>
                  <p className="mt-1 flex items-start gap-2 text-[12px] text-slate-400">
                    <GraduationCap size={14} className="mt-0.5 shrink-0 text-sky-400" />
                    <span>
                      <b className="text-slate-300">Student</b> — solve real problems; every
                      submission commits to real mastery and progress.
                    </span>
                  </p>
                  <p className="mt-1.5 flex items-start gap-2 text-[12px] text-slate-400">
                    <FlaskConical size={14} className="mt-0.5 shrink-0 text-fuchsia-400" />
                    <span>
                      <b className="text-slate-300">Simulator</b> — dial in a hypothetical response
                      and watch the inspector react, without changing real progress.
                    </span>
                  </p>
                </div>

                <p className="rounded-lg bg-sky-500/10 px-3 py-2 text-[12px] text-sky-200/90 ring-1 ring-sky-500/20">
                  Flow: feature bars → <b>Readiness</b> + mastery → decision → the next question's
                  skill &amp; difficulty (see the Next button).
                </p>
              </div>
            </motion.div>
          </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  )
}

function HelpItem({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode
  title: string
  children: React.ReactNode
}) {
  return (
    <div>
      <div className="mb-1 flex items-center gap-2 text-[13px] font-semibold text-slate-100">
        <span className="text-sky-300">{icon}</span>
        {title}
      </div>
      {children}
    </div>
  )
}

function Dot({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-slate-300">
      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />
      {label}
    </span>
  )
}
