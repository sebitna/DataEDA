import Papa from 'papaparse'
import type { ParsedCsvData } from '../types/eda'

const MAX_FILE_SIZE = 10 * 1024 * 1024

export class CsvParseError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'CsvParseError'
  }
}

export function validateCsvFile(file: File): void {
  if (!file.name.toLowerCase().endsWith('.csv')) {
    throw new CsvParseError('CSV 파일만 업로드할 수 있습니다.')
  }
  if (file.size > MAX_FILE_SIZE) {
    throw new CsvParseError(
      '파일 크기가 너무 큽니다. 10MB 이하 파일을 사용해주세요.',
    )
  }
  if (file.size === 0) {
    throw new CsvParseError('데이터가 비어 있습니다.')
  }
}

async function readFileAsText(file: File, encoding?: string): Promise<string> {
  if (encoding) {
    const buffer = await file.arrayBuffer()
    const decoder = new TextDecoder(encoding)
    return decoder.decode(buffer)
  }
  return file.text()
}

function parseCsvText(text: string, fileName: string): ParsedCsvData {
  const result = Papa.parse<Record<string, string>>(text, {
    header: true,
    skipEmptyLines: true,
    dynamicTyping: false,
  })

  if (result.errors.length > 0 && result.data.length === 0) {
    throw new CsvParseError(
      '파일을 읽을 수 없습니다. UTF-8 또는 CP949 형식인지 확인해주세요.',
    )
  }

  const headers = result.meta.fields?.filter(Boolean) ?? []
  if (headers.length === 0) {
    throw new CsvParseError('첫 번째 행에 컬럼명이 있는 CSV를 사용해주세요.')
  }

  const rows = result.data.filter((row) =>
    Object.values(row).some((value) => String(value ?? '').trim() !== ''),
  )

  if (rows.length === 0) {
    throw new CsvParseError('데이터가 비어 있습니다.')
  }

  return {
    fileName,
    headers,
    rows,
    rowCount: rows.length,
    columnCount: headers.length,
  }
}

function looksGarbled(text: string): boolean {
  const sample = text.slice(0, 2000)
  const replacementCount = (sample.match(/\uFFFD/g) ?? []).length
  return replacementCount > 3
}

export async function parseCsvFile(file: File): Promise<ParsedCsvData> {
  validateCsvFile(file)

  let text = await readFileAsText(file)
  if (looksGarbled(text)) {
    try {
      text = await readFileAsText(file, 'euc-kr')
    } catch {
      // keep UTF-8 result
    }
  }

  return parseCsvText(text, file.name)
}

export async function parseCsvFromUrl(url: string, fileName: string): Promise<ParsedCsvData> {
  const response = await fetch(url)
  if (!response.ok) {
    throw new CsvParseError('예시 데이터를 불러오지 못했습니다.')
  }
  const text = await response.text()
  return parseCsvText(text, fileName)
}
