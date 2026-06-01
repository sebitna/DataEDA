export interface GenerateReportRequest {
  prompt: string
  fileName: string
}

export interface GenerateReportResponse {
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

const GEMINI_MODEL = 'gemini-2.0-flash'

export async function handleGenerateReport(
  body: GenerateReportRequest,
): Promise<GenerateReportResponse> {
  const apiKey = process.env.GEMINI_API_KEY

  if (!apiKey) {
    throw new Error('GEMINI_API_KEY가 설정되지 않았습니다.')
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify({
      systemInstruction: {
        parts: [
          {
            text: 'You are a helpful Korean data analysis tutor. Respond in Korean Markdown.',
          },
        ],
      },
      contents: [
        {
          role: 'user',
          parts: [{ text: body.prompt }],
        },
      ],
      generationConfig: {
        temperature: 0.4,
      },
    }),
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`Gemini API error: ${errorText}`)
  }

  const data = (await response.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[]
  }

  const markdown =
    data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ??
    buildFallbackReportFromFileName(body.fileName)

  return {
    title: `${body.fileName} EDA 분석 보고서`,
    markdown,
  }
}

function buildFallbackReportFromFileName(fileName: string): string {
  return `# ${fileName} EDA 분석 보고서\n\n보고서 생성에 실패했습니다. EDA 탭의 통계 결과를 확인해주세요.`
}
