import { useNavigate } from 'react-router-dom'
import { FileUploader } from '../components/FileUploader'
import { useEdaAnalysis } from '../hooks/useEdaAnalysis'
import { useAppStore } from '../store/useAppStore'

export function HomePage() {
  const navigate = useNavigate()
  const { loadFile, loadSampleData } = useEdaAnalysis()
  const isAnalyzing = useAppStore((s) => s.isAnalyzing)
  const error = useAppStore((s) => s.error)
  const setError = useAppStore((s) => s.setError)

  const handleFile = async (file: File) => {
    try {
      await loadFile(file)
      navigate('/preview')
    } catch {
      // error handled in store
    }
  }

  const handleSample = async () => {
    setError(null)
    try {
      await loadSampleData()
      navigate('/preview')
    } catch {
      // error handled in store
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <header className="mb-10 text-center">
        <p className="mb-2 text-sm font-medium text-indigo-600">CSV Auto EDA</p>
        <h1 className="text-4xl font-bold tracking-tight text-slate-900">
          CSV 자동 데이터 분석
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-slate-600">
          CSV 파일을 업로드하면 자동으로 EDA 분석 보고서를 생성합니다. 데이터 분석을
          처음 배우는 사람도 쉽게 이해할 수 있는 설명과 차트를 제공합니다.
        </p>
      </header>

      <FileUploader onFileSelect={handleFile} disabled={isAnalyzing} />

      {error && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={handleSample}
          disabled={isAnalyzing}
          className="rounded-lg border border-indigo-200 bg-white px-5 py-2.5 text-sm font-medium text-indigo-700 hover:bg-indigo-50 disabled:opacity-60"
        >
          예시 데이터로 분석해보기
        </button>
        <a
          href="/sample-data/benz-train-s.csv"
          download
          className="rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          예시 CSV 다운로드
        </a>
      </div>

      <section className="mt-10 rounded-2xl border border-slate-200 bg-white/70 p-6">
        <h2 className="text-lg font-semibold text-slate-800">참고자료</h2>
        <p className="mt-2 text-sm text-slate-600">
          Mercedes-Benz 데이터 EDA 노트북 흐름(df.head, df.info, df.describe, 결측값,
          상관관계)을 앱 기능으로 구현했습니다.
        </p>
        <ul className="mt-3 space-y-1 text-sm text-indigo-700">
          <li>
            <a
              href="https://www.kaggle.com/code/sudalairajkumar/simple-exploration-notebook-mercedes"
              target="_blank"
              rel="noreferrer"
              className="hover:underline"
            >
              Kaggle: Simple Exploration Notebook Mercedes
            </a>
          </li>
        </ul>
      </section>
    </div>
  )
}
