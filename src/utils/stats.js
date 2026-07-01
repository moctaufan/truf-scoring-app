// All the derived numbers shown on the Stats tab. Nothing here is persisted —
// it's recomputed from `rounds` every time the tab renders.
import { isBook } from './scoring.js'

export function formatDuration(totalSeconds) {
  const seconds = Math.round(totalSeconds)
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60
  return `${minutes}:${String(remainingSeconds).padStart(2, '0')}`
}

// Longest-ever and current (still-running) streak of "Book" rounds for one player.
// After the forward pass, `running` equals the current streak because any non-Book
// round resets it to 0 — so the value left over IS the trailing run.
export function longestAndCurrentStreak(rounds, playerIdx) {
  let longest = 0
  let running = 0
  for (const round of rounds) {
    if (isBook(round.bids[playerIdx], round.tricks[playerIdx])) {
      running += 1
      longest = Math.max(longest, running)
    } else {
      running = 0
    }
  }
  return { longest, current: running }
}

function asPercent(count, total) {
  return total ? (count / total) * 100 : 0
}

// Tallies every per-player and per-game stat shown on the Stats tab in one
// pass over `rounds`, then derives the percentages/rankings from those tallies.
export function computeStats(players, rounds) {
  const playerCount = players.length
  const totalRounds = rounds.length

  const bookCount = Array(playerCount).fill(0)
  const overBidCount = Array(playerCount).fill(0) // trick < bid ("kelebihan pasang target")
  const underBidCount = Array(playerCount).fill(0) // trick > bid ("terlalu konservatif")
  const diffSum = Array(playerCount).fill(0)
  const dealerCount = Array(playerCount).fill(0)
  const zeroBidCount = Array(playerCount).fill(0)
  const zeroBidSuccessCount = Array(playerCount).fill(0)
  const highestBidPerPlayer = Array(playerCount).fill(0)
  const trumpCounts = { Sekop: 0, Hati: 0, Keriting: 0, Wajik: 0, 'No Truf': 0 }
  let atasCount = 0
  let bawahCount = 0
  let highestBid = { value: -1, playerIdx: null, roundIndex: null }
  let highestBookedBid = { value: -1, playerIdx: null, roundIndex: null }
  let singleRoundHighest = { value: -Infinity, playerIdx: null, roundIndex: null }
  let singleRoundLowest = { value: Infinity, playerIdx: null, roundIndex: null }

  rounds.forEach((round, roundIndex) => {
    trumpCounts[round.trump] = (trumpCounts[round.trump] || 0) + 1
    if (round.mode === 'atas') atasCount += 1
    else bawahCount += 1

    // Round 0's dealer was picked freely, not "earned" by lowest score — excluded
    // so KING OF NGOCOK only counts dealers chosen by the lowest-score rule.
    if (round.dealerIdx !== undefined && roundIndex > 0) {
      dealerCount[round.dealerIdx] += 1
    }

    for (let p = 0; p < playerCount; p++) {
      const bid = round.bids[p]
      const trick = round.tricks[p]
      const score = round.scores[p]

      if (isBook(bid, trick)) bookCount[p] += 1
      else if (trick < bid) overBidCount[p] += 1
      else underBidCount[p] += 1

      diffSum[p] += trick - bid
      highestBidPerPlayer[p] = Math.max(highestBidPerPlayer[p], bid)

      if (bid === 0) {
        zeroBidCount[p] += 1
        if (trick === 0) zeroBidSuccessCount[p] += 1
      }

      if (bid > highestBid.value) {
        highestBid = { value: bid, playerIdx: p, roundIndex }
      }
      if (isBook(bid, trick) && bid > highestBookedBid.value) {
        highestBookedBid = { value: bid, playerIdx: p, roundIndex }
      }
      if (score > singleRoundHighest.value) {
        singleRoundHighest = { value: score, playerIdx: p, roundIndex }
      }
      if (score < singleRoundLowest.value) {
        singleRoundLowest = { value: score, playerIdx: p, roundIndex }
      }
    }
  })

  const kingOfNgocokIdx = dealerCount.every((c) => c === 0) ? null : dealerCount.indexOf(Math.max(...dealerCount))

  const bookRate = bookCount.map((c) => asPercent(c, totalRounds))
  const overBidPct = overBidCount.map((c) => asPercent(c, totalRounds))
  const underBidPct = underBidCount.map((c) => asPercent(c, totalRounds))
  const avgDiff = diffSum.map((s) => (totalRounds ? s / totalRounds : 0))
  const bestBidderIdx = bookRate.every((r) => r === 0) ? null : bookRate.indexOf(Math.max(...bookRate))

  // Round timer: fastest/slowest single round, plus the average.
  let fastest = null
  let slowest = null
  let totalDuration = 0
  rounds.forEach((round, roundIndex) => {
    if (typeof round.durationSec !== 'number') return
    totalDuration += round.durationSec
    if (!fastest || round.durationSec < fastest.durationSec) fastest = { durationSec: round.durationSec, roundIndex }
    if (!slowest || round.durationSec > slowest.durationSec) slowest = { durationSec: round.durationSec, roundIndex }
  })
  const avgDuration = totalRounds ? totalDuration / totalRounds : 0

  const streaks = players.map((_, p) => longestAndCurrentStreak(rounds, p))

  return {
    totalRounds,
    bookRate,
    bookCount,
    overBidPct,
    underBidPct,
    avgDiff,
    trumpCounts,
    atasCount,
    bawahCount,
    highestBid,
    highestBookedBid,
    kingOfNgocokIdx,
    dealerCount,
    zeroBidCount,
    zeroBidSuccessCount,
    singleRoundHighest,
    singleRoundLowest,
    highestBidPerPlayer,
    noTrumpCount: trumpCounts['No Truf'] || 0,
    fastest,
    slowest,
    avgDuration,
    streaks,
    bestBidderIdx,
  }
}
