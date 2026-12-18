import React, { useState } from 'react'
import './App.css'
import PatternInput from './pages/PatternInput'
import ExpansionBrowser from './pages/ExpansionBrowser'
import PatternGrid from './pages/PatternGrid'

type Page = 'input' | 'expansions' | 'pattern' | 'preview'

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('input')
  const [expansion, setExpansion] = useState<string>('')
  const [prompt, setPrompt] = useState<string>('')

  const handleSelectExpansion = (expId: string) => {
    setExpansion(expId)
    setCurrentPage('input')
  }

  const handleGeneratePattern = async (input: string) => {
    setPrompt(input)
    setCurrentPage('pattern')
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>🎹 Maschine Agent Instrument</h1>
        <p>AI-powered drum pattern generator</p>
      </header>

      <main className="app-main">
        {currentPage === 'input' && (
          <PatternInput
            expansion={expansion}
            onSelectExpansion={() => setCurrentPage('expansions')}
            onGenerate={handleGeneratePattern}
          />
        )}

        {currentPage === 'expansions' && (
          <ExpansionBrowser onSelect={handleSelectExpansion} />
        )}

        {currentPage === 'pattern' && (
          <PatternGrid
            expansion={expansion}
            prompt={prompt}
            onBack={() => setCurrentPage('input')}
          />
        )}
      </main>
    </div>
  )
}
