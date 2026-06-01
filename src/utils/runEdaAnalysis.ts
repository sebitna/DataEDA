import type { ChartData, EdaResult, ParsedCsvData } from '../types/eda'
import { profileColumns } from './detectColumnTypes'
import { buildMissingValues, countDuplicateRows } from './calculateMissingValues'
import { calculateNumericStats, getNumericValues } from './calculateSummary'
import { detectOutliersIqr } from './calculateOutliers'
import {
  buildCorrelationMatrix,
  calculateCorrelations,
} from './calculateCorrelation'

function buildHistogram(
  column: string,
  rows: Record<string, string>[],
): ChartData {
  const values = getNumericValues(column, rows)
  if (values.length === 0) {
    return { id: `hist-${column}`, title: `${column} 분포`, type: 'histogram', column, data: [] }
  }

  const min = Math.min(...values)
  const max = Math.max(...values)
  const binCount = Math.min(20, Math.max(5, Math.ceil(Math.sqrt(values.length))))
  const binSize = (max - min) / binCount || 1

  const bins = Array.from({ length: binCount }, (_, i) => ({
    bin: `${(min + i * binSize).toFixed(1)}~${(min + (i + 1) * binSize).toFixed(1)}`,
    count: 0,
  }))

  for (const value of values) {
    let idx = Math.floor((value - min) / binSize)
    if (idx >= binCount) idx = binCount - 1
    if (idx < 0) idx = 0
    bins[idx].count += 1
  }

  return {
    id: `hist-${column}`,
    title: `${column} 히스토그램`,
    type: 'histogram',
    column,
    data: bins,
  }
}

function buildBoxplot(column: string, rows: Record<string, string>[]): ChartData {
  const stats = calculateNumericStats(column, rows)
  if (!stats) {
    return { id: `box-${column}`, title: `${column} 박스플롯`, type: 'boxplot', column, data: [] }
  }

  return {
    id: `box-${column}`,
    title: `${column} 박스플롯`,
    type: 'boxplot',
    column,
    data: [
      {
        column,
        min: stats.min,
        q1: stats.q1,
        median: stats.median,
        q3: stats.q3,
        max: stats.max,
      },
    ],
  }
}

function buildCategoricalBar(
  column: string,
  rows: Record<string, string>[],
): ChartData {
  const counts = new Map<string, number>()
  for (const row of rows) {
    const value = String(row[column] ?? '').trim() || '(빈값)'
    counts.set(value, (counts.get(value) ?? 0) + 1)
  }

  const data = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([category, count]) => ({ category, count }))

  return {
    id: `bar-${column}`,
    title: `${column} 상위 빈도`,
    type: 'bar',
    column,
    data,
  }
}

function buildMissingChart(missingValues: ReturnType<typeof buildMissingValues>): ChartData {
  const data = missingValues
    .filter((m) => m.missingCount > 0)
    .slice(0, 15)
    .map((m) => ({
      column: m.column,
      rate: Number((m.missingRate * 100).toFixed(2)),
    }))

  return {
    id: 'missing-chart',
    title: '컬럼별 결측률 (%)',
    type: 'missing',
    data,
  }
}

function buildHeatmap(
  numericColumns: string[],
  rows: Record<string, string>[],
): ChartData {
  const limited = numericColumns.slice(0, 12)
  const { columns, matrix } = buildCorrelationMatrix(limited, rows)
  const data: Record<string, unknown>[] = []

  for (let i = 0; i < columns.length; i += 1) {
    for (let j = 0; j < columns.length; j += 1) {
      data.push({
        x: columns[j],
        y: columns[i],
        value: Number(matrix[i][j].toFixed(3)),
      })
    }
  }

  return {
    id: 'correlation-heatmap',
    title: '상관관계 히트맵',
    type: 'heatmap',
    data,
  }
}

export function runEdaAnalysis(parsed: ParsedCsvData): EdaResult {
  const { headers, rows, fileName, rowCount, columnCount } = parsed
  const columns = profileColumns(headers, rows)
  const numericColumns = columns
    .filter((c) => c.type === 'numeric')
    .map((c) => c.name)
  const categoricalColumns = columns
    .filter((c) => c.type === 'categorical')
    .slice(0, 5)
    .map((c) => c.name)

  const numericStats = numericColumns
    .map((col) => calculateNumericStats(col, rows))
    .filter((s): s is NonNullable<typeof s> => s !== null)

  const outliers = numericColumns
    .map((col) => detectOutliersIqr(col, rows))
    .filter((o): o is NonNullable<typeof o> => o !== null && o.outlierCount > 0)

  const missingValues = buildMissingValues(columns)
  const correlations = calculateCorrelations(numericColumns.slice(0, 20), rows)

  const charts: ChartData[] = [
    buildMissingChart(missingValues),
    ...numericColumns.slice(0, 4).map((col) => buildHistogram(col, rows)),
    ...numericColumns.slice(0, 4).map((col) => buildBoxplot(col, rows)),
    ...categoricalColumns.map((col) => buildCategoricalBar(col, rows)),
  ]

  if (numericColumns.length >= 2) {
    charts.push(buildHeatmap(numericColumns, rows))
  }

  return {
    fileName,
    rowCount,
    columnCount,
    columns,
    numericStats,
    outliers,
    correlations,
    missingValues,
    duplicateRowCount: countDuplicateRows(rows),
    charts,
  }
}
