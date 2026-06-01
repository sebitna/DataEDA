import type { AiReport, EdaResult } from '../types/eda'
import { buildReportPrompt, sanitizeEdaForGpt } from '../utils/buildReportPrompt'

export async function generateReport(edaResult: EdaResult): Promise<AiReport> {
  const payload = sanitizeEdaForGpt(edaResult)
  const prompt = buildReportPrompt(payload)

  const response = await fetch('/api/generate-report', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, fileName: edaResult.fileName }),
  })

  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as { error?: string }
    throw new Error(body.error ?? 'AI 보고서 생성 중 문제가 발생했습니다.')
  }

  return (await response.json()) as AiReport
}
