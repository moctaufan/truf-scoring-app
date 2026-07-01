import React, { useState } from 'react'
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
import WarningOverlay from './WarningOverlay.jsx'

function diffFromTrick(bid, trick) {
  return trick - bid
}

// Lets the user pick any past round (or arrives pre-selected via `initialIndex`,
// e.g. from the History tab's per-row "Edit" button) and re-enter its bid/trump/
// trick values. Saving re-validates CILOKO 13 / trick-sum-13 just like a fresh
// round, then asks for confirmation before triggering a full re-score.
export default function EditRoundModal({ onClose, initialIndex }) {
  const { state, editRound } = useGame()
  const initialRound = initialIndex !== undefined ? state.rounds[initialIndex] : null

  const [selectedIndex, setSelectedIndex] = useState(initialIndex ?? '')
  const [bids, setBids] = useState(initialRound ? [...initialRound.bids] : null)
  const [trump, setTrump] = useState(initialRound?.trump ?? '')
  const [diffs, setDiffs] = useState(
    initialRound ? initialRound.bids.map((b, i) => diffFromTrick(b, initialRound.tricks[i])) : null
  )
  const [mode, setMode] = useState(initialRound?.mode ?? null)
  const [ciloko, setCiloko] = useState(false)
  const [ngitung, setNgitung] = useState(false)
  const [confirming, setConfirming] = useState(false)

  function loadRound(idx) {
    const round = state.rounds[idx]
    setSelectedIndex(idx)
    setBids([...round.bids])
    setTrump(round.trump)
    setMode(round.mode)
    setDiffs(round.bids.map((b, i) => diffFromTrick(b, round.tricks[i])))
  }

  function setBid(i, value) {
    setBids((prev) => prev.map((b, idx) => (idx === i ? Number(value) : b)))
  }

  function setDiff(i, value) {
    setDiffs((prev) => prev.map((d, idx) => (idx === i ? Number(value) : d)))
  }

  function handleRecheckBids() {
    const sum = bids.reduce((a, b) => a + b, 0)
    const m = modeFromBidSum(sum)
    if (m === null) {
      setCiloko(true)
      return
    }
    setMode(m)
  }

  // Same two validations as a fresh round (CILOKO 13, trick total = 13) before
  // letting the user confirm — editing must be at least as strict as entering.
  function handleSave() {
    const sum = bids.reduce((a, b) => a + b, 0)
    if (modeFromBidSum(sum) === null) {
      setCiloko(true)
      return
    }
    const tricks = bids.map((b, i) => b + diffs[i])
    if (tricks.reduce((a, b) => a + b, 0) !== 13) {
      setNgitung(true)
      return
    }
    setConfirming(true)
  }

  function confirmSave() {
    const tricks = bids.map((b, i) => b + diffs[i])
    const scores = {}
    for (let p = 0; p < 4; p++) scores[p] = calcScore(bids[p], tricks[p], mode)
    editRound(selectedIndex, { bids: [...bids], tricks, mode, trump, scores })
    setConfirming(false)
    onClose()
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <h3>Edit Ronde Sebelumnya</h3>
        <select value={selectedIndex} onChange={(e) => loadRound(Number(e.target.value))}>
          <option value="" disabled>
            Pilih ronde
          </option>
          {state.rounds.map((r, i) => (
            <option key={i} value={i}>
              Ronde #{i + 1}
            </option>
          ))}
        </select>

        {bids && (
          <>
            <h4>Bid</h4>
            {state.players.map((name, i) => (
              <div className="input-row" key={i}>
                <label>{name}</label>
                <select value={bids[i]} onChange={(e) => setBid(i, e.target.value)}>
                  {BID_OPTIONS.map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
            ))}
            <button className="btn-small" onClick={handleRecheckBids}>
              Cek Mode
            </button>
            {mode && <div className="mode-badge">{modeLabel(mode)}</div>}

            <h4>Trump</h4>
            <select value={trump} onChange={(e) => setTrump(e.target.value)}>
              {TRUMP_SUITS.map((s) => (
                <option key={s} value={s}>
                  {TRUMP_SUIT_ICONS[s]} {s}
                </option>
              ))}
            </select>

            <h4>Selisih Trick</h4>
            {state.players.map((name, i) => (
              <div className="input-row" key={i}>
                <label>
                  {name} (bid {bids[i]})
                </label>
                <select value={diffs[i]} onChange={(e) => setDiff(i, e.target.value)}>
                  {TRICK_DIFF_OPTIONS.map((opt) => (
                    <option key={opt.label} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            ))}

            <div className="modal-actions">
              <button className="btn-primary" onClick={handleSave}>
                Simpan Perubahan
              </button>
              <button className="btn-ghost" onClick={onClose}>
                Batal
              </button>
            </div>
          </>
        )}

        {ciloko && <WarningOverlay message={CILOKO_13_MESSAGE} onDismiss={() => setCiloko(false)} />}
        {ngitung && <WarningOverlay message={NGITUNG_MESSAGE} onDismiss={() => setNgitung(false)} />}
        {confirming && (
          <div className="modal-overlay" onClick={() => setConfirming(false)}>
            <div className="modal-card" onClick={(e) => e.stopPropagation()}>
              <p>
                Yakin simpan perubahan? Skor kumulatif & status game akan dihitung ulang dari ronde ini
                sampai akhir.
              </p>
              <div className="modal-actions">
                <button className="btn-primary" onClick={confirmSave}>
                  Ya, Simpan
                </button>
                <button className="btn-ghost" onClick={() => setConfirming(false)}>
                  Batal
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
