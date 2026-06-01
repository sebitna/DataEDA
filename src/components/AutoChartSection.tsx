import {
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { ChartData } from '../types/eda'

interface AutoChartSectionProps {
  charts: ChartData[]
}

export function AutoChartSection({ charts }: AutoChartSectionProps) {
  if (charts.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
        생성할 차트가 없습니다.
      </div>
    )
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {charts.map((chart) => (
        <div
          key={chart.id}
          className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
        >
          <h4 className="mb-3 text-sm font-semibold text-slate-800">{chart.title}</h4>
          <ChartRenderer chart={chart} />
        </div>
      ))}
    </div>
  )
}

function ChartRenderer({ chart }: { chart: ChartData }) {
  if (chart.data.length === 0) {
    return <p className="text-sm text-slate-500">이 컬럼은 차트로 표현하기 어렵습니다.</p>
  }

  if (chart.type === 'histogram' || chart.type === 'bar' || chart.type === 'missing') {
    const dataKey =
      chart.type === 'histogram' ? 'count' : chart.type === 'missing' ? 'rate' : 'count'
    const xKey =
      chart.type === 'histogram' ? 'bin' : chart.type === 'missing' ? 'column' : 'category'

    return (
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chart.data as Record<string, string | number>[]}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey={xKey} tick={{ fontSize: 10 }} interval={0} angle={-25} textAnchor="end" height={50} />
            <YAxis />
            <Tooltip />
            <Bar dataKey={dataKey} fill="#10b981" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    )
  }

  if (chart.type === 'boxplot') {
    const row = chart.data[0] as {
      column: string
      min: number
      q1: number
      median: number
      q3: number
      max: number
    }
    const boxData = [
      { name: row.column, min: row.min, q1: row.q1, median: row.median, q3: row.q3, max: row.max },
    ]

    return (
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={boxData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="q1" stackId="a" fill="transparent" />
            <Bar dataKey="median" fill="#6366f1" name="중앙값" />
            <Line type="monotone" dataKey="min" stroke="#94a3b8" name="최솟값" />
            <Line type="monotone" dataKey="max" stroke="#94a3b8" name="최댓값" />
            <Line type="monotone" dataKey="q3" stroke="#818cf8" name="Q3" />
          </ComposedChart>
        </ResponsiveContainer>
        <p className="mt-2 text-xs text-slate-500">
          min {row.min.toFixed(2)} · Q1 {row.q1.toFixed(2)} · median {row.median.toFixed(2)} · Q3{' '}
          {row.q3.toFixed(2)} · max {row.max.toFixed(2)}
        </p>
      </div>
    )
  }

  return (
    <p className="text-sm text-slate-500">히트맵은 Correlation 탭에서 확인할 수 있습니다.</p>
  )
}
