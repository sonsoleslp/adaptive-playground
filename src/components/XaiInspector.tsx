import { Activity, BarChart3, Braces, FlaskConical, Network } from 'lucide-react'
import type { Decision } from '../lib/types'
import { ExplanationBox } from './ExplanationBox'
import { FeatureImportance } from './FeatureImportance'
import { SkillGraph } from './SkillGraph'

interface Props {
  mastery: Record<string, number>
  activeSkillId: string
  projected: { skillId: string; value: number } | null
  decision: Decision
  /** True when the inspector is being driven by the counterfactual simulator. */
  simulated: boolean
}

function Section({
  icon,
  title,
  subtitle,
  children,
}: {
  icon: React.ReactNode
  title: string
  subtitle?: string
  children: React.ReactNode
}) {
  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
      <div className="mb-3 flex items-center gap-2">
        <span className="text-sky-300">{icon}</span>
        <h3 className="text-sm font-semibold text-slate-100">{title}</h3>
        {subtitle && <span className="ml-auto text-[11px] text-slate-500">{subtitle}</span>}
      </div>
      {children}
    </section>
  )
}

export function XaiInspector(props: Props) {
  const { mastery, activeSkillId, projected, decision, simulated } = props

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <div className="grid h-9 w-9 place-items-center rounded-xl bg-fuchsia-500/15 text-fuchsia-300 ring-1 ring-fuchsia-500/30">
          <Activity size={18} />
        </div>
        <div className="flex-1">
          <h2 className="text-base font-semibold text-slate-100">XAI Inspector</h2>
          <p className="text-[11px] text-slate-400">The glass box behind every adaptive decision</p>
        </div>
        {simulated && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-fuchsia-500/15 px-2.5 py-1 text-[11px] font-semibold text-fuchsia-300 ring-1 ring-fuchsia-500/30">
            <FlaskConical size={12} /> Simulated
          </span>
        )}
      </div>

      <Section
        icon={<Network size={16} />}
        title="Skill Mastery Heatmap"
        subtitle="Bayesian Knowledge Tracing"
      >
        <SkillGraph mastery={mastery} activeSkillId={activeSkillId} projected={projected} />
      </Section>

      {/* Feature importance + rationale side by side to balance the columns */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Section
          icon={<BarChart3 size={16} />}
          title="Feature Importance"
          subtitle="next-decision drivers"
        >
          <FeatureImportance features={decision.features} />
        </Section>

        <Section icon={<Braces size={16} />} title="Algorithmic Rationale">
          <ExplanationBox decision={decision} />
        </Section>
      </div>
    </div>
  )
}
