import React, { useState } from 'react'
import './App.css'
import './pages/pages.css'
import PatternInput from './pages/PatternInput'
import ExpansionBrowser from './pages/ExpansionBrowser'
import PatternGrid from './pages/PatternGrid'

type Page = 'input' | 'expansions' | 'pattern'

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('input')
  const [expansion, setExpansion] = useState<string>('')
  const [expansionName, setExpansionName] = useState<string>('')
  const [prompt, setPrompt] = useState<string>('')

  const handleSelectExpansion = (expId: string, name?: string) => {
    setExpansion(expId)
    setExpansionName(name || expId)
    setCurrentPage('input')
  }

  const handleGeneratePattern = (input: string) => {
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
            expansionName={expansionName}
            onSelectExpansion={() => setCurrentPage('expansions')}
            onGenerate={handleGeneratePattern}
          />
        )}

        {currentPage === 'expansions' && (
          <ExpansionBrowser
            onSelect={(expId, name) => handleSelectExpansion(expId, name)}
          />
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
