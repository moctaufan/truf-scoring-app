import React from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { PLAYER_COLORS } from '../utils/playerColors.js'

// Turns the rounds list into recharts data points: one point per round (plus a
// round-0 starting point at 0), each with every player's cumulative score so far.
export function buildChartData(players, rounds) {
  const startingPoint = { round: 0, ...Object.fromEntries(players.map((name) => [name, 0])) }
  const roundPoints = rounds.map((round, ri) => ({
    round: ri + 1,
    ...Object.fromEntries(players.map((name, i) => [name, round.cumulativeAfter[i]])),
  }))
  return [startingPoint, ...roundPoints]
}

// Live line chart of cumulative score per player. Used on both the History tab
// (full game review) and the Stats tab (at-a-glance during play) — same component,
// so the two stay visually consistent automatically.
export default function CumulativeScoreChart({ players, rounds, height = 260 }) {
  const chartData = buildChartData(players, rounds)
  return (
    <div className="chart-wrapper">
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="round" />
          <YAxis />
          <Tooltip />
          <Legend />
          {players.map((name, i) => (
            <Line
              key={name}
              type="monotone"
              dataKey={name}
              stroke={PLAYER_COLORS[i]}
              strokeWidth={2}
              isAnimationActive={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
