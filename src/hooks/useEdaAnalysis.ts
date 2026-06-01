import { useCallback } from 'react'
import { generateReport } from '../api/reportApi'
import { useAppStore } from '../store/useAppStore'
import { parseCsvFile, parseCsvFromUrl } from '../utils/parseCsv'
import { runEdaAnalysis } from '../utils/runEdaAnalysis'
import { buildFallbackReport } from '../utils/buildReportPrompt'

export function useEdaAnalysis() {
  const {
    setParsedData,
    setEdaResult,
    setAiReport,
    setIsAnalyzing,
    setIsGeneratingReport,
    setError,
    setActiveTab,
    reset,
  } = useAppStore()

  const loadFile = useCallback(
    async (file: File) => {
      setError(null)
      setIsAnalyzing(true)
      try {
        const parsed = await parseCsvFile(file)
        setParsedData(parsed)
        return parsed
      } catch (error) {
        const message =
          error instanceof Error ? error.message : '파일 처리 중 오류가 발생했습니다.'
        setError(message)
        throw error
      } finally {
        setIsAnalyzing(false)
      }
    },
    [setError, setIsAnalyzing, setParsedData],
  )

  const loadSampleData = useCallback(async () => {
    setError(null)
    setIsAnalyzing(true)
    try {
      const parsed = await parseCsvFromUrl(
        '/sample-data/benz-train-s.csv',
        'benz-train-s.csv',
      )
      setParsedData(parsed)
      return parsed
    } catch (error) {
      const message =
        error instanceof Error ? error.message : '예시 데이터 로드에 실패했습니다.'
      setError(message)
      throw error
    } finally {
      setIsAnalyzing(false)
    }
  }, [setError, setIsAnalyzing, setParsedData])

  const runAnalysis = useCallback(
    async (parsed = useAppStore.getState().parsedData) => {
      if (!parsed) return null
      setError(null)
      setIsAnalyzing(true)
      try {
        const result = runEdaAnalysis(parsed)
        setEdaResult(result)
        setActiveTab('overview')
        return result
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'EDA 분석 중 오류가 발생했습니다.'
        setError(message)
        throw error
      } finally {
        setIsAnalyzing(false)
      }
    },
    [setActiveTab, setEdaResult, setError, setIsAnalyzing],
  )

  const generateAiReport = useCallback(async () => {
    const edaResult = useAppStore.getState().edaResult
    if (!edaResult) return null

    setError(null)
    setIsGeneratingReport(true)
    try {
      const report = await generateReport(edaResult)
      setAiReport(report)
      setActiveTab('report')
      return report
    } catch {
      const fallback = {
        title: `${edaResult.fileName} EDA 분석 보고서`,
        markdown: buildFallbackReport(edaResult),
      }
      setAiReport(fallback)
      setActiveTab('report')
      return fallback
    } finally {
      setIsGeneratingReport(false)
    }
  }, [setActiveTab, setAiReport, setError, setIsGeneratingReport])

  return {
    loadFile,
    loadSampleData,
    runAnalysis,
    generateAiReport,
    reset,
  }
}
