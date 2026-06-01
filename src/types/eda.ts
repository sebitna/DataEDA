export type ColumnType =
  | 'numeric'
  | 'categorical'
  | 'datetime'
  | 'text'
  | 'id'
  | 'unknown'

export interface ColumnProfile {
  name: string
  type: ColumnType
  missingCount: number
  missingRate: number
  uniqueCount: number
  sampleValues: string[]
  suggestion?: string
}

export interface NumericStats {
  column: string
  mean: number
  median: number
  min: number
  max: number
  standardDeviation: number
  q1: number
  q3: number
  skewness: number
  kurtosis: number
}

export interface OutlierSummary {
  column: string
  outlierCount: number
  outlierRate: number
  lowerBound: number
  upperBound: number
  method: 'iqr'
}

export interface CorrelationItem {
  columnA: string
  columnB: string
  correlation: number
}

export interface MissingValueSummary {
  column: string
  missingCount: number
  missingRate: number
  suggestion: string
}

export interface ChartData {
  id: string
  title: string
  type: 'histogram' | 'bar' | 'boxplot' | 'heatmap' | 'missing'
  column?: string
  data: Record<string, unknown>[]
}

export interface ParsedCsvData {
  fileName: string
  headers: string[]
  rows: Record<string, string>[]
  rowCount: number
  columnCount: number
}

export interface EdaResult {
  fileName: string
  rowCount: number
  columnCount: number
  columns: ColumnProfile[]
  numericStats: NumericStats[]
  outliers: OutlierSummary[]
  correlations: CorrelationItem[]
  missingValues: MissingValueSummary[]
  duplicateRowCount: number
  charts: ChartData[]
}

export interface AiReport {
  title: string
  markdown: string
  structured?: {
    title: string
    overview: string
    dataQuality: string
    missingValueAnalysis: string
    outlierAnalysis: string
    keyInsights: string[]
    recommendations: string[]
    appIdeas: string[]
  }
}

export type DashboardTab =
  | 'overview'
  | 'missing'
  | 'statistics'
  | 'outliers'
  | 'correlation'
  | 'charts'
  | 'report'
