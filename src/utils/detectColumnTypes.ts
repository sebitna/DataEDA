import type { ColumnProfile, ColumnType } from '../types/eda'

const ID_PATTERNS = /^(id|uuid|guid|.*_id|.*id$|no$|num$|code$|index)$/i
const DATE_PATTERNS =
  /^(date|time|datetime|timestamp|created|updated|.*_at|.*_date|.*_time|year|month|day)$/i
const PII_PATTERNS =
  /^(name|email|phone|address|ssn|password|card|customer_id|user_id)$/i

function isEmpty(value: unknown): boolean {
  return value === null || value === undefined || String(value).trim() === ''
}

function parseNumber(value: string): number | null {
  const trimmed = value.trim().replace(/,/g, '')
  if (trimmed === '') return null
  const num = Number(trimmed)
  return Number.isFinite(num) ? num : null
}

function isLikelyDate(values: string[]): boolean {
  const samples = values.filter((v) => v.trim()).slice(0, 20)
  if (samples.length === 0) return false
  const dateLike = samples.filter((v) => {
    const parsed = Date.parse(v)
    return !Number.isNaN(parsed) && /\d{4}|\d{2}[/-]\d{2}/.test(v)
  })
  return dateLike.length / samples.length >= 0.7
}

function detectType(
  columnName: string,
  values: string[],
  uniqueCount: number,
  rowCount: number,
): ColumnType {
  const nonEmpty = values.filter((v) => !isEmpty(v))
  if (nonEmpty.length === 0) return 'unknown'

  if (ID_PATTERNS.test(columnName) || PII_PATTERNS.test(columnName)) {
    if (uniqueCount / rowCount > 0.9) return 'id'
  }

  if (DATE_PATTERNS.test(columnName) || isLikelyDate(nonEmpty)) {
    return 'datetime'
  }

  const numericValues = nonEmpty.map(parseNumber)
  const numericCount = numericValues.filter((v) => v !== null).length
  const numericRatio = numericCount / nonEmpty.length

  if (numericRatio >= 0.95) {
    return 'numeric'
  }

  const avgLength =
    nonEmpty.reduce((sum, v) => sum + v.length, 0) / nonEmpty.length
  const cardinalityRatio = uniqueCount / rowCount

  if (avgLength > 40 || (avgLength > 20 && cardinalityRatio > 0.5)) {
    return 'text'
  }

  if (uniqueCount <= Math.min(50, rowCount * 0.5)) {
    return 'categorical'
  }

  if (cardinalityRatio > 0.9) return 'id'
  return 'categorical'
}

function missingSuggestion(type: ColumnType, missingRate: number): string {
  if (missingRate === 0) return '결측값 없음'
  if (missingRate >= 0.5) return '분석 제외 검토'
  if (type === 'numeric') return '평균 또는 중앙값 대체 가능'
  if (type === 'categorical') return '최빈값 대체 가능'
  return '결측 원인 확인 후 처리'
}

export function profileColumns(
  headers: string[],
  rows: Record<string, string>[],
): ColumnProfile[] {
  const rowCount = rows.length

  return headers.map((name) => {
    const values = rows.map((row) => String(row[name] ?? ''))
    const nonEmpty = values.filter((v) => !isEmpty(v))
    const uniqueCount = new Set(nonEmpty.map((v) => v.trim())).size
    const missingCount = values.filter(isEmpty).length
    const missingRate = rowCount > 0 ? missingCount / rowCount : 0
    const type = detectType(name, values, uniqueCount, rowCount)

    return {
      name,
      type,
      missingCount,
      missingRate,
      uniqueCount,
      sampleValues: [...new Set(nonEmpty.map((v) => v.trim()))].slice(0, 5),
      suggestion: missingSuggestion(type, missingRate),
    }
  })
}

export function isSensitiveColumn(name: string): boolean {
  return PII_PATTERNS.test(name) || ID_PATTERNS.test(name)
}
