import React from 'react'

// Full-screen "emergency" flash used for both the CILOKO 13 and NGITUNG
// validation failures (in RoundForm and EditRoundModal) — tap anywhere to
// dismiss and retry the input.
export default function WarningOverlay({ message, onDismiss }) {
  return (
    <div className="warning-overlay" onClick={onDismiss}>
      <div className="warning-card shake">{message}</div>
    </div>
  )
}
