'use client'

import { ArrowRight, Crown, Zap, Trophy, Users, Star } from 'lucide-react'
import { cn } from '@/lib/utils'
import { GameButton } from './game-button'
import { CharacterAvatar } from './character-avatar'
import { useTournamentStore } from '@/lib/store'
import type { TournamentStage, Player } from '@/lib/types'

const STAGE_CONFIG = {
  'pools': {
    label: 'Pool Stage',
    icon: Users,
    color: 'bg-blue-500',
    description: 'Racing in pools to determine seeding',
  },
  'last-chance': {
    label: 'Last Chance',
    icon: Zap,
    color: 'bg-yellow-500',
    description: '3rd & 4th place players compete for final spots',
  },
  'semi-finals': {
    label: 'Semi Finals',
    icon: Trophy,
    color: 'bg-purple-500',
    description: 'Top players battle for final berths',
  },
  'final': {
    label: 'Grand Final',
    icon: Crown,
    color: 'bg-green-500',
    description: 'The championship race!',
  },
}

export function TournamentBracket() {
  const { 
    currentTournament, 
    getPoolStandings,
    advanceToLastChance,
    advanceToSemiFinals,
    advanceToFinal,
  } = useTournamentStore()
  
  if (!currentTournament) return null
  
  const stage = currentTournament.stage
  const config = STAGE_CONFIG[stage]
  const Icon = config.icon
  
  // Calculate qualified players from pools
  const qualifiedFromPools: Player[] = []
  const lastChancePlayers: Player[] = []
  const eliminatedPlayers: Player[] = []
  
  currentTournament.pools.forEach(pool => {
    const standings = getPoolStandings(pool.name)
    standings.forEach((player, index) => {
      if (index < 2) qualifiedFromPools.push(player)
      else if (index < 4) lastChancePlayers.push(player)
      else eliminatedPlayers.push(player)
    })
  })
  
  const canAdvanceToLastChance = stage === 'pools' && 
    currentTournament.pools.every(pool => pool.races.length > 0 && pool.races.every(r => r.completed))
  
  const canAdvanceToSemiFinals = stage === 'last-chance' && 
    currentTournament.lastChanceRace?.completed
  
  const canAdvanceToFinal = stage === 'semi-finals' && 
    currentTournament.semiFinals?.every(sf => sf.completed)
  
  return (
    <div className="space-y-6">
      {/* Current Stage Header */}
      <div className={cn(
        'rounded-3xl p-6 text-center relative overflow-hidden',
        config.color
      )}>
        <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 animate-shine" />
        <div className="relative">
          <Icon className="w-12 h-12 mx-auto mb-3 text-white" />
          <h2 className="text-3xl font-black text-white mb-2">
            {config.label}
          </h2>
          <p className="text-white/80">{config.description}</p>
        </div>
      </div>
      
      {/* Stage Progress */}
      <div className="flex items-center justify-between gap-2 p-4 rounded-2xl bg-white/5">
        {(['pools', 'last-chance', 'semi-finals', 'final'] as TournamentStage[]).map((s, index) => {
          const stageConfig = STAGE_CONFIG[s]
          const StageIcon = stageConfig.icon
          const isActive = s === stage
          const isComplete = getStageIndex(stage) > index
          
          return (
            <div key={s} className="flex items-center flex-1">
              <div className={cn(
                'flex flex-col items-center flex-1 gap-2',
              )}>
                <div className={cn(
                  'w-12 h-12 rounded-2xl flex items-center justify-center transition-all',
                  isActive && `${stageConfig.color} text-white shadow-lg scale-110`,
                  isComplete && 'bg-qualified text-green-900',
                  !isActive && !isComplete && 'bg-white/10 text-muted-foreground'
                )}>
                  <StageIcon className="w-6 h-6" />
                </div>
                <span className={cn(
                  'text-xs font-bold text-center',
                  isActive && 'text-foreground',
                  !isActive && 'text-muted-foreground'
                )}>
                  {stageConfig.label}
                </span>
              </div>
              {index < 3 && (
                <ArrowRight className={cn(
                  'w-5 h-5 shrink-0 mx-1',
                  isComplete ? 'text-qualified' : 'text-muted-foreground/30'
                )} />
              )}
            </div>
          )
        })}
      </div>
      
      {/* Player Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Qualified */}
        <StatusCard
          title="Qualified"
          badge="Direct to Semi Finals"
          icon="🏁"
          players={qualifiedFromPools}
          color="bg-qualified"
          textColor="text-green-900"
        />
        
        {/* Last Chance */}
        <StatusCard
          title="Last Chance"
          badge="Fighting for Spots"
          icon="⚡"
          players={lastChancePlayers}
          color="bg-last-chance"
          textColor="text-yellow-900"
        />
        
        {/* Eliminated */}
        <StatusCard
          title="Eliminated"
          badge="Better Luck Next Time"
          icon="💥"
          players={eliminatedPlayers}
          color="bg-eliminated"
          textColor="text-white"
        />
      </div>
      
      {/* Advance Button */}
      <div className="flex justify-center pt-4">
        {stage === 'pools' && (
          <GameButton
            onClick={advanceToLastChance}
            variant="primary"
            size="lg"
            disabled={!canAdvanceToLastChance}
            className="animate-pulse-glow"
          >
            <ArrowRight className="w-5 h-5" />
            Advance to Last Chance Race
          </GameButton>
        )}
        
        {stage === 'last-chance' && (
          <GameButton
            onClick={advanceToSemiFinals}
            variant="primary"
            size="lg"
            disabled={!canAdvanceToSemiFinals}
            className="animate-pulse-glow"
          >
            <ArrowRight className="w-5 h-5" />
            Advance to Semi Finals
          </GameButton>
        )}
        
        {stage === 'semi-finals' && (
          <GameButton
            onClick={advanceToFinal}
            variant="primary"
            size="lg"
            disabled={!canAdvanceToFinal}
            className="animate-pulse-glow"
          >
            <Crown className="w-5 h-5" />
            Advance to Grand Final
          </GameButton>
        )}
        
        {stage === 'final' && currentTournament.final?.completed && (
          <div className="text-center">
            <div className="text-6xl mb-4">🏆</div>
            <h3 className="text-2xl font-black text-primary">Tournament Complete!</h3>
          </div>
        )}
      </div>
    </div>
  )
}

function getStageIndex(stage: TournamentStage): number {
  return ['pools', 'last-chance', 'semi-finals', 'final'].indexOf(stage)
}

interface StatusCardProps {
  title: string
  badge: string
  icon: string
  players: Player[]
  color: string
  textColor: string
}

function StatusCard({ title, badge, icon, players, color, textColor }: StatusCardProps) {
  return (
    <div className="rounded-3xl overflow-hidden bg-white/5 backdrop-blur-sm border border-white/10">
      <div className={cn('px-4 py-3 flex items-center justify-between', color)}>
        <div className="flex items-center gap-2">
          <span className="text-xl">{icon}</span>
          <h3 className={cn('font-bold', textColor)}>{title}</h3>
        </div>
        <span className={cn('text-xs font-medium', textColor)}>{players.length}</span>
      </div>
      <div className="p-4 space-y-2 max-h-48 overflow-y-auto">
        {players.length === 0 ? (
          <p className="text-muted-foreground text-sm text-center py-4">
            No players yet
          </p>
        ) : (
          players.map((player, index) => (
            <div 
              key={player.id}
              className="flex items-center gap-2 p-2 rounded-xl bg-white/5"
            >
              {index < 3 && title === 'Qualified' && (
                <Star className="w-4 h-4 text-primary" />
              )}
              <CharacterAvatar character={player.character} size="sm" />
              <span className="font-medium text-sm truncate flex-1">{player.name}</span>
              <span className="text-xs text-primary font-bold">{player.totalPoints} pts</span>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
