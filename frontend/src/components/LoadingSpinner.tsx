import React from 'react'

interface Props {
  text?: string
}

export default function LoadingSpinner({ text = 'Loading...' }: Props) {
  return (
    <div className="loading-spinner">
      <div className="spinner"></div>
      <p>{text}</p>
    </div>
  )
}
