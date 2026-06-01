import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { MissingValueSummary } from '../types/eda'

interface MissingValueChartProps {
  data: MissingValueSummary[]
}

export function MissingValueChart({ data }: MissingValueChartProps) {
  const chartData = data
    .filter((item) => item.missingCount > 0)
    .slice(0, 15)
    .map((item) => ({
      column: item.column,
      rate: Number((item.missingRate * 100).toFixed(2)),
    }))

  if (chartData.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
        결측값이 있는 컬럼이 없습니다.
      </div>
    )
  }

  return (
    <div className="h-80 rounded-xl border border-slate-200 bg-white p-4">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 60 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis
            dataKey="column"
            angle={-35}
            textAnchor="end"
            interval={0}
            height={70}
            tick={{ fontSize: 11 }}
          />
          <YAxis unit="%" />
          <Tooltip formatter={(value) => [`${value}%`, '결측률']} />
          <Bar dataKey="rate" fill="#6366f1" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
