// Truf scoring rules (see replit-prompt-truf-app.md) — formulas below are exact, do not alter.

// Score for a single player in a single round.
// "atas" = total bids > 13 ("Main Atas"), "bawah" = total bids < 13 ("Main Bawah").
export function calcScore(bid, trick, mode) {
  if (bid === 0) {
    return trick === 0 ? 5 : -(2 * trick + 3)
  }
  if (mode === 'atas') {
    if (trick === bid) return bid // "Book"
    if (trick < bid) return -2 * (bid - trick)
    return -1 * (trick - bid)
  }
  // mode === 'bawah' (mirror of 'atas')
  if (trick === bid) return bid // "Book"
  if (trick > bid) return -2 * (trick - bid)
  return -1 * (bid - trick)
}

// Decides Main Atas / Main Bawah from the 4 players' bid total.
// Returns null when the total is exactly 13 ("CILOKO 13" — bids must be re-entered).
export function modeFromBidSum(sum) {
  if (sum > 13) return 'atas'
  if (sum < 13) return 'bawah'
  return null
}

// Display label for a 'atas' | 'bawah' mode value, used wherever the round's
// mode badge is shown (RoundForm and EditRoundModal).
export function modeLabel(mode) {
  return mode === 'atas' ? '⬆️ Main Atas' : '⬇️ Main Bawah'
}

export function isBook(bid, trick) {
  return bid === trick
}

// Dropdown options for bid value: 0..13
export const BID_OPTIONS = Array.from({ length: 14 }, (_, i) => i)

// Dropdown options for "selisih terhadap bid": +13 .. BOOK(0) .. -13
export const TRICK_DIFF_OPTIONS = [
  ...Array.from({ length: 13 }, (_, i) => 13 - i).map((v) => ({ value: v, label: `+${v}` })),
  { value: 0, label: 'BOOK' },
  ...Array.from({ length: 13 }, (_, i) => -(i + 1)).map((v) => ({ value: v, label: `${v}` })),
]

export const TRUMP_SUITS = ['Sekop', 'Hati', 'Keriting', 'Wajik', 'No Truf']

export const TRUMP_SUIT_ICONS = {
  Sekop: '♠️',
  Hati: '♥️',
  Keriting: '♣️',
  Wajik: '♦️',
  'No Truf': '🚫',
}

// Replays scoring for every round of a game in order, so each round carries
// its own score plus the running cumulative total per player up to that point.
// Used both for a freshly-submitted round and for re-scoring after an edit.
export function recalcGame(players, rounds) {
  const cumulative = { 0: 0, 1: 0, 2: 0, 3: 0 }
  const recalculated = rounds.map((round) => {
    const scores = {}
    for (let p = 0; p < 4; p++) {
      scores[p] = calcScore(round.bids[p], round.tricks[p], round.mode)
      cumulative[p] += scores[p]
    }
    return { ...round, scores, cumulativeAfter: { ...cumulative } }
  })
  return { rounds: recalculated, finalCumulative: cumulative }
}

// Player index (as a number) with the highest cumulative score.
export function highestScorerIdx(cumulative) {
  const entries = Object.entries(cumulative)
  const [winnerIdx] = entries.reduce((best, entry) => (entry[1] > best[1] ? entry : best))
  return Number(winnerIdx)
}

// Exact warning copy required by the game rules.
export const CILOKO_13_MESSAGE = 'CILOKO 13 MODYARRR KABEHHH DIAMPUTT!!'
export const NGITUNG_MESSAGE = 'NGITUNG YANG BENER WOYYYY!!'

// A game ends once any player's cumulative score reaches +20 or -20.
// Returns null while the game is still in progress.
export function checkGameOver(cumulative) {
  const hasReachedThreshold = Object.values(cumulative).some((score) => score >= 20 || score <= -20)
  if (!hasReachedThreshold) return null

  return { winnerIdx: highestScorerIdx(cumulative) }
}
