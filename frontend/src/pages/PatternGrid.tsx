import React, { useState, useEffect } from 'react'
import apiService, { Pattern } from '../services/api'

interface Props {
  expansion: string
  prompt: string
  onBack: () => void
}

export default function PatternGrid({ expansion, prompt, onBack }: Props) {
  const [pattern, setPattern] = useState<Pattern | null>(null)
  const [grid, setGrid] = useState<boolean[][]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [exporting, setExporting] = useState(false)

  useEffect(() => {
    const generatePattern = async () => {
      try {
        setError(null)
        const data = await apiService.generatePattern({
          prompt,
          expansion_id: expansion,
          bpm: 120,
          swing: 0,
        })
        setPattern(data)
        setGrid(data.midi_data.grid || Array(8).fill(Array(16).fill(false)))
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to generate pattern'
        setError(message)
        console.error('Failed to generate pattern:', err)
        setGrid(Array(8).fill(null).map(() => Array(16).fill(false)))
      } finally {
        setLoading(false)
      }
    }

    generatePattern()
  }, [prompt, expansion])

  const toggleCell = (row: number, col: number) => {
    const newGrid = grid.map(r => [...r])
    newGrid[row][col] = !newGrid[row][col]
    setGrid(newGrid)
  }

  const handleExport = async () => {
    if (!pattern) return

    try {
      setExporting(true)
      const blob = await apiService.exportPattern(pattern.id)
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `pattern_${pattern.id.slice(0, 8)}.mid`
      link.click()
      URL.revokeObjectURL(url)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to export'
      setError(message)
      console.error('Failed to export:', err)
    } finally {
      setExporting(false)
    }
  }

  if (loading) {
    return (
      <div className="pattern-grid">
        <p className="loading">✨ Generating pattern...</p>
      </div>
    )
  }

  return (
    <div className="pattern-grid">
      <h2>🥁 Generated Pattern</h2>
      {pattern && <p className="pattern-info">{pattern.midi_data.style} • {prompt}</p>}

      {error && <div className="error-message">⚠️ {error}</div>}

      <div className="grid-container">
        <div className="midi-grid">
          {grid.map((row, r) => (
            <div key={r} className="grid-row">
              {row.map((active, c) => (
                <button
                  key={`${r}-${c}`}
                  className={`grid-pad ${active ? 'active' : ''}`}
                  onClick={() => toggleCell(r, c)}
                  aria-label={`Pad ${r}x${c}`}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="controls">
        <button
          onClick={handleExport}
          disabled={!pattern || exporting}
          className="primary"
        >
          {exporting ? '⏳ Exporting...' : '📥 Export as MIDI'}
        </button>
        <button onClick={onBack} className="secondary" disabled={exporting}>
          ← Back
        </button>
      </div>
    </div>
  )
}
