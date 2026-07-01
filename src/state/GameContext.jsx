import React, { createContext, useContext, useEffect, useReducer } from 'react'
import { recalcGame, checkGameOver, highestScorerIdx } from '../utils/scoring.js'
import { loadActiveGame, saveActiveGame, clearActiveGame, appendLeaderboardEntry } from '../utils/storage.js'

const GameContext = createContext(null)

function freshState() {
  return {
    players: ['', '', '', ''],
    firstDealerIdx: 0,
    rounds: [],
    status: 'setup', // 'setup' | 'playing' | 'gameover'
    winnerIdx: null,
    cumulative: { 0: 0, 1: 0, 2: 0, 3: 0 },
  }
}

// Re-scores the given rounds and derives whether the game has now ended.
// Shared by SUBMIT_ROUND (append a round) and EDIT_ROUND (patch a round),
// since both need the exact same "recalculate then check game-over" step.
function applyRounds(state, rounds) {
  const { rounds: recalculated, finalCumulative } = recalcGame(state.players, rounds)
  const over = checkGameOver(finalCumulative)
  return {
    ...state,
    rounds: recalculated,
    cumulative: finalCumulative,
    status: over ? 'gameover' : 'playing',
    winnerIdx: over ? over.winnerIdx : null,
  }
}

function reducer(state, action) {
  switch (action.type) {
    case 'START_GAME':
      return { ...freshState(), players: action.players, status: 'playing' }

    case 'SUBMIT_ROUND':
      return applyRounds(state, [...state.rounds, action.round])

    case 'EDIT_ROUND':
      return applyRounds(
        state,
        state.rounds.map((round, i) => (i === action.index ? { ...round, ...action.patch } : round))
      )

    case 'RESET_GAME':
      return freshState()

    case 'LOAD':
      return action.state

    default:
      return state
  }
}

export function GameProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, null, () => loadActiveGame() || freshState())

  // Persist the active game on every change, so a page refresh resumes mid-game.
  useEffect(() => {
    saveActiveGame(state)
  }, [state])

  // The moment a game naturally ends (threshold reached), archive it to the
  // cross-game leaderboard exactly once. `_archived` guards against double-saving
  // on re-renders.
  useEffect(() => {
    if (state.status === 'gameover' && state.winnerIdx !== null && !state._archived) {
      appendLeaderboardEntry({
        date: new Date().toISOString(),
        players: state.players,
        finalScores: state.cumulative,
        winnerName: state.players[state.winnerIdx],
      })
      dispatch({ type: 'LOAD', state: { ...state, _archived: true } })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.status])

  function startGame(players) {
    dispatch({ type: 'START_GAME', players })
  }

  function submitRound(round) {
    dispatch({ type: 'SUBMIT_ROUND', round })
  }

  function editRound(index, patch) {
    dispatch({ type: 'EDIT_ROUND', index, patch })
  }

  function resetGame() {
    clearActiveGame()
    dispatch({ type: 'RESET_GAME' })
  }

  // Manually stops the current (unfinished) game: archives the current scores
  // to the leaderboard (winner = whoever is highest right now), then starts fresh.
  function endGameAndRestart() {
    if (state.rounds.length > 0 && !state._archived) {
      const winnerIdx = highestScorerIdx(state.cumulative)
      appendLeaderboardEntry({
        date: new Date().toISOString(),
        players: state.players,
        finalScores: state.cumulative,
        winnerName: state.players[winnerIdx],
      })
    }
    clearActiveGame()
    dispatch({ type: 'RESET_GAME' })
  }

  // Dealer for the next round: whoever has the lowest cumulative score so far.
  // Ties are broken by lowest bid in the previous round (still tied = first match,
  // i.e. left-most player — matches the "free choice" rule from the game's rules).
  function currentDealerIdx() {
    if (state.rounds.length === 0) return state.firstDealerIdx

    const lastRound = state.rounds[state.rounds.length - 1]
    const cumulative = lastRound.cumulativeAfter
    const lowestScore = Math.min(...Object.values(cumulative))
    let candidates = Object.keys(cumulative)
      .map(Number)
      .filter((playerIdx) => cumulative[playerIdx] === lowestScore)

    if (candidates.length > 1) {
      const lowestBid = Math.min(...candidates.map((playerIdx) => lastRound.bids[playerIdx]))
      candidates = candidates.filter((playerIdx) => lastRound.bids[playerIdx] === lowestBid)
    }
    return candidates[0]
  }

  const value = { state, startGame, submitRound, editRound, resetGame, endGameAndRestart, currentDealerIdx }
  return <GameContext.Provider value={value}>{children}</GameContext.Provider>
}

export function useGame() {
  const ctx = useContext(GameContext)
  if (!ctx) throw new Error('useGame must be used within GameProvider')
  return ctx
}
