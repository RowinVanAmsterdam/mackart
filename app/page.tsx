'use client'

import { useState, useEffect } from 'react'
import { HomePage } from '@/components/home-page'
import { TournamentView } from '@/components/tournament-view'
import { useTournamentStore } from '@/lib/store'

export default function Page() {
  const [isClient, setIsClient] = useState(false)
  const [view, setView] = useState<'home' | 'tournament'>('home')
  const { currentTournament, setCurrentTournament } = useTournamentStore()
  
  // Handle hydration mismatch with zustand persist
  useEffect(() => {
    setIsClient(true)
    if (currentTournament) {
      setView('tournament')
    }
  }, [currentTournament])
  
  // Show loading state during hydration
  if (!isClient) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-primary flex items-center justify-center animate-pulse">
            <span className="text-3xl">🏎️</span>
          </div>
          <p className="text-muted-foreground font-bold">Loading Mackart...</p>
        </div>
      </div>
    )
  }
  
  const handleSelectTournament = (id: string) => {
    setCurrentTournament(id)
    setView('tournament')
  }
  
  const handleBackToHome = () => {
    setCurrentTournament(null)
    setView('home')
  }
  
  if (view === 'tournament' && currentTournament) {
    return <TournamentView onBack={handleBackToHome} />
  }
  
  return <HomePage onSelectTournament={handleSelectTournament} />
}
