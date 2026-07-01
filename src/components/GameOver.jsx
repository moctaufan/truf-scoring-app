import React from 'react'
import { useGame } from '../state/GameContext.jsx'
import CumulativeScoreChart from './CumulativeScoreChart.jsx'

export default function GameOver() {
  const { state, resetGame } = useGame()
  return (
    <div className="gameover-screen">
      <h1>🏆 Game Over!</h1>
      <h2>{state.players[state.winnerIdx]} Menang!</h2>
      <div className="gameover-scores">
        {state.players.map((name, i) => (
          <div className="gameover-row" key={i}>
            <span>{name}</span>
            <span>{state.cumulative[i]}</span>
          </div>
        ))}
      </div>
      <div className="gameover-chart">
        <CumulativeScoreChart players={state.players} rounds={state.rounds} height={220} />
      </div>
      <button className="btn-primary btn-large" onClick={resetGame}>
        Main Lagi
      </button>
    </div>
  )
}
