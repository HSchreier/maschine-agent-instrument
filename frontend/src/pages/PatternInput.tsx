import React, { useState } from 'react'

interface Props {
  expansion: string
  onSelectExpansion: () => void
  onGenerate: (prompt: string) => void
}

export default function PatternInput({ expansion, onSelectExpansion, onGenerate }: Props) {
  const [prompt, setPrompt] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!prompt.trim() || !expansion) return

    setLoading(true)
    try {
      await new Promise(r => setTimeout(r, 1000))
      onGenerate(prompt)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="pattern-input">
      <div className="form-group">
        <label>Describe your drum pattern:</label>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="E.g., 'Fast hip hop beat with punchy kick and crisp snare'"
          rows={4}
          disabled={loading}
        />
      </div>

      <div className="form-group">
        <label>Expansion: {expansion || 'Not selected'}</label>
        <button
          type="button"
          onClick={onSelectExpansion}
          disabled={loading}
          className="secondary"
        >
          Browse Expansions
        </button>
      </div>

      <button
        type="submit"
        disabled={!prompt.trim() || !expansion || loading}
        className="primary"
      >
        {loading ? 'Generating...' : 'Generate Pattern'}
      </button>
    </form>
  )
}
