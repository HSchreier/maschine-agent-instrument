import React, { useState, useEffect } from 'react'
import axios from 'axios'

interface Expansion {
  id: string
  name: string
  category: string
  drum_sounds: string[]
  color_hex: string
}

interface Props {
  onSelect: (expId: string) => void
}

export default function ExpansionBrowser({ onSelect }: Props) {
  const [expansions, setExpansions] = useState<Expansion[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    const fetchExpansions = async () => {
      try {
        const res = await axios.get('http://localhost:8000/api/v1/expansions')
        setExpansions(res.data)
      } catch (err) {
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
      />

      {loading ? (
        <p className="loading">Loading expansions...</p>
      ) : (
        <div className="expansions-grid">
          {filtered.map((exp) => (
            <button
              key={exp.id}
              onClick={() => onSelect(exp.id)}
              className="expansion-card"
              style={{ borderLeftColor: exp.color_hex }}
            >
              <h3>{exp.name}</h3>
              <p className="category">{exp.category}</p>
              <p className="sounds">{exp.drum_sounds.join(' • ')}</p>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
