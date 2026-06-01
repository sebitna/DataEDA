import type { OutlierSummary } from '../types/eda'

interface OutlierTableProps {
  outliers: OutlierSummary[]
}

export function OutlierTable({ outliers }: OutlierTableProps) {
  if (outliers.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
        IQR 방식으로 탐지된 이상값이 없습니다.
      </div>
    )
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="min-w-full text-left text-sm">
        <thead className="bg-slate-50 text-slate-600">
          <tr>
            <th className="px-4 py-3">컬럼</th>
            <th className="px-4 py-3">이상값 개수</th>
            <th className="px-4 py-3">이상값 비율</th>
            <th className="px-4 py-3">하한</th>
            <th className="px-4 py-3">상한</th>
            <th className="px-4 py-3">설명</th>
          </tr>
        </thead>
        <tbody>
          {outliers.map((row) => (
            <tr key={row.column} className="border-t border-slate-100">
              <td className="px-4 py-2 font-medium">{row.column}</td>
              <td className="px-4 py-2">{row.outlierCount}</td>
              <td className="px-4 py-2">{(row.outlierRate * 100).toFixed(1)}%</td>
              <td className="px-4 py-2">{row.lowerBound.toFixed(2)}</td>
              <td className="px-4 py-2">{row.upperBound.toFixed(2)}</td>
              <td className="px-4 py-2 text-slate-600">
                {row.column} 컬럼에 다른 값보다 크거나 작은 값이 일부 있습니다. 입력
                오류인지 실제 특이값인지 확인이 필요합니다.
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
