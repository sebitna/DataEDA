import type { NumericStats } from '../types/eda'

interface NumericStatsTableProps {
  stats: NumericStats[]
}

export function NumericStatsTable({ stats }: NumericStatsTableProps) {
  if (stats.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
        숫자형 컬럼이 없습니다.
      </div>
    )
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="min-w-full text-left text-sm">
        <thead className="bg-slate-50 text-slate-600">
          <tr>
            <th className="px-4 py-3">컬럼</th>
            <th className="px-4 py-3">평균</th>
            <th className="px-4 py-3">중앙값</th>
            <th className="px-4 py-3">최솟값</th>
            <th className="px-4 py-3">최댓값</th>
            <th className="px-4 py-3">표준편차</th>
            <th className="px-4 py-3">Q1</th>
            <th className="px-4 py-3">Q3</th>
            <th className="px-4 py-3">왜도</th>
            <th className="px-4 py-3">첨도</th>
          </tr>
        </thead>
        <tbody>
          {stats.map((row) => (
            <tr key={row.column} className="border-t border-slate-100">
              <td className="px-4 py-2 font-medium text-slate-800">{row.column}</td>
              <td className="px-4 py-2">{formatNum(row.mean)}</td>
              <td className="px-4 py-2">{formatNum(row.median)}</td>
              <td className="px-4 py-2">{formatNum(row.min)}</td>
              <td className="px-4 py-2">{formatNum(row.max)}</td>
              <td className="px-4 py-2">{formatNum(row.standardDeviation)}</td>
              <td className="px-4 py-2">{formatNum(row.q1)}</td>
              <td className="px-4 py-2">{formatNum(row.q3)}</td>
              <td className="px-4 py-2">{formatNum(row.skewness)}</td>
              <td className="px-4 py-2">{formatNum(row.kurtosis)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function formatNum(value: number): string {
  if (Math.abs(value) >= 1000) return value.toLocaleString(undefined, { maximumFractionDigits: 2 })
  return value.toFixed(4)
}
