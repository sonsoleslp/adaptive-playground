import { motion } from 'framer-motion'
import { BAND_COLOR, masteryBand } from '../lib/bkt'
import { SKILL_EDGES, SKILLS, SKILL_BY_ID } from '../lib/skills'

interface Props {
  mastery: Record<string, number>
  activeSkillId: string
  /** Optional projected mastery for the active skill (what-if / preview). */
  projected: { skillId: string; value: number } | null
}

const NODE_R = 15

export function SkillGraph({ mastery, activeSkillId, projected }: Props) {
  return (
    <div>
      <svg viewBox="0 0 340 310" className="w-full" role="img" aria-label="Skill mastery graph">
        {/* Prerequisite edges */}
        {SKILL_EDGES.map(({ from, to }) => {
          const a = SKILL_BY_ID[from]
          const b = SKILL_BY_ID[to]
          return (
            <line
              key={`${from}-${to}`}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke="#334155"
              strokeWidth={2}
              markerEnd="url(#arrow)"
            />
          )
        })}
        <defs>
          <marker
            id="arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#475569" />
          </marker>
        </defs>

        {/* Skill nodes */}
        {SKILLS.map((s) => {
          const p = mastery[s.id]
          const color = BAND_COLOR[masteryBand(p)]
          const isActive = s.id === activeSkillId
          const proj = projected && projected.skillId === s.id ? projected.value : null
          return (
            <g key={s.id}>
              {/* Active-skill highlight ring */}
              {isActive && (
                <circle
                  cx={s.x}
                  cy={s.y}
                  r={NODE_R + 5}
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth={1.5}
                  strokeDasharray="3 3"
                  opacity={0.9}
                />
              )}
              <motion.circle
                cx={s.x}
                cy={s.y}
                r={NODE_R}
                animate={{ fill: color }}
                transition={{ duration: 0.4 }}
                stroke="#0b1120"
                strokeWidth={2}
              >
                <title>
                  {s.label}: P(mastery) = {(p * 100).toFixed(1)}%
                </title>
              </motion.circle>
              <text
                x={s.x}
                y={s.y + 4}
                textAnchor="middle"
                className="fill-slate-950 font-mono text-[9px] font-bold"
              >
                {Math.round(p * 100)}
              </text>

              {/* Projected delta badge (what-if) */}
              {proj !== null && Math.abs(proj - p) >= 0.005 && (
                <g>
                  <circle
                    cx={s.x + NODE_R + 2}
                    cy={s.y - NODE_R - 2}
                    r={9}
                    fill="#0b1120"
                    stroke={BAND_COLOR[masteryBand(proj)]}
                    strokeWidth={1.5}
                  />
                  <text
                    x={s.x + NODE_R + 2}
                    y={s.y - NODE_R + 1}
                    textAnchor="middle"
                    className="fill-slate-100 font-mono text-[7px] font-bold"
                  >
                    {proj > p ? '+' : ''}
                    {Math.round((proj - p) * 100)}
                  </text>
                </g>
              )}

              {/* Label */}
              <text
                x={s.x}
                y={s.y + NODE_R + 12}
                textAnchor="middle"
                className="fill-slate-400 text-[8.5px] font-medium"
              >
                {s.label}
              </text>
            </g>
          )
        })}
      </svg>

      {/* Legend */}
      <div className="mt-1 flex items-center justify-center gap-4 text-[11px] text-slate-400">
        <LegendDot color={BAND_COLOR.low} label="< 50%" />
        <LegendDot color={BAND_COLOR.mid} label="50–80%" />
        <LegendDot color={BAND_COLOR.high} label="> 80%" />
      </div>
    </div>
  )
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />
      {label}
    </span>
  )
}
