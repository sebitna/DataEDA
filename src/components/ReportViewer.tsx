import ReactMarkdown from 'react-markdown'
import type { AiReport } from '../types/eda'

interface ReportViewerProps {
  report: AiReport
}

export function ReportViewer({ report }: ReportViewerProps) {
  const downloadMarkdown = () => {
    const blob = new Blob([report.markdown], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${report.title.replace(/\s+/g, '_')}.md`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-xl font-bold text-slate-800">{report.title}</h3>
        <button
          type="button"
          onClick={downloadMarkdown}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          Markdown 다운로드
        </button>
      </div>

      <article className="prose prose-slate max-w-none rounded-xl border border-slate-200 bg-white p-6">
        <ReactMarkdown>{report.markdown}</ReactMarkdown>
      </article>
    </div>
  )
}
