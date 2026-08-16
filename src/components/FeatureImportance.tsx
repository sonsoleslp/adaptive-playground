import { Bar, BarChart, Cell, LabelList, ReferenceLine, XAxis, YAxis } from 'recharts'
import { ResponsiveContainer } from 'recharts'
import type { FeatureContribution } from '../lib/types'

const POS = '#22c55e'
const NEG = '#f43f5e'

interface SignedLabelProps {
  x?: number
  y?: number
  width?: number
  height?: number
  value?: number
}

/** Place the "+40%" / "-15%" label just outside the end of each signed bar. */
function SignedLabel({ x = 0, y = 0, width = 0, height = 0, value = 0 }: SignedLabelProps) {
  const positive = value >= 0
  const tx = positive ? x + width + 6 : x - 6
  return (
    <text
      x={tx}
      y={y + height / 2}
      textAnchor={positive ? 'start' : 'end'}
      dominantBaseline="central"
      style={{ fill: '#e2e8f0', fontSize: 11, fontWeight: 600 }}
    >
      {positive ? '+' : ''}
      {value}%
    </text>
  )
}

/** Horizontal signed-bar chart of the factors driving the AI's next decision. */
export function FeatureImportance({ features }: { features: FeatureContribution[] }) {
  const maxAbs = Math.max(20, ...features.map((d) => Math.abs(d.value)))

  return (
    <ResponsiveContainer width="100%" height={168}>
      <BarChart
        data={features}
        layout="vertical"
        margin={{ top: 4, right: 44, bottom: 4, left: 8 }}
        barCategoryGap={8}
      >
        <XAxis type="number" domain={[-maxAbs * 1.15, maxAbs * 1.15]} hide />
        <YAxis
          type="category"
          dataKey="label"
          width={92}
          tickLine={false}
          axisLine={false}
          tick={{ fill: '#cbd5e1', fontSize: 12 }}
        />
        <ReferenceLine x={0} stroke="#475569" strokeWidth={1} />
        <Bar dataKey="value" radius={[3, 3, 3, 3]} isAnimationActive>
          {features.map((d) => (
            <Cell key={d.key} fill={d.value >= 0 ? POS : NEG} />
          ))}
          <LabelList dataKey="value" content={<SignedLabel />} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
