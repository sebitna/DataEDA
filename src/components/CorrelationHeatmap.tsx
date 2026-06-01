import { Fragment } from 'react'
import { interpretCorrelation } from '../utils/calculateCorrelation'
import type { CorrelationItem } from '../types/eda'

interface CorrelationHeatmapProps {
  correlations: CorrelationItem[]
  numericColumns: string[]
  matrix?: number[][]
}

export function CorrelationHeatmap({
  correlations,
  numericColumns,
  matrix,
}: CorrelationHeatmapProps) {
  const topPairs = correlations.slice(0, 10)

  return (
    <div className="space-y-6">
      {matrix && numericColumns.length >= 2 && (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white p-4">
          <h4 className="mb-3 text-sm font-semibold text-slate-700">상관계수 히트맵</h4>
          <div
            className="inline-grid gap-1"
            style={{
              gridTemplateColumns: `repeat(${numericColumns.length + 1}, minmax(48px, auto))`,
            }}
          >
            <div />
            {numericColumns.map((col) => (
              <div
                key={`head-${col}`}
                className="truncate px-1 text-center text-[10px] text-slate-500"
                title={col}
              >
                {col.slice(0, 6)}
              </div>
            ))}
            {matrix.map((row, i) => (
              <Fragment key={`row-${numericColumns[i]}`}>
                <div
                  className="truncate pr-2 text-right text-[10px] text-slate-500"
                  title={numericColumns[i]}
                >
                  {numericColumns[i].slice(0, 6)}
                </div>
                {row.map((value, j) => (
                  <div
                    key={`cell-${i}-${j}`}
                    className="flex h-10 w-10 items-center justify-center rounded text-[10px] font-medium text-slate-800"
                    style={{ backgroundColor: correlationColor(value) }}
                    title={`${numericColumns[i]} vs ${numericColumns[j]}: ${value.toFixed(3)}`}
                  >
                    {value.toFixed(1)}
                  </div>
                ))}
              </Fragment>
            ))}
          </div>
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3">컬럼 A</th>
              <th className="px-4 py-3">컬럼 B</th>
              <th className="px-4 py-3">상관계수</th>
              <th className="px-4 py-3">해석</th>
            </tr>
          </thead>
          <tbody>
            {topPairs.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-slate-500">
                  상관관계를 계산할 숫자형 컬럼 쌍이 충분하지 않습니다.
                </td>
              </tr>
            ) : (
              topPairs.map((item) => (
                <tr key={`${item.columnA}-${item.columnB}`} className="border-t border-slate-100">
                  <td className="px-4 py-2">{item.columnA}</td>
                  <td className="px-4 py-2">{item.columnB}</td>
                  <td className="px-4 py-2 font-medium">{item.correlation.toFixed(3)}</td>
                  <td className="px-4 py-2 text-slate-600">
                    {interpretCorrelation(item.correlation)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function correlationColor(value: number): string {
  const intensity = Math.min(1, Math.abs(value))
  if (value >= 0) {
    return `rgba(99, 102, 241, ${0.15 + intensity * 0.75})`
  }
  return `rgba(239, 68, 68, ${0.15 + intensity * 0.75})`
}
