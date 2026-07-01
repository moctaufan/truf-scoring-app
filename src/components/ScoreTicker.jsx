import React from 'react'
import { useGame } from '../state/GameContext.jsx'
import { longestAndCurrentStreak } from '../utils/stats.js'
import { PLAYER_COLORS } from '../utils/playerColors.js'

// Sticky mini-scoreboard pinned to the top of the Game tab: name, cumulative
// score, a 🔥 badge once a player has booked 2+ rounds in a row, plus a 👑
// crown for whoever is currently highest (and a 🤡 clown for lowest) —
// ties get the badge on every tied player, not just one. These rank badges
// only start showing from round 2 onward (i.e. once a round has actually
// been submitted) — at round 1 everyone is still tied at 0, so there's
// nothing meaningful to rank yet.
export default function ScoreTicker() {
  const { state } = useGame()
  const hasCompletedRounds = state.rounds.length > 0
  const scores = Object.values(state.cumulative)
  const highestScore = Math.max(...scores)
  const lowestScore = Math.min(...scores)

  return (
    <div className="ticker">
      {state.players.map((name, i) => {
        const { current } = longestAndCurrentStreak(state.rounds, i)
        const score = state.cumulative[i]
        return (
          <div className="ticker-pill" key={i} style={{ borderColor: PLAYER_COLORS[i] }}>
            <div className="ticker-name" style={{ color: PLAYER_COLORS[i] }}>
              {name} {current >= 2 && <span title="Hot streak">🔥</span>}
              {hasCompletedRounds && score === highestScore && (
                <span className="ticker-rank-badge" title="Skor tertinggi">
                  👑
                </span>
              )}
              {hasCompletedRounds && score === lowestScore && (
                <span className="ticker-rank-badge" title="Skor terendah">
                  🤡
                </span>
              )}
            </div>
            <div className="ticker-score">{score}</div>
          </div>
        )
      })}
    </div>
  )
}
