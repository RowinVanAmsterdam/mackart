'use client'

import { Trophy, Users, Calendar, Trash2, Play } from 'lucide-react'
import { cn } from '@/lib/utils'
import { GameButton } from './game-button'
import { CharacterAvatar } from './character-avatar'
import type { Tournament } from '@/lib/types'

interface TournamentCardProps {
  tournament: Tournament
  onSelect: () => void
  onDelete: () => void
}

const stageLabels = {
  'pools': 'Pool Stage',
  'last-chance': 'Last Chance',
  'semi-finals': 'Semi Finals',
  'final': 'Grand Final',
}

const stageColors = {
  'pools': 'bg-highlight',
  'last-chance': 'bg-last-chance',
  'semi-finals': 'bg-pool-c',
  'final': 'bg-qualified',
}

export function TournamentCard({ tournament, onSelect, onDelete }: TournamentCardProps) {
  const playerCharacters = tournament.players.slice(0, 6)
  const remainingCount = tournament.players.length - 6
  
  return (
    <div className={cn(
      'group relative overflow-hidden rounded-xl p-5 transition-all duration-200',
      'game-card border border-border',
      'hover:border-primary/30',
    )}>
      
      {/* Delete button */}
      <button
        onClick={(e) => {
          e.stopPropagation()
          onDelete()
        }}
        className={cn(
          'absolute top-3 right-3 w-8 h-8 rounded-xl',
          'bg-destructive/80 text-white',
          'flex items-center justify-center',
          'opacity-0 group-hover:opacity-100 transition-opacity',
          'hover:bg-destructive hover:scale-110'
        )}
      >
        <Trash2 className="w-4 h-4" />
      </button>
      
      {/* Header */}
      <div className="flex items-start gap-4 mb-4">
        <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center shadow-lg shrink-0">
          <Trophy className="w-6 h-6 text-primary-foreground" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-black text-xl text-foreground truncate pr-8">
            {tournament.name}
          </h3>
          <div className="flex items-center gap-2 mt-1 text-muted-foreground text-sm">
            <Calendar className="w-4 h-4" />
            <span>{new Date(tournament.date).toLocaleDateString()}</span>
          </div>
        </div>
      </div>
      
      {/* Stage Badge */}
      <div className={cn(
        'inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-bold mb-4',
        stageColors[tournament.stage],
        'text-white shadow-md'
      )}>
        <span className="animate-pulse">
          {tournament.stage === 'pools' && '🏁'}
          {tournament.stage === 'last-chance' && '⚡'}
          {tournament.stage === 'semi-finals' && '🔥'}
          {tournament.stage === 'final' && '👑'}
        </span>
        {stageLabels[tournament.stage]}
      </div>
      
      {/* Player Avatars */}
      <div className="flex items-center gap-2 mb-5">
        <Users className="w-4 h-4 text-muted-foreground" />
        <div className="flex -space-x-2">
          {playerCharacters.map((player) => (
            <CharacterAvatar
              key={player.id}
              character={player.character}
              size="sm"
              className="ring-2 ring-card"
            />
          ))}
          {remainingCount > 0 && (
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-xs font-bold ring-2 ring-card">
              +{remainingCount}
            </div>
          )}
        </div>
        <span className="text-sm text-muted-foreground ml-1">
          {tournament.players.length} players
        </span>
      </div>
      
      {/* Action Button */}
      <GameButton 
        onClick={onSelect} 
        variant="primary" 
        size="md"
        className="w-full"
      >
        <Play className="w-4 h-4" />
        Continue Tournament
      </GameButton>
    </div>
  )
}
