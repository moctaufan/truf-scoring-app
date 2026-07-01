import React, { useEffect, useRef, useState } from 'react'
import { useGame } from '../state/GameContext.jsx'
import {
  calcScore,
  modeFromBidSum,
  modeLabel,
  BID_OPTIONS,
  TRICK_DIFF_OPTIONS,
  TRUMP_SUITS,
  TRUMP_SUIT_ICONS,
  CILOKO_13_MESSAGE,
  NGITUNG_MESSAGE,
} from '../utils/scoring.js'
import { formatDuration } from '../utils/stats.js'
import ScoreUpdatePopup from './ScoreUpdatePopup.jsx'
import WarningOverlay from './WarningOverlay.jsx'

// One slot per player, unfilled.
function emptyPerPlayer() {
  return [null, null, null, null]
}

// Walks a single round through 3 steps: bids -> trump/mode -> tricks -> submit.
// `phase` tracks which step is showing; the Back buttons just move it backwards
// while keeping whatever was already typed.
export default function RoundForm() {
  const { state, submitRound, currentDealerIdx } = useGame()
  const dealerIdx = currentDealerIdx()
  const roundNumber = state.rounds.length + 1

  const [phase, setPhase] = useState('bids') // 'bids' | 'trump' | 'tricks'
  const [bids, setBids] = useState(emptyPerPlayer())
  const [mode, setMode] = useState(null) // 'atas' | 'bawah', set once bids are confirmed
  const [trump, setTrump] = useState('')
  const [diffs, setDiffs] = useState(emptyPerPlayer()) // selisih trick terhadap bid, per player
  const [ciloko, setCiloko] = useState(false) // showing the "CILOKO 13" warning
  const [ngitung, setNgitung] = useState(false) // showing the "NGITUNG YANG BENER" warning
  const [popupRound, setPopupRound] = useState(null) // round just submitted, for the score popup
  const [elapsed, setElapsed] = useState(0)
  const startRef = useRef(Date.now())

  useEffect(() => {
    startRef.current = Date.now()
    setElapsed(0)
    const id = setInterval(() => setElapsed(Math.floor((Date.now() - startRef.current) / 1000)), 1000)
    return () => clearInterval(id)
  }, [roundNumber])

  function setBid(i, value) {
    setBids((prev) => prev.map((b, idx) => (idx === i ? Number(value) : b)))
  }

  function setDiff(i, value) {
    setDiffs((prev) => prev.map((d, idx) => (idx === i ? Number(value) : d)))
  }

  function handleConfirmBids() {
    if (bids.some((b) => b === null)) return
    const bidSum = bids.reduce((a, b) => a + b, 0)
    const newMode = modeFromBidSum(bidSum)
    if (newMode === null) {
      // Bids summed to exactly 13 ("CILOKO 13") — game rules require re-entering
      // all 4 bids from scratch so the total moves away from 13.
      setCiloko(true)
      return
    }
    setMode(newMode)
    setPhase('trump')
  }

  function dismissCiloko() {
    setCiloko(false)
    setBids(emptyPerPlayer())
  }

  function handleConfirmTrump() {
    if (!trump) return
    setPhase('tricks')
  }

  function handleConfirmTricks() {
    if (diffs.some((d) => d === null)) return
    const tricks = bids.map((b, i) => b + diffs[i])
    const trickSum = tricks.reduce((a, b) => a + b, 0)
    if (trickSum !== 13) {
      // 13 tricks must be accounted for across all 4 players — re-enter if not.
      setNgitung(true)
      return
    }
    const scores = {}
    for (let p = 0; p < 4; p++) scores[p] = calcScore(bids[p], tricks[p], mode)
    const durationSec = Math.floor((Date.now() - startRef.current) / 1000)
    const round = { bids: [...bids], tricks, mode, trump, dealerIdx, durationSec, scores }
    submitRound(round)
    setPopupRound(round) // shows the Score Update popup; closing it resets the form below
  }

  function dismissNgitung() {
    setNgitung(false)
    setDiffs(emptyPerPlayer())
  }

  function closePopupAndReset() {
    setPopupRound(null)
    setPhase('bids')
    setBids(emptyPerPlayer())
    setMode(null)
    setTrump('')
    setDiffs(emptyPerPlayer())
  }

  return (
    <div className="round-form">
      <div className="round-header">
        <div>
          Ronde <b>#{roundNumber}</b> — Dealer: <b>{state.players[dealerIdx]}</b>
        </div>
        <div className="round-timer">⏱ {formatDuration(elapsed)}</div>
      </div>

      {phase === 'bids' && (
        <div className="form-section">
          <h3>Input Bid</h3>
          {state.players.map((name, i) => (
            <div className="input-row" key={i}>
              <label className="player-name-label">{name}</label>
              <select value={bids[i] ?? ''} onChange={(e) => setBid(i, e.target.value)}>
                <option value="" disabled>
                  Pilih bid
                </option>
                {BID_OPTIONS.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
          ))}
          <button className="btn-primary btn-large" onClick={handleConfirmBids}>
            Konfirmasi Bid
          </button>
        </div>
      )}

      {phase === 'trump' && (
        <div className="form-section">
          <h3>Trump & Mode</h3>
          <div className="mode-badge">{modeLabel(mode)}</div>
          <div className="input-row">
            <label>Trump Suit</label>
            <select value={trump} onChange={(e) => setTrump(e.target.value)}>
              <option value="" disabled>
                Pilih trump
              </option>
              {TRUMP_SUITS.map((s) => (
                <option key={s} value={s}>
                  {TRUMP_SUIT_ICONS[s]} {s}
                </option>
              ))}
            </select>
          </div>
          <div className="form-actions">
            <button className="btn-ghost" onClick={() => setPhase('bids')}>
              ← Back
            </button>
            <button className="btn-primary btn-large" onClick={handleConfirmTrump}>
              Lanjut ke Trick
            </button>
          </div>
        </div>
      )}

      {phase === 'tricks' && (
        <div className="form-section">
          <h3>Input Hasil Trick</h3>
          <div className="mode-badge">
            {modeLabel(mode)} · {TRUMP_SUIT_ICONS[trump]} {trump}
          </div>
          {state.players.map((name, i) => (
            <div className="input-row input-row-tricks" key={i}>
              <label className="player-name-label">{name}</label>
              <span className="player-bid-hint">bid {bids[i]}</span>
              <select value={diffs[i] ?? ''} onChange={(e) => setDiff(i, e.target.value)}>
                <option value="" disabled>
                  Selisih terhadap Bid
                </option>
                {TRICK_DIFF_OPTIONS.map((opt) => (
                  <option key={opt.label} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          ))}
          <div className="form-actions">
            <button className="btn-ghost" onClick={() => setPhase('trump')}>
              ← Back
            </button>
            <button className="btn-primary btn-large" onClick={handleConfirmTricks}>
              Submit Ronde
            </button>
          </div>
        </div>
      )}

      {ciloko && <WarningOverlay message={CILOKO_13_MESSAGE} onDismiss={dismissCiloko} />}
      {ngitung && <WarningOverlay message={NGITUNG_MESSAGE} onDismiss={dismissNgitung} />}

      {popupRound && (
        <ScoreUpdatePopup players={state.players} round={popupRound} onClose={closePopupAndReset} />
      )}
    </div>
  )
}
