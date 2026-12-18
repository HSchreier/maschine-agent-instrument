import React, { useState, useEffect } from 'react'
import axios from 'axios'

interface Props {
  expansion: string
  prompt: string
  onBack: () => void
}

export default function PatternGrid({ expansion, prompt, onBack }: Props) {
  const [grid, setGrid] = useState<boolean[][]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const generatePattern = async () => {
      try {
        const res = await axios.post('http://localhost:8000/api/v1/patterns/generate', {
          prompt,
          expansion_id: expansion,
          bpm: 120,
          swing: 0
        })
        setGrid(res.data.midi_data.grid || [])
      } catch (err) {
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
    try {
      const res = await axios.post('http://localhost:8000/api/v1/patterns/0/export')
      const link = document.createElement('a')
      link.href = `data:audio/midi;base64,${btoa(String.fromCharCode(...new Uint8Array(Buffer.from(res.data.midi_data, 'hex'))))}`
      link.download = 'pattern.mid'
      link.click()
    } catch (err) {
      console.error('Failed to export:', err)
    }
  }

  if (loading) {
    return <div className="pattern-grid"><p>Generating pattern...</p></div>
  }

  return (
    <div className="pattern-grid">
      <h2>Generated Pattern</h2>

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
        <button onClick={handleExport} className="primary">
          Export as MIDI
        </button>
        <button onClick={onBack} className="secondary">
          Back
        </button>
      </div>
    </div>
  )
}
