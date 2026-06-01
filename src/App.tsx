import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import { HomePage } from './pages/HomePage'
import { PreviewPage } from './pages/PreviewPage'
import { ResultPage } from './pages/ResultPage'

function AppLayout() {
  return (
    <div className="min-h-screen">
      <nav className="border-b border-slate-200/80 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <Link to="/" className="text-lg font-bold text-indigo-700">
            📊 CSV Auto EDA
          </Link>
          <p className="hidden text-sm text-slate-500 sm:block">
            계산은 코드가, 해석은 AI가
          </p>
        </div>
      </nav>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/preview" element={<PreviewPage />} />
        <Route path="/results" element={<ResultPage />} />
      </Routes>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  )
}
