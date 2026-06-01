import type { EdaResult } from '../types/eda'
import { isSensitiveColumn } from './detectColumnTypes'
import { interpretCorrelation } from './calculateCorrelation'

export interface ReportPayload {
  rowCount: number
  columnCount: number
  fileName: string
  duplicateRowCount: number
  columns: {
    name: string
    type: string
    missingRate: number
    uniqueCount: number
  }[]
  missingValues: {
    column: string
    missingRate: number
    suggestion: string
  }[]
  numericStats: {
    column: string
    mean: number
    median: number
    min: number
    max: number
    standardDeviation: number
  }[]
  outliers: {
    column: string
    outlierCount: number
    outlierRate: number
  }[]
  correlations: {
    columnA: string
    columnB: string
    correlation: number
    interpretation: string
  }[]
}

export function sanitizeEdaForGpt(eda: EdaResult): ReportPayload {
  const maskName = (name: string) =>
    isSensitiveColumn(name) ? '[민감 컬럼]' : name

  return {
    fileName: eda.fileName,
    rowCount: eda.rowCount,
    columnCount: eda.columnCount,
    duplicateRowCount: eda.duplicateRowCount,
    columns: eda.columns.map((c) => ({
      name: maskName(c.name),
      type: c.type,
      missingRate: Number((c.missingRate * 100).toFixed(2)),
      uniqueCount: c.uniqueCount,
    })),
    missingValues: eda.missingValues
      .filter((m) => m.missingCount > 0)
      .slice(0, 20)
      .map((m) => ({
        column: maskName(m.column),
        missingRate: Number((m.missingRate * 100).toFixed(2)),
        suggestion: m.suggestion,
      })),
    numericStats: eda.numericStats.slice(0, 20).map((s) => ({
      column: maskName(s.column),
      mean: Number(s.mean.toFixed(4)),
      median: Number(s.median.toFixed(4)),
      min: Number(s.min.toFixed(4)),
      max: Number(s.max.toFixed(4)),
      standardDeviation: Number(s.standardDeviation.toFixed(4)),
    })),
    outliers: eda.outliers.slice(0, 15).map((o) => ({
      column: maskName(o.column),
      outlierCount: o.outlierCount,
      outlierRate: Number((o.outlierRate * 100).toFixed(2)),
    })),
    correlations: eda.correlations.slice(0, 15).map((c) => ({
      columnA: maskName(c.columnA),
      columnB: maskName(c.columnB),
      correlation: Number(c.correlation.toFixed(4)),
      interpretation: interpretCorrelation(c.correlation),
    })),
  }
}

export function buildReportPrompt(payload: ReportPayload): string {
  return `당신은 데이터 분석 입문자를 돕는 친절한 EDA 튜터입니다.

아래 EDA 계산 결과를 바탕으로 CSV 데이터 분석 보고서를 작성하세요.

요구사항:
1. 초보자가 이해할 수 있는 쉬운 한국어로 작성하세요.
2. 어려운 통계 용어는 간단히 풀어서 설명하세요.
3. 데이터의 품질 문제를 구체적으로 설명하세요.
4. 주요 인사이트를 5개 이상 제시하세요.
5. 추가 분석 방향을 제안하세요.
6. 데이터 기반 웹앱 아이디어도 3개 제안하세요.
7. 과장된 결론은 피하고, 데이터에서 확인 가능한 내용만 말하세요.

보고서 구조 (Markdown):
- 데이터 개요
- 컬럼 구성 설명
- 데이터 품질 진단
- 결측값 분석
- 이상값 분석
- 주요 통계 요약
- 상관관계 해석
- 핵심 인사이트
- 추가 분석 제안
- 바이브코딩 앱 아이디어
- 초보자를 위한 쉬운 해설

EDA 결과:
${JSON.stringify(payload, null, 2)}`
}

export function buildFallbackReport(eda: EdaResult): string {
  const highMissing = eda.missingValues.filter((m) => m.missingRate > 0.5)
  const topCorr = eda.correlations.slice(0, 3)
  const typeSummary = eda.columns.reduce<Record<string, number>>((acc, col) => {
    acc[col.type] = (acc[col.type] ?? 0) + 1
    return acc
  }, {})

  return `# ${eda.fileName} EDA 분석 보고서

> Gemini API 키가 설정되지 않아 자동 생성된 기본 보고서입니다. \`.env.local\`에 \`GEMINI_API_KEY\`를 설정하면 AI 해석 보고서를 받을 수 있습니다.

## 데이터 개요

- **행 수**: ${eda.rowCount.toLocaleString()}개
- **열 수**: ${eda.columnCount.toLocaleString()}개
- **중복 행**: ${eda.duplicateRowCount.toLocaleString()}개

## 컬럼 구성

${Object.entries(typeSummary)
  .map(([type, count]) => `- ${type}: ${count}개`)
  .join('\n')}

## 데이터 품질 진단

- 결측값이 있는 컬럼: ${eda.missingValues.filter((m) => m.missingCount > 0).length}개
- 이상값이 탐지된 숫자형 컬럼: ${eda.outliers.length}개
${highMissing.length > 0 ? `- 결측률 50% 이상 컬럼: ${highMissing.map((m) => m.column).join(', ')}` : '- 결측률 50% 이상인 컬럼은 없습니다.'}

## 핵심 인사이트

1. 데이터는 ${eda.rowCount}행, ${eda.columnCount}열로 구성되어 있습니다.
2. 숫자형 컬럼 ${eda.numericStats.length}개에 대해 기초 통계를 계산했습니다.
3. ${eda.duplicateRowCount > 0 ? `중복 행이 ${eda.duplicateRowCount}개 발견되었습니다.` : '완전 중복 행은 발견되지 않았습니다.'}
${topCorr[0] ? `4. ${topCorr[0].columnA}와 ${topCorr[0].columnB}의 상관계수는 ${topCorr[0].correlation.toFixed(3)}입니다.` : '4. 상관관계를 계산할 숫자형 컬럼 쌍이 충분하지 않습니다.'}
5. 차트 탭에서 분포와 결측률을 시각적으로 확인할 수 있습니다.

## 추가 분석 제안

- 결측값 처리 전략 수립 (삭제 vs 대체)
- 범주형 변수 인코딩 검토
- 이상값 원인 확인 (입력 오류 vs 실제 특이값)

## 바이브코딩 앱 아이디어

1. CSV 업로드형 KPI 대시보드
2. 결측값 자동 정제 도구
3. 컬럼별 자동 차트 생성기
`
}
