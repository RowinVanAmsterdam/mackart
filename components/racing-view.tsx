'use client'

import { useState } from 'react'
import { Flag, Plus, Trophy, Check } from 'lucide-react'
import { cn } from '@/lib/utils'
import { GameButton } from './game-button'
import { PoolCard } from './pool-card'
import { RaceInput } from './race-input'
import { useTournamentStore } from '@/lib/store'
import type { PoolName, Race } from '@/lib/types'
import { POOL_COLORS } from '@/lib/types'

export function RacingView() {
  const [selectedRace, setSelectedRace] = useState<{ poolName: PoolName; race: Race } | null>(null)
  const { currentTournament, createRace } = useTournamentStore()
  
  if (!currentTournament) return null
  
  const handleCreateRace = (poolName: PoolName) => {
    const race = createRace(poolName)
    setSelectedRace({ poolName, race })
  }
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-black text-foreground flex items-center gap-3">
          <Flag className="w-7 h-7 text-primary" />
          Pool Racing
        </h2>
        <p className="text-muted-foreground">
          Create races and input finishing positions for each pool
        </p>
      </div>
      
      {/* Pools Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {currentTournament.pools.map((pool) => (
          <PoolRacingCard
            key={pool.name}
            poolName={pool.name}
            onCreateRace={() => handleCreateRace(pool.name)}
            onEditRace={(race) => setSelectedRace({ poolName: pool.name, race })}
          />
        ))}
      </div>
      
      {/* Race Input Modal */}
      {selectedRace && (
        <RaceInput
          poolName={selectedRace.poolName}
          race={selectedRace.race}
          onClose={() => setSelectedRace(null)}
        />
      )}
    </div>
  )
}

interface PoolRacingCardProps {
  poolName: PoolName
  onCreateRace: () => void
  onEditRace: (race: Race) => void
}

function PoolRacingCard({ poolName, onCreateRace, onEditRace }: PoolRacingCardProps) {
  const { currentTournament, getPoolStandings } = useTournamentStore()
  const pool = currentTournament?.pools.find(p => p.name === poolName)
  
  if (!pool) return null
  
  const color = POOL_COLORS[poolName]
  const standings = getPoolStandings(poolName)
  const hasPlayers = pool.players.length > 0
  
  return (
    <div 
      className="rounded-3xl overflow-hidden"
      style={{ 
        background: `linear-gradient(145deg, ${color}30 0%, ${color}10 100%)`,
        boxShadow: `0 10px 40px ${color}20`
      }}
    >
      {/* Header */}
      <div 
        className="p-5 flex items-center justify-between"
        style={{ background: `linear-gradient(90deg, ${color}50, transparent)` }}
      >
        <div className="flex items-center gap-3">
          <div 
            className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl font-black text-white shadow-lg"
            style={{ backgroundColor: color }}
          >
            {poolName}
          </div>
          <div>
            <h3 className="font-bold text-lg text-foreground">Pool {poolName}</h3>
            <p className="text-sm text-muted-foreground">
              {pool.races.length} races completed
            </p>
          </div>
        </div>
        
        <GameButton
          onClick={onCreateRace}
          variant="primary"
          size="sm"
          disabled={!hasPlayers}
        >
          <Plus className="w-4 h-4" />
          New Race
        </GameButton>
      </div>
      
      {/* Content */}
      <div className="p-5 space-y-4">
        {/* Races List */}
        {pool.races.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-bold text-muted-foreground uppercase tracking-wide">
              Races
            </h4>
            <div className="flex flex-wrap gap-2">
              {pool.races.map((race, index) => (
                <button
                  key={race.id}
                  onClick={() => onEditRace(race)}
                  className={cn(
                    'px-4 py-2 rounded-xl font-bold transition-all',
                    'flex items-center gap-2',
                    race.completed 
                      ? 'bg-qualified text-green-900 hover:scale-105' 
                      : 'bg-white/20 text-foreground hover:bg-white/30'
                  )}
                >
                  {race.completed && <Check className="w-4 h-4" />}
                  Race {index + 1}
                </button>
              ))}
            </div>
          </div>
        )}
        
        {/* Standings */}
        {standings.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-bold text-muted-foreground uppercase tracking-wide flex items-center gap-2">
              <Trophy className="w-4 h-4" />
              Current Standings
            </h4>
            <div className="space-y-1">
              {standings.slice(0, 5).map((player, index) => (
                <div 
                  key={player.id}
                  className={cn(
                    'flex items-center gap-3 p-2 rounded-xl',
                    index === 0 && 'bg-yellow-500/20',
                    index === 1 && 'bg-gray-400/20',
                    index === 2 && 'bg-amber-700/20'
                  )}
                >
                  <span className={cn(
                    'w-6 h-6 rounded-full flex items-center justify-center text-xs font-black',
                    index === 0 && 'bg-yellow-500 text-yellow-900',
                    index === 1 && 'bg-gray-400 text-gray-900',
                    index === 2 && 'bg-amber-700 text-amber-100',
                    index > 2 && 'bg-white/20'
                  )}>
                    {index + 1}
                  </span>
                  <span className="flex-1 font-bold truncate">{player.name}</span>
                  <span className="font-black text-primary">{player.totalPoints} pts</span>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {!hasPlayers && (
          <div className="text-center py-8 text-muted-foreground">
            No players assigned to this pool yet
          </div>
        )}
      </div>
    </div>
  )
}
