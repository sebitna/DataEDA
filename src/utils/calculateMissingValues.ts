import type { MissingValueSummary } from '../types/eda'
import type { ColumnProfile } from '../types/eda'

export function buildMissingValues(
  columns: ColumnProfile[],
): MissingValueSummary[] {
  return columns
    .map((col) => ({
      column: col.name,
      missingCount: col.missingCount,
      missingRate: col.missingRate,
      suggestion: col.suggestion ?? '결측 원인 확인 후 처리',
    }))
    .sort((a, b) => b.missingRate - a.missingRate)
}

export function countDuplicateRows(rows: Record<string, string>[]): number {
  const seen = new Set<string>()
  let duplicates = 0

  for (const row of rows) {
    const key = JSON.stringify(row)
    if (seen.has(key)) {
      duplicates += 1
    } else {
      seen.add(key)
    }
  }

  return duplicates
}
