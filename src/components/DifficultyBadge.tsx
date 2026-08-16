import { Flame, Gauge, Sprout } from 'lucide-react'
import type { Difficulty } from '../lib/types'

const STYLES: Record<Difficulty, { cls: string; Icon: typeof Sprout }> = {
  Easy: { cls: 'bg-emerald-500/15 text-emerald-300 ring-emerald-500/30', Icon: Sprout },
  Medium: { cls: 'bg-amber-500/15 text-amber-300 ring-amber-500/30', Icon: Gauge },
  Hard: { cls: 'bg-rose-500/15 text-rose-300 ring-rose-500/30', Icon: Flame },
}

export function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  const { cls, Icon } = STYLES[difficulty]
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${cls}`}
    >
      <Icon size={13} />
      {difficulty}
    </span>
  )
}
