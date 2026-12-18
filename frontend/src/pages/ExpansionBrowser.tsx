import React, { useState, useEffect } from 'react'
import apiService, { Expansion } from '../services/api'

interface Props {
  onSelect: (expId: string, name: string) => void
}

export default function ExpansionBrowser({ onSelect }: Props) {
  const [expansions, setExpansions] = useState<Expansion[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')

  useEffect(() => {
    const fetchExpansions = async () => {
      try {
        setError(null)
        const data = await apiService.listExpansions(114)
        setExpansions(data)
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load expansions'
        setError(message)
        console.error('Failed to fetch expansions:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchExpansions()
  }, [])

  const filtered = expansions.filter(e =>
    e.name.toLowerCase().includes(search.toLowerCase()) ||
    e.category.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="expansion-browser">
      <h2>Select an Expansion</h2>

      <input
        type="text"
        placeholder="Search expansions..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="search-input"
        disabled={loading || !!error}
      />

      {error && <div className="error-message">⚠️ {error}</div>}

      {loading ? (
        <p className="loading">Loading {expansions.length}/114 expansions...</p>
      ) : (
        <div className="expansions-grid">
          {filtered.length > 0 ? (
            filtered.map((exp) => (
              <button
                key={exp.id}
                onClick={() => onSelect(exp.id, exp.name)}
                className="expansion-card"
                style={{ borderLeftColor: exp.color_hex }}
              >
                <h3>{exp.name}</h3>
                <p className="category">{exp.category}</p>
                <p className="sounds">{exp.drum_sounds.join(' • ')}</p>
              </button>
            ))
          ) : (
            <p className="no-results">No expansions found</p>
          )}
        </div>
      )}
    </div>
  )
}
