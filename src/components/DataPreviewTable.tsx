import type { ParsedCsvData } from '../types/eda'

interface DataPreviewTableProps {
  data: ParsedCsvData
}

export function DataPreviewTable({ data }: DataPreviewTableProps) {
  const previewRows = data.rows.slice(0, 10)
  const displayHeaders = data.headers.slice(0, 8)

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <InfoCard label="파일명" value={data.fileName} />
        <InfoCard label="행 개수" value={data.rowCount.toLocaleString()} />
        <InfoCard label="열 개수" value={data.columnCount.toLocaleString()} />
      </div>

      <div>
        <h4 className="mb-2 text-sm font-semibold text-slate-700">컬럼 목록</h4>
        <div className="flex flex-wrap gap-2">
          {data.headers.slice(0, 20).map((header) => (
            <span
              key={header}
              className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-700"
            >
              {header}
            </span>
          ))}
          {data.headers.length > 20 && (
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs text-indigo-700">
              +{data.headers.length - 20}개 더
            </span>
          )}
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              {displayHeaders.map((header) => (
                <th key={header} className="whitespace-nowrap px-4 py-3 font-medium">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {previewRows.map((row, idx) => (
              <tr key={idx} className="border-t border-slate-100">
                {displayHeaders.map((header) => (
                  <td key={header} className="max-w-[160px] truncate px-4 py-2 text-slate-700">
                    {String(row[header] ?? '')}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {data.headers.length > 8 && (
          <p className="border-t border-slate-100 px-4 py-2 text-xs text-slate-500">
            미리보기는 앞 10행, 8개 컬럼만 표시됩니다.
          </p>
        )}
      </div>
    </div>
  )
}

function InfoCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 text-lg font-semibold text-slate-800">{value}</p>
    </div>
  )
}
