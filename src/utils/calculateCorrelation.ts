import type { CorrelationItem } from '../types/eda'
import { getNumericValues } from './calculateSummary'

function pearson(a: number[], b: number[]): number | null {
  const pairs: [number, number][] = []
  const len = Math.min(a.length, b.length)
  for (let i = 0; i < len; i += 1) {
    if (Number.isFinite(a[i]) && Number.isFinite(b[i])) {
      pairs.push([a[i], b[i]])
    }
  }
  if (pairs.length < 3) return null

  const xs = pairs.map(([x]) => x)
  const ys = pairs.map(([, y]) => y)
  const meanX = xs.reduce((s, v) => s + v, 0) / xs.length
  const meanY = ys.reduce((s, v) => s + v, 0) / ys.length

  let num = 0
  let denX = 0
  let denY = 0
  for (let i = 0; i < pairs.length; i += 1) {
    const dx = xs[i] - meanX
    const dy = ys[i] - meanY
    num += dx * dy
    denX += dx * dx
    denY += dy * dy
  }

  const den = Math.sqrt(denX * denY)
  if (den === 0) return null
  return num / den
}

export function calculateCorrelations(
  numericColumns: string[],
  rows: Record<string, string>[],
): CorrelationItem[] {
  const items: CorrelationItem[] = []

  for (let i = 0; i < numericColumns.length; i += 1) {
    for (let j = i + 1; j < numericColumns.length; j += 1) {
      const colA = numericColumns[i]
      const colB = numericColumns[j]
      const valuesA = getNumericValues(colA, rows)
      const valuesB = getNumericValues(colB, rows)

      const alignedA: number[] = []
      const alignedB: number[] = []
      const len = Math.min(valuesA.length, valuesB.length, rows.length)

      for (let k = 0; k < len; k += 1) {
        const a = valuesA[k]
        const b = valuesB[k]
        if (a !== undefined && b !== undefined) {
          alignedA.push(a)
          alignedB.push(b)
        }
      }

      const correlation = pearson(alignedA, alignedB)
      if (correlation !== null && !Number.isNaN(correlation)) {
        items.push({ columnA: colA, columnB: colB, correlation })
      }
    }
  }

  return items.sort(
    (a, b) => Math.abs(b.correlation) - Math.abs(a.correlation),
  )
}

export function buildCorrelationMatrix(
  numericColumns: string[],
  rows: Record<string, string>[],
): { columns: string[]; matrix: number[][] } {
  const matrix = numericColumns.map((colA) =>
    numericColumns.map((colB) => {
      if (colA === colB) return 1
      const a = getNumericValues(colA, rows)
      const b = getNumericValues(colB, rows)
      return pearson(a, b) ?? 0
    }),
  )
  return { columns: numericColumns, matrix }
}

export function interpretCorrelation(value: number): string {
  const abs = Math.abs(value)
  if (abs >= 0.8) {
    return value > 0
      ? '매우 강한 양의 상관관계'
      : '매우 강한 음의 상관관계'
  }
  if (abs >= 0.5) {
    return value > 0 ? '강한 양의 상관관계' : '강한 음의 상관관계'
  }
  if (abs >= 0.3) {
    return value > 0 ? '중간 정도의 양의 상관관계' : '중간 정도의 음의 상관관계'
  }
  return '관계가 거의 없음'
}
