import { Link, Navigate } from 'react-router-dom'
import { AutoChartSection } from '../components/AutoChartSection'
import { CorrelationHeatmap } from '../components/CorrelationHeatmap'
import { MissingValueChart } from '../components/MissingValueChart'
import { NumericStatsTable } from '../components/NumericStatsTable'
import { OutlierTable } from '../components/OutlierTable'
import { ReportViewer } from '../components/ReportViewer'
import { SummaryCards } from '../components/SummaryCards'
import { useEdaAnalysis } from '../hooks/useEdaAnalysis'
import { useAppStore } from '../store/useAppStore'
import { buildCorrelationMatrix } from '../utils/calculateCorrelation'
import type { DashboardTab } from '../types/eda'

const TABS: { id: DashboardTab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'missing', label: 'Missing Values' },
  { id: 'statistics', label: 'Statistics' },
  { id: 'outliers', label: 'Outliers' },
  { id: 'correlation', label: 'Correlation' },
  { id: 'charts', label: 'Charts' },
  { id: 'report', label: 'AI Report' },
]

export function ResultPage() {
  const parsedData = useAppStore((s) => s.parsedData)
  const edaResult = useAppStore((s) => s.edaResult)
  const activeTab = useAppStore((s) => s.activeTab)
  const aiReport = useAppStore((s) => s.aiReport)
  const isGeneratingReport = useAppStore((s) => s.isGeneratingReport)
  const setActiveTab = useAppStore((s) => s.setActiveTab)
  const { generateAiReport } = useEdaAnalysis()

  if (!edaResult) {
    return <Navigate to="/" replace />
  }

  const numericColumns = edaResult.columns
    .filter((c) => c.type === 'numeric')
    .map((c) => c.name)
    .slice(0, 12)
  const { matrix } = buildCorrelationMatrix(numericColumns, parsedData?.rows ?? [])

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-indigo-600">Step 3 · {edaResult.fileName}</p>
          <h1 className="text-2xl font-bold text-slate-900">EDA 결과 대시보드</h1>
        </div>
        <Link to="/" className="text-sm text-slate-500 hover:text-indigo-600">
          ← 새 파일 분석
        </Link>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? 'bg-indigo-600 text-white'
                : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-6">
          <SummaryCards eda={edaResult} />
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h3 className="mb-4 text-lg font-semibold">컬럼 프로필</h3>
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-3">컬럼</th>
                    <th className="px-4 py-3">유형</th>
                    <th className="px-4 py-3">고유값</th>
                    <th className="px-4 py-3">결측률</th>
                    <th className="px-4 py-3">샘플</th>
                  </tr>
                </thead>
                <tbody>
                  {edaResult.columns.slice(0, 30).map((col) => (
                    <tr key={col.name} className="border-t border-slate-100">
                      <td className="px-4 py-2 font-medium">{col.name}</td>
                      <td className="px-4 py-2">
                        <TypeBadge type={col.type} />
                      </td>
                      <td className="px-4 py-2">{col.uniqueCount}</td>
                      <td className="px-4 py-2">{(col.missingRate * 100).toFixed(1)}%</td>
                      <td className="px-4 py-2 text-slate-500">
                        {col.sampleValues.join(', ')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {edaResult.columns.length > 30 && (
                <p className="mt-2 text-xs text-slate-500">
                  상위 30개 컬럼만 표시됩니다.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'missing' && (
        <div className="space-y-6">
          <MissingValueChart data={edaResult.missingValues} />
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3">컬럼</th>
                  <th className="px-4 py-3">결측 개수</th>
                  <th className="px-4 py-3">결측률</th>
                  <th className="px-4 py-3">처리 제안</th>
                </tr>
              </thead>
              <tbody>
                {edaResult.missingValues.map((row) => (
                  <tr key={row.column} className="border-t border-slate-100">
                    <td className="px-4 py-2">{row.column}</td>
                    <td className="px-4 py-2">{row.missingCount}</td>
                    <td className="px-4 py-2">{(row.missingRate * 100).toFixed(1)}%</td>
                    <td className="px-4 py-2 text-slate-600">{row.suggestion}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'statistics' && <NumericStatsTable stats={edaResult.numericStats} />}
      {activeTab === 'outliers' && <OutlierTable outliers={edaResult.outliers} />}
      {activeTab === 'correlation' && (
        <CorrelationHeatmap
          correlations={edaResult.correlations}
          numericColumns={numericColumns}
          matrix={matrix}
        />
      )}
      {activeTab === 'charts' && <AutoChartSection charts={edaResult.charts} />}

      {activeTab === 'report' && (
        <div className="space-y-4">
          {!aiReport && (
            <div className="rounded-xl border border-indigo-100 bg-indigo-50 p-6">
              <p className="text-sm text-indigo-900">
                EDA 계산 결과를 바탕으로 Gemini가 초보자용 분석 보고서를 작성합니다. API
                키가 없으면 기본 보고서가 생성됩니다.
              </p>
              <button
                type="button"
                onClick={() => generateAiReport()}
                disabled={isGeneratingReport}
                className="mt-4 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                {isGeneratingReport ? '보고서 생성 중...' : 'AI 보고서 생성'}
              </button>
            </div>
          )}
          {aiReport && <ReportViewer report={aiReport} />}
        </div>
      )}
    </div>
  )
}

function TypeBadge({ type }: { type: string }) {
  const colors: Record<string, string> = {
    numeric: 'bg-blue-100 text-blue-700',
    categorical: 'bg-emerald-100 text-emerald-700',
    datetime: 'bg-amber-100 text-amber-700',
    text: 'bg-purple-100 text-purple-700',
    id: 'bg-slate-100 text-slate-700',
    unknown: 'bg-gray-100 text-gray-700',
  }
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${colors[type] ?? colors.unknown}`}>
      {type}
    </span>
  )
}
