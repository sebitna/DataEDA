import { Link, Navigate, useNavigate } from 'react-router-dom'
import { DataPreviewTable } from '../components/DataPreviewTable'
import { useEdaAnalysis } from '../hooks/useEdaAnalysis'
import { useAppStore } from '../store/useAppStore'

export function PreviewPage() {
  const parsedData = useAppStore((s) => s.parsedData)
  const isAnalyzing = useAppStore((s) => s.isAnalyzing)
  const { runAnalysis } = useEdaAnalysis()
  const navigate = useNavigate()

  if (!parsedData) {
    return <Navigate to="/" replace />
  }

  const handleStartEda = async () => {
    await runAnalysis(parsedData)
    navigate('/results')
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <p className="text-sm text-indigo-600">Step 2</p>
          <h1 className="text-2xl font-bold text-slate-900">데이터 미리보기</h1>
        </div>
        <Link to="/" className="text-sm text-slate-500 hover:text-indigo-600">
          ← 다시 업로드
        </Link>
      </div>

      <DataPreviewTable data={parsedData} />

      <div className="mt-8 flex justify-center">
        <button
          type="button"
          onClick={handleStartEda}
          disabled={isAnalyzing}
          className="rounded-lg bg-indigo-600 px-8 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {isAnalyzing ? '분석 중...' : 'EDA 시작하기'}
        </button>
      </div>
    </div>
  )
}
