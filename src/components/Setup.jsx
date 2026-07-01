import React, { useState } from 'react'
import { useGame } from '../state/GameContext.jsx'
import Footer from './Footer.jsx'

export default function Setup() {
  const { startGame } = useGame()
  const [names, setNames] = useState(['', '', '', ''])
  const canStart = names.every((n) => n.trim().length > 0)

  function updateName(i, value) {
    setNames((prev) => prev.map((n, idx) => (idx === i ? value : n)))
  }

  function handleStart() {
    if (!canStart) return
    startGame(names.map((n) => n.trim()))
  }

  return (
    <div className="setup-page">
      <div className="setup-card">
        <div className="app-title-row">
          <span className="title-icon">♠️</span>
          <span className="title-icon">♥️</span>
          <h1 className="app-title">Truf Scoring</h1>
          <span className="title-icon">♣️</span>
          <span className="title-icon">♦️</span>
        </div>
        <p className="setup-subtitle">Masukkan nama 4 pemain. Pemain pertama jadi dealer pertama.</p>
        {names.map((name, i) => (
          <input
            key={i}
            className="name-input"
            type="text"
            placeholder={`Nama Pemain ${i + 1}${i === 0 ? ' (dealer pertama)' : ''}`}
            value={name}
            onChange={(e) => updateName(i, e.target.value)}
          />
        ))}
        <button className="btn-primary btn-large" disabled={!canStart} onClick={handleStart}>
          Mulai Game
        </button>
      </div>
      <Footer />
    </div>
  )
}
