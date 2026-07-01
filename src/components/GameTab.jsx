import React, { useState } from 'react'
import { useGame } from '../state/GameContext.jsx'
import ScoreTicker from './ScoreTicker.jsx'
import RoundForm from './RoundForm.jsx'
import GameOver from './GameOver.jsx'

export default function GameTab() {
  const { state, endGameAndRestart } = useGame()
  const [confirmEnd, setConfirmEnd] = useState(false)

  if (state.status === 'gameover') {
    return <GameOver />
  }

  function handleConfirmEnd() {
    endGameAndRestart()
    setConfirmEnd(false)
  }

  return (
    <div className="game-tab">
      <ScoreTicker />
      <div className="game-tab-toolbar">
        <button className="btn-small btn-danger" onClick={() => setConfirmEnd(true)}>
          🏁 End Game & Restart
        </button>
      </div>
      <RoundForm />

      {confirmEnd && (
        <div className="modal-overlay" onClick={() => setConfirmEnd(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <p>
              Yakin akhiri game yang sedang berjalan sekarang? Skor saat ini akan disimpan ke leaderboard
              (pemenang = skor tertinggi), lalu game baru akan dimulai dari input nama pemain.
            </p>
            <div className="modal-actions">
              <button className="btn-danger" onClick={handleConfirmEnd}>
                Ya, Akhiri & Restart
              </button>
              <button className="btn-ghost" onClick={() => setConfirmEnd(false)}>
                Batal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
