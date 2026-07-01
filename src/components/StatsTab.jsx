import React, { useState } from 'react'
import { useGame } from '../state/GameContext.jsx'
import { computeStats, formatDuration } from '../utils/stats.js'
import Leaderboard from './Leaderboard.jsx'
import CumulativeScoreChart from './CumulativeScoreChart.jsx'

const STATS_SUB_TABS = [
  { key: 'stats', label: 'Stats Game Ini' },
  { key: 'leaderboard', label: 'Leaderboard' },
]

export default function StatsTab() {
  const { state } = useGame()
  const [subTab, setSubTab] = useState('stats')
  const hasRounds = state.rounds.length > 0

  return (
    <div className="stats-tab">
      <div className="sub-tabs">
        {STATS_SUB_TABS.map((t) => (
          <button key={t.key} className={subTab === t.key ? 'active' : ''} onClick={() => setSubTab(t.key)}>
            {t.label}
          </button>
        ))}
      </div>

      {subTab === 'leaderboard' ? (
        <Leaderboard />
      ) : !hasRounds ? (
        <div className="empty-state">Belum ada ronde. Mulai main di tab Game!</div>
      ) : (
        <StatsGrid players={state.players} rounds={state.rounds} stats={computeStats(state.players, state.rounds)} />
      )}
    </div>
  )
}

// Pure presentation: takes the already-computed stats object and just lays out
// one card per metric. Split out from StatsTab so the data-vs-empty-state
// branching above stays easy to read.
function StatsGrid({ players, rounds, stats: s }) {
  return (
    <div className="stats-grid">
      <div className="stat-card stat-card-wide">
        <h4>📈 Skor Kumulatif</h4>
        <CumulativeScoreChart players={players} rounds={rounds} height={220} />
      </div>

      <div className="stat-card">
        <h4>Total Ronde</h4>
        <p>{s.totalRounds}</p>
      </div>

      <div className="stat-card">
        <h4>Book Rate per Pemain</h4>
        {players.map((name, i) => (
          <div key={i} className="stat-line">
            {name} {s.bestBidderIdx === i && '👑'}: {s.bookRate[i].toFixed(1)}% ({s.bookCount[i]} ronde)
          </div>
        ))}
      </div>

      <div className="stat-card">
        <h4>Streak (Book berturut-turut)</h4>
        {players.map((name, i) => (
          <div key={i} className="stat-line">
            {name} {s.streaks[i].current >= 2 && '🔥'}: rekor {s.streaks[i].longest}, aktif {s.streaks[i].current}
          </div>
        ))}
      </div>

      <div className="stat-card">
        <h4>Bid Accuracy</h4>
        {players.map((name, i) => (
          <div key={i} className="stat-line">
            {name}: Over-bid {s.overBidPct[i].toFixed(0)}%, Under-bid {s.underBidPct[i].toFixed(0)}%, avg diff{' '}
            {s.avgDiff[i].toFixed(2)}
          </div>
        ))}
      </div>

      <div className="stat-card">
        <h4>Distribusi Trump</h4>
        {Object.entries(s.trumpCounts).map(([suit, count]) => (
          <div key={suit} className="stat-line">
            {suit}: {count}
          </div>
        ))}
      </div>

      <div className="stat-card">
        <h4>Main Atas vs Bawah</h4>
        <p>
          Atas: {s.atasCount} · Bawah: {s.bawahCount}
        </p>
      </div>

      <div className="stat-card">
        <h4>Bid Terbesar</h4>
        <p>
          {s.highestBid.playerIdx !== null
            ? `${players[s.highestBid.playerIdx]} — ${s.highestBid.value} (Ronde #${s.highestBid.roundIndex + 1})`
            : '-'}
        </p>
      </div>

      <div className="stat-card">
        <h4>Bid Terbesar yang Book</h4>
        <p>
          {s.highestBookedBid.playerIdx !== null
            ? `${players[s.highestBookedBid.playerIdx]} — ${s.highestBookedBid.value} (Ronde #${s.highestBookedBid.roundIndex + 1})`
            : '-'}
        </p>
      </div>

      <div className="stat-card">
        <h4>👑 KING OF NGOCOK</h4>
        <p>{s.kingOfNgocokIdx !== null ? players[s.kingOfNgocokIdx] : '-'}</p>
      </div>

      <div className="stat-card">
        <h4>Bid = 0</h4>
        {players.map((name, i) => (
          <div key={i} className="stat-line">
            {name}: {s.zeroBidCount[i]}x bid 0, sukses +5 {s.zeroBidSuccessCount[i]}x
          </div>
        ))}
      </div>

      <div className="stat-card">
        <h4>Single Round Swing</h4>
        <p>
          Tertinggi:{' '}
          {s.singleRoundHighest.playerIdx !== null
            ? `${players[s.singleRoundHighest.playerIdx]} +${s.singleRoundHighest.value} (Ronde #${s.singleRoundHighest.roundIndex + 1})`
            : '-'}
        </p>
        <p>
          Terendah:{' '}
          {s.singleRoundLowest.playerIdx !== null
            ? `${players[s.singleRoundLowest.playerIdx]} ${s.singleRoundLowest.value} (Ronde #${s.singleRoundLowest.roundIndex + 1})`
            : '-'}
        </p>
      </div>

      <div className="stat-card">
        <h4>Rata-rata Bid Tertinggi</h4>
        {players.map((name, i) => (
          <div key={i} className="stat-line">
            {name}: {s.highestBidPerPlayer[i]}
          </div>
        ))}
      </div>

      <div className="stat-card">
        <h4>No Truf</h4>
        <p>{s.noTrumpCount} ronde</p>
      </div>

      <div className="stat-card">
        <h4>Round Timer</h4>
        <p>Tercepat: {s.fastest ? `${formatDuration(s.fastest.durationSec)} (Ronde #${s.fastest.roundIndex + 1})` : '-'}</p>
        <p>Terlama: {s.slowest ? `${formatDuration(s.slowest.durationSec)} (Ronde #${s.slowest.roundIndex + 1})` : '-'}</p>
        <p>Rata-rata: {formatDuration(s.avgDuration)}</p>
      </div>
    </div>
  )
}
