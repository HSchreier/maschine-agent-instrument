import React, { useState } from 'react'

interface Props {
  expansion: string
  expansionName?: string
  onSelectExpansion: () => void
  onGenerate: (prompt: string) => void
}

export default function PatternInput({
  expansion,
  expansionName,
  onSelectExpansion,
  onGenerate,
}: Props) {
  const [prompt, setPrompt] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!prompt.trim() || !expansion) return

    setLoading(true)
    try {
      onGenerate(prompt)
    } finally {
      setLoading(false)
    }
  }

  const isReady = prompt.trim().length > 0 && expansion

  return (
    <form onSubmit={handleSubmit} className="pattern-input">
      <div className="form-group">
        <label htmlFor="prompt">📝 Describe your drum pattern:</label>
        <textarea
          id="prompt"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="E.g., 'Fast hip hop beat with punchy kick and crisp snare'"
          rows={4}
          disabled={loading}
          autoFocus
        />
        <small>{prompt.length}/500 characters</small>
      </div>

      <div className="form-group">
        <label htmlFor="expansion">🎹 Expansion Sound Bank:</label>
        {expansion ? (
          <div className="expansion-selected">
            <strong>{expansionName || expansion}</strong>
            <button
              type="button"
              onClick={onSelectExpansion}
              disabled={loading}
              className="secondary"
            >
              Change
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onSelectExpansion}
            disabled={loading}
            className="secondary full-width"
          >
            + Browse 114 Expansions
          </button>
        )}
      </div>

      <button
        type="submit"
        disabled={!isReady || loading}
        className="primary full-width"
      >
        {loading ? '⏳ Generating...' : '🎵 Generate Pattern'}
      </button>

      {!isReady && (
        <p className="helper-text">
          {!expansion ? '👆 Select an expansion first' : '👆 Describe your pattern above'}
        </p>
      )}
    </form>
  )
}
