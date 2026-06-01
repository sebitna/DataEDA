import type { OutlierSummary } from '../types/eda'
import { calculateNumericStats, getNumericValues } from './calculateSummary'

export function detectOutliersIqr(
  columnName: string,
  rows: Record<string, string>[],
): OutlierSummary | null {
  const stats = calculateNumericStats(columnName, rows)
  if (!stats) return null

  const values = getNumericValues(columnName, rows)
  const iqr = stats.q3 - stats.q1
  const lowerBound = stats.q1 - 1.5 * iqr
  const upperBound = stats.q3 + 1.5 * iqr
  const outliers = values.filter((v) => v < lowerBound || v > upperBound)

  return {
    column: columnName,
    outlierCount: outliers.length,
    outlierRate: values.length > 0 ? outliers.length / values.length : 0,
    lowerBound,
    upperBound,
    method: 'iqr',
  }
}
