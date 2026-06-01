import { create } from 'zustand'
import type { AiReport, DashboardTab, EdaResult, ParsedCsvData } from '../types/eda'

interface AppState {
  parsedData: ParsedCsvData | null
  edaResult: EdaResult | null
  aiReport: AiReport | null
  activeTab: DashboardTab
  isAnalyzing: boolean
  isGeneratingReport: boolean
  error: string | null
  setParsedData: (data: ParsedCsvData | null) => void
  setEdaResult: (result: EdaResult | null) => void
  setAiReport: (report: AiReport | null) => void
  setActiveTab: (tab: DashboardTab) => void
  setIsAnalyzing: (value: boolean) => void
  setIsGeneratingReport: (value: boolean) => void
  setError: (message: string | null) => void
  reset: () => void
}

export const useAppStore = create<AppState>((set) => ({
  parsedData: null,
  edaResult: null,
  aiReport: null,
  activeTab: 'overview',
  isAnalyzing: false,
  isGeneratingReport: false,
  error: null,
  setParsedData: (parsedData) => set({ parsedData }),
  setEdaResult: (edaResult) => set({ edaResult }),
  setAiReport: (aiReport) => set({ aiReport }),
  setActiveTab: (activeTab) => set({ activeTab }),
  setIsAnalyzing: (isAnalyzing) => set({ isAnalyzing }),
  setIsGeneratingReport: (isGeneratingReport) => set({ isGeneratingReport }),
  setError: (error) => set({ error }),
  reset: () =>
    set({
      parsedData: null,
      edaResult: null,
      aiReport: null,
      activeTab: 'overview',
      isAnalyzing: false,
      isGeneratingReport: false,
      error: null,
    }),
}))
