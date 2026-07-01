import React, { useRef, useState } from 'react'
import { useGame } from '../state/GameContext.jsx'
import EditRoundModal from './EditRoundModal.jsx'
import CumulativeScoreChart from './CumulativeScoreChart.jsx'
import { formatDuration } from '../utils/stats.js'

// For each player, finds their single highest round score in this game and
// returns which round index(es) hit it — used to draw the 🏆 trophy marker.
function bestRoundsPerPlayer(rounds) {
  const best = {}
  for (let p = 0; p < 4; p++) {
    let max = -Infinity
    const indices = new Set()
    rounds.forEach((round, ri) => {
      const score = round.scores[p]
      if (score > max) { max = score; indices.clear() }
      if (score === max) indices.add(ri)
    })
    best[p] = { max, indices }
  }
  return best
}

// Plain-text version of the whole game history, for "Export Teks"
// (Web Share API when available, otherwise copied to the clipboard).
function buildShareText(state) {
  const lines = ['🎴 Truf Scoring — Riwayat Game', '']

  state.rounds.forEach((round, i) => {
    // Plain text for sharing — intentionally no emoji, so we don't use modeLabel() here.
    const modeLabel = round.mode === 'atas' ? 'Main Atas' : 'Main Bawah'
    lines.push(`Ronde #${i + 1} (Dealer: ${state.players[round.dealerIdx]}, ${modeLabel}, Trump: ${round.trump})`)
    state.players.forEach((name, p) => {
      const score = round.scores[p]
      lines.push(`  ${name}: bid ${round.bids[p]}, trick ${round.tricks[p]}, skor ${score >= 0 ? '+' : ''}${score} (total ${round.cumulativeAfter[p]})`)
    })
    lines.push('')
  })

  lines.push('Skor Final:')
  state.players.forEach((name, p) => {
    lines.push(`  ${name}: ${state.cumulative[p]}`)
  })

  return lines.join('\n')
}

export default function HistoryTab() {
  const { state } = useGame()
  const [editIndex, setEditIndex] = useState(null)
  const captureRef = useRef(null)

  const best = bestRoundsPerPlayer(state.rounds)

  async function handleExportText() {
    const text = buildShareText(state)
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Truf Scoring', text })
        return
      } catch {
        /* fall through to clipboard */
      }
    }
    await navigator.clipboard.writeText(text)
    alert('Disalin ke clipboard!')
  }

  async function handleExportImage() {
    const html2canvas = (await import('html2canvas')).default
    const canvas = await html2canvas(captureRef.current)
    const dataUrl = canvas.toDataURL('image/png')
    const link = document.createElement('a')
    link.href = dataUrl
    link.download = 'truf-history.png'
    link.click()
  }

  if (state.rounds.length === 0) {
    return <div className="empty-state">Belum ada ronde. Mulai main di tab Game!</div>
  }

  return (
    <div className="history-tab">
      <div className="export-bar">
        <button className="btn-small" onClick={handleExportText}>
          📋 Export Teks
        </button>
        <button className="btn-small" onClick={handleExportImage}>
          🖼️ Export Gambar
        </button>
      </div>

      <div ref={captureRef} className="capture-area">
        <CumulativeScoreChart players={state.players} rounds={state.rounds} />

        <div className="table-wrapper">
          <table className="data-table history-table">
            <thead>
              <tr>
                <th>Ronde</th>
                <th>Main</th>
                <th>Trump</th>
                <th>Durasi</th>
                {state.players.map((name, i) => (
                  <th key={i} colSpan={2}>
                    {name}
                  </th>
                ))}
                <th>Edit</th>
              </tr>
              <tr>
                <th colSpan={4}></th>
                {state.players.map((_, i) => (
                  <React.Fragment key={i}>
                    <th>Bid/Trick</th>
                    <th>Skor/Total</th>
                  </React.Fragment>
                ))}
                <th></th>
              </tr>
            </thead>
            <tbody>
              {state.rounds.map((r, ri) => (
                <tr key={ri}>
                  <td>{ri + 1}</td>
                  <td>{r.mode === 'atas' ? 'Atas' : 'Bawah'}</td>
                  <td>{r.trump}</td>
                  <td>{formatDuration(r.durationSec)}</td>
                  {state.players.map((_, p) => {
                    const isBest = best[p].indices.has(ri)
                    return (
                      <React.Fragment key={p}>
                        <td>
                          {r.bids[p]}/{r.tricks[p]}
                        </td>
                        <td className={isBest ? 'best-round-cell' : ''}>
                          {isBest && '🏆 '}
                          {r.scores[p] >= 0 ? '+' : ''}
                          {r.scores[p]} / {r.cumulativeAfter[p]}
                        </td>
                      </React.Fragment>
                    )
                  })}
                  <td>
                    <button className="btn-small" onClick={() => setEditIndex(ri)}>
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {editIndex !== null && (
        <EditRoundModal initialIndex={editIndex} onClose={() => setEditIndex(null)} />
      )}
    </div>
  )
}
