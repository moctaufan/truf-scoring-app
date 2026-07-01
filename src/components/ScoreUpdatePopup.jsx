import React, { useEffect, useState } from 'react'
import { isBook } from '../utils/scoring.js'

// Card that flashes up right after a round is submitted, showing each player's
// round score (with a BOOK badge if they hit their bid exactly). Auto-dismisses
// after 3s, or sooner if tapped — the 250ms delay after that lets the fade-out
// animation finish before the parent actually removes this component.
export default function ScoreUpdatePopup({ players, round, onClose }) {
  const [closing, setClosing] = useState(false)

  useEffect(() => {
    const closeTimer = setTimeout(() => setClosing(true), 3000)
    return () => clearTimeout(closeTimer)
  }, [])

  useEffect(() => {
    if (!closing) return
    const fadeOutTimer = setTimeout(onClose, 250)
    return () => clearTimeout(fadeOutTimer)
  }, [closing, onClose])

  return (
    <div
      className={`score-popup-overlay ${closing ? 'fade-out' : ''}`}
      onClick={() => setClosing(true)}
    >
      <div className="score-popup-card slide-in">
        <h3>🎉 Score Update</h3>
        {players.map((name, i) => (
          <div className="score-popup-row" key={i}>
            <span>{name}</span>
            <span className="score-popup-value">
              {round.scores[i] >= 0 ? '+' : ''}
              {round.scores[i]}
              {isBook(round.bids[i], round.tricks[i]) && <span className="book-badge">✓ BOOK</span>}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
