import React, { useState } from 'react'
import { GameProvider, useGame } from './state/GameContext.jsx'
import Setup from './components/Setup.jsx'
import RulesTab from './components/RulesTab.jsx'
import GameTab from './components/GameTab.jsx'
import HistoryTab from './components/HistoryTab.jsx'
import StatsTab from './components/StatsTab.jsx'
import InstallBanner from './components/InstallBanner.jsx'
import Footer from './components/Footer.jsx'

const TABS = [
  { key: 'rules',   label: 'Rules',   icon: '📖', color: '#7C6649' }, // Weathered Tan
  { key: 'game',    label: 'Game',    icon: '🎮', color: '#8C3323' }, // Brick
  { key: 'history', label: 'History', icon: '📜', color: '#3A7A96' }, // Steel (Deep Steel extension)
  { key: 'stats',   label: 'Stats',   icon: '📊', color: '#1E3A4A' }, // Deep Steel
]

// Top-level screen switch: Setup (no game yet) vs. the tabbed in-game app
// (see TABS above). Which tab is showing is local UI state — it isn't part
// of the persisted game state, so it always starts back on "Game" after a refresh.
function MainApp() {
  const { state } = useGame()
  const [tab, setTab] = useState('game')

  if (state.status === 'setup') {
    return (
      <>
        <Setup />
        <InstallBanner />
      </>
    )
  }

  return (
    <div className="app-shell">
      <nav className="top-tabs">
        {TABS.map((t) => (
          <button
            key={t.key}
            className={`top-tab-btn ${tab === t.key ? 'active' : ''}`}
            style={{ '--tab-color': t.color }}
            onClick={() => setTab(t.key)}
          >
            <span className="tab-icon">{t.icon}</span>
            <span>{t.label}</span>
          </button>
        ))}
      </nav>
      <div className="tab-content">
        {tab === 'rules' && <RulesTab />}
        {tab === 'game' && <GameTab />}
        {tab === 'history' && <HistoryTab />}
        {tab === 'stats' && <StatsTab />}
      </div>
      <Footer />
      <InstallBanner />
    </div>
  )
}

export default function App() {
  return (
    <GameProvider>
      <MainApp />
    </GameProvider>
  )
}
