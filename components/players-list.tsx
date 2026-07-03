'use client'

import { useState } from 'react'
import { UserPlus, Trash2, Edit2, Check, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { GameButton } from './game-button'
import { CharacterAvatar, CharacterSelect } from './character-avatar'
import { AddPlayerModal } from './add-player-modal'
import { useTournamentStore } from '@/lib/store'
import type { Player, Character } from '@/lib/types'

export function PlayersList() {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [editingPlayer, setEditingPlayer] = useState<string | null>(null)
  const { currentTournament, removePlayer, updatePlayer } = useTournamentStore()
  
  if (!currentTournament) return null
  
  const players = currentTournament.players
  
  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-foreground">Players</h2>
          <p className="text-muted-foreground">
            {players.length} racers registered
          </p>
        </div>
        <GameButton 
          onClick={() => setIsAddModalOpen(true)}
          variant="primary"
          size="md"
        >
          <UserPlus className="w-5 h-5" />
          Add Player
        </GameButton>
      </div>
      
      {/* Players Grid */}
      {players.length === 0 ? (
        <div className="text-center py-12 rounded-3xl bg-white/5 border-2 border-dashed border-white/20">
          <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-white/10 flex items-center justify-center">
            <UserPlus className="w-10 h-10 text-muted-foreground" />
          </div>
          <h3 className="text-xl font-bold text-foreground mb-2">No Players Yet</h3>
          <p className="text-muted-foreground mb-4">
            Add players to start your tournament
          </p>
          <GameButton 
            onClick={() => setIsAddModalOpen(true)}
            variant="primary"
          >
            <UserPlus className="w-5 h-5" />
            Add First Player
          </GameButton>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {players.map((player) => (
            <PlayerCard
              key={player.id}
              player={player}
              isEditing={editingPlayer === player.id}
              onEdit={() => setEditingPlayer(player.id)}
              onCancelEdit={() => setEditingPlayer(null)}
              onSave={(updates) => {
                updatePlayer(player.id, updates)
                setEditingPlayer(null)
              }}
              onDelete={() => removePlayer(player.id)}
            />
          ))}
        </div>
      )}
      
      {/* Add Player Modal */}
      <AddPlayerModal 
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
      />
    </div>
  )
}

interface PlayerCardProps {
  player: Player
  isEditing: boolean
  onEdit: () => void
  onCancelEdit: () => void
  onSave: (updates: Partial<Player>) => void
  onDelete: () => void
}

function PlayerCard({ 
  player, 
  isEditing, 
  onEdit, 
  onCancelEdit, 
  onSave, 
  onDelete 
}: PlayerCardProps) {
  const [editName, setEditName] = useState(player.name)
  const [editDepartment, setEditDepartment] = useState(player.department || '')
  const [editCharacter, setEditCharacter] = useState<Character>(player.character)
  
  const handleSave = () => {
    onSave({
      name: editName.trim(),
      department: editDepartment.trim() || undefined,
      character: editCharacter,
    })
  }
  
  if (isEditing) {
    return (
      <div className={cn(
        'rounded-3xl p-5 transition-all duration-300',
        'bg-gradient-to-br from-white/15 to-white/5',
        'backdrop-blur-sm border-2 border-primary',
      )}>
        <div className="space-y-4">
          <input
            type="text"
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            placeholder="Player name..."
            className={cn(
              'w-full px-4 py-2 rounded-xl',
              'bg-input text-foreground placeholder:text-muted-foreground',
              'border-2 border-transparent focus:border-primary',
              'outline-none transition-all duration-200',
              'font-bold'
            )}
          />
          <input
            type="text"
            value={editDepartment}
            onChange={(e) => setEditDepartment(e.target.value)}
            placeholder="Department (optional)..."
            className={cn(
              'w-full px-4 py-2 rounded-xl',
              'bg-input text-foreground placeholder:text-muted-foreground',
              'border-2 border-transparent focus:border-primary',
              'outline-none transition-all duration-200',
              'text-sm'
            )}
          />
          <CharacterSelect 
            value={editCharacter} 
            onChange={setEditCharacter} 
            className="!p-2"
          />
          <div className="flex gap-2">
            <GameButton
              onClick={onCancelEdit}
              variant="ghost"
              size="sm"
              className="flex-1"
            >
              <X className="w-4 h-4" />
              Cancel
            </GameButton>
            <GameButton
              onClick={handleSave}
              variant="primary"
              size="sm"
              className="flex-1"
              disabled={!editName.trim()}
            >
              <Check className="w-4 h-4" />
              Save
            </GameButton>
          </div>
        </div>
      </div>
    )
  }
  
  return (
    <div className={cn(
      'group relative rounded-3xl p-5 transition-all duration-300',
      'bg-gradient-to-br from-white/15 to-white/5',
      'backdrop-blur-sm border border-white/10',
      'hover:border-white/30 hover:scale-[1.02]',
    )}>
      {/* Actions */}
      <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={onEdit}
          className={cn(
            'w-8 h-8 rounded-xl',
            'bg-white/20 text-foreground',
            'flex items-center justify-center',
            'hover:bg-primary hover:text-primary-foreground transition-colors'
          )}
        >
          <Edit2 className="w-4 h-4" />
        </button>
        <button
          onClick={onDelete}
          className={cn(
            'w-8 h-8 rounded-xl',
            'bg-destructive/80 text-white',
            'flex items-center justify-center',
            'hover:bg-destructive transition-colors'
          )}
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
      
      {/* Content */}
      <div className="flex items-center gap-4">
        <CharacterAvatar character={player.character} size="lg" />
        <div className="min-w-0 flex-1">
          <h3 className="font-bold text-lg text-foreground truncate">
            {player.name}
          </h3>
          {player.department && (
            <p className="text-sm text-muted-foreground truncate">
              {player.department}
            </p>
          )}
          <div className="mt-2 flex items-center gap-2">
            <span className="px-2 py-1 rounded-lg bg-primary/20 text-primary text-sm font-bold">
              {player.totalPoints} pts
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
