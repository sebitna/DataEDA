import { handleGenerateReport } from '../lib/generateReport'

interface ApiRequest {
  method?: string
  body?: { prompt: string; fileName: string }
}

interface ApiResponse {
  status: (code: number) => ApiResponse
  json: (body: unknown) => void
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const result = await handleGenerateReport(req.body as { prompt: string; fileName: string })
    return res.status(200).json(result)
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Unknown server error'
    return res.status(500).json({ error: message })
  }
}
