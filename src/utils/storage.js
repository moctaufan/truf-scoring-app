// All persistence for this app lives in localStorage — no backend.
// "Active game" = the game currently being played (survives refresh).
// "Leaderboard" = a permanent log of every finished game, across sessions.
const ACTIVE_GAME_KEY = 'truf_active_game'
const LEADERBOARD_KEY = 'truf_leaderboard_history'
const INSTALL_DISMISSED_KEY = 'truf_install_dismissed'

export function loadActiveGame() {
  try {
    const raw = localStorage.getItem(ACTIVE_GAME_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function saveActiveGame(game) {
  localStorage.setItem(ACTIVE_GAME_KEY, JSON.stringify(game))
}

export function clearActiveGame() {
  localStorage.removeItem(ACTIVE_GAME_KEY)
}

export function loadLeaderboard() {
  try {
    const raw = localStorage.getItem(LEADERBOARD_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function appendLeaderboardEntry(entry) {
  const history = loadLeaderboard()
  history.push(entry)
  localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(history))
  return history
}

export function clearLeaderboard() {
  localStorage.removeItem(LEADERBOARD_KEY)
}

export function isInstallDismissed() {
  return localStorage.getItem(INSTALL_DISMISSED_KEY) === '1'
}

export function dismissInstallBanner() {
  localStorage.setItem(INSTALL_DISMISSED_KEY, '1')
}
