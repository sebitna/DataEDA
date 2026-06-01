import type { NumericStats } from '../types/eda'

function parseNumber(value: string): number | null {
  const trimmed = value.trim().replace(/,/g, '')
  if (trimmed === '') return null
  const num = Number(trimmed)
  return Number.isFinite(num) ? num : null
}

function quantile(sorted: number[], q: number): number {
  if (sorted.length === 0) return 0
  const pos = (sorted.length - 1) * q
  const base = Math.floor(pos)
  const rest = pos - base
  if (sorted[base + 1] !== undefined) {
    return sorted[base] + rest * (sorted[base + 1] - sorted[base])
  }
  return sorted[base]
}

function mean(values: number[]): number {
  if (values.length === 0) return 0
  return values.reduce((a, b) => a + b, 0) / values.length
}

function stdDev(values: number[], avg: number): number {
  if (values.length < 2) return 0
  const variance =
    values.reduce((sum, v) => sum + (v - avg) ** 2, 0) / (values.length - 1)
  return Math.sqrt(variance)
}

function skewness(values: number[], avg: number, sd: number): number {
  if (values.length < 3 || sd === 0) return 0
  const n = values.length
  const m3 =
    values.reduce((sum, v) => sum + (v - avg) ** 3, 0) / n
  return m3 / sd ** 3
}

function kurtosis(values: number[], avg: number, sd: number): number {
  if (values.length < 4 || sd === 0) return 0
  const n = values.length
  const m4 =
    values.reduce((sum, v) => sum + (v - avg) ** 4, 0) / n
  return m4 / sd ** 4 - 3
}

export function calculateNumericStats(
  columnName: string,
  rows: Record<string, string>[],
): NumericStats | null {
  const values = rows
    .map((row) => parseNumber(String(row[columnName] ?? '')))
    .filter((v): v is number => v !== null)

  if (values.length === 0) return null

  const sorted = [...values].sort((a, b) => a - b)
  const avg = mean(values)
  const sd = stdDev(values, avg)

  return {
    column: columnName,
    mean: avg,
    median: quantile(sorted, 0.5),
    min: sorted[0],
    max: sorted[sorted.length - 1],
    standardDeviation: sd,
    q1: quantile(sorted, 0.25),
    q3: quantile(sorted, 0.75),
    skewness: skewness(values, avg, sd),
    kurtosis: kurtosis(values, avg, sd),
  }
}

export function getNumericValues(
  columnName: string,
  rows: Record<string, string>[],
): number[] {
  return rows
    .map((row) => parseNumber(String(row[columnName] ?? '')))
    .filter((v): v is number => v !== null)
}
