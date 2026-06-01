import type { EdaResult } from '../types/eda'

interface SummaryCardsProps {
  eda: EdaResult
}

export function SummaryCards({ eda }: SummaryCardsProps) {
  const typeCounts = eda.columns.reduce<Record<string, number>>((acc, col) => {
    acc[col.type] = (acc[col.type] ?? 0) + 1
    return acc
  }, {})

  const cards = [
    { label: '전체 행', value: eda.rowCount.toLocaleString() },
    { label: '전체 열', value: eda.columnCount.toLocaleString() },
    { label: '중복 행', value: eda.duplicateRowCount.toLocaleString() },
    { label: '숫자형 컬럼', value: String(typeCounts.numeric ?? 0) },
    { label: '범주형 컬럼', value: String(typeCounts.categorical ?? 0) },
    {
      label: '결측 컬럼',
      value: String(eda.missingValues.filter((m) => m.missingCount > 0).length),
    },
  ]

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <p className="text-sm text-slate-500">{card.label}</p>
          <p className="mt-2 text-2xl font-bold text-indigo-700">{card.value}</p>
        </div>
      ))}
    </div>
  )
}
