import React, { useState } from 'react'
import { loadLeaderboard, clearLeaderboard } from '../utils/storage.js'

// Cross-game leaderboard: aggregates every finished game stored in
// localStorage (see utils/storage.js) by player NAME, since the same person
// might play across multiple separate game sessions on this device.
export default function Leaderboard() {
  const [history, setHistory] = useState(() => loadLeaderboard())
  const [confirming, setConfirming] = useState(false)

  const byPlayerName = {}
  history.forEach((game) => {
    game.players.forEach((name, i) => {
      if (!byPlayerName[name]) byPlayerName[name] = { wins: 0, games: 0, totalScore: 0 }
      byPlayerName[name].games += 1
      byPlayerName[name].totalScore += game.finalScores[i]
      if (game.winnerName === name) byPlayerName[name].wins += 1
    })
  })

  const rows = Object.entries(byPlayerName)
    .map(([name, stats]) => ({
      name,
      wins: stats.wins,
      games: stats.games,
      avgScore: stats.games ? (stats.totalScore / stats.games).toFixed(1) : '0',
    }))
    .sort((a, b) => b.wins - a.wins)

  function handleClear() {
    clearLeaderboard()
    setHistory([])
    setConfirming(false)
  }

  if (history.length === 0) {
    return <div className="empty-state">Belum ada riwayat game yang selesai.</div>
  }

  return (
    <div className="leaderboard">
      <h3>🏆 Leaderboard Lintas-Game</h3>
      <table className="data-table history-table">
        <thead>
          <tr>
            <th>Nama</th>
            <th>Wins</th>
            <th>Games</th>
            <th>Avg Final Score</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.name}>
              <td>{r.name}</td>
              <td>{r.wins}</td>
              <td>{r.games}</td>
              <td>{r.avgScore}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <button className="btn-small btn-danger" onClick={() => setConfirming(true)}>
        Reset Leaderboard
      </button>

      {confirming && (
        <div className="modal-overlay" onClick={() => setConfirming(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <p>Yakin hapus semua riwayat leaderboard? Ini tidak bisa dibatalkan.</p>
            <div className="modal-actions">
              <button className="btn-danger" onClick={handleClear}>
                Ya, Hapus
              </button>
              <button className="btn-ghost" onClick={() => setConfirming(false)}>
                Batal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
