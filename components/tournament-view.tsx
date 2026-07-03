'use client'

import { useState } from 'react'
import { Header } from './header'
import { Navigation, type Tab } from './navigation'
import { PlayersList } from './players-list'
import { PoolsManager } from './pools-manager'
import { RacingView } from './racing-view'
import { TournamentBracket } from './tournament-bracket'
import { Scoreboard } from './scoreboard'
import { useTournamentStore } from '@/lib/store'

interface TournamentViewProps {
  onBack: () => void
}

export function TournamentView({ onBack }: TournamentViewProps) {
  const [activeTab, setActiveTab] = useState<Tab>('players')
  const { currentTournament } = useTournamentStore()
  
  if (!currentTournament) return null
  
  return (
    <div className="min-h-screen flex flex-col">
      <Header onBack={onBack} showSettings />
      
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-6">
        {activeTab === 'players' && <PlayersList />}
        {activeTab === 'pools' && <PoolsManager />}
        {activeTab === 'racing' && <RacingView />}
        {activeTab === 'bracket' && <TournamentBracket />}
        {activeTab === 'scoreboard' && <Scoreboard />}
      </main>
      
      <Navigation activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  )
}
