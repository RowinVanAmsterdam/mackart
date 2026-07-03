'use client'

import { useState } from 'react'
import { X, UserPlus } from 'lucide-react'
import { cn } from '@/lib/utils'
import { GameButton } from './game-button'
import { CharacterSelect } from './character-avatar'
import { useTournamentStore } from '@/lib/store'
import type { Character } from '@/lib/types'

interface AddPlayerModalProps {
  isOpen: boolean
  onClose: () => void
}

export function AddPlayerModal({ isOpen, onClose }: AddPlayerModalProps) {
  const [name, setName] = useState('')
  const [department, setDepartment] = useState('')
  const [character, setCharacter] = useState<Character | null>(null)
  const { addPlayer } = useTournamentStore()
  
  if (!isOpen) return null
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !character) return
    
    addPlayer({
      name: name.trim(),
      department: department.trim() || undefined,
      character,
    })
    
    setName('')
    setDepartment('')
    setCharacter(null)
    onClose()
  }
  
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative w-full max-w-lg animate-pop-in">
        <div className="mk-panel p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-primary flex items-center justify-center shadow-md">
                <UserPlus className="w-6 h-6 text-primary-foreground" />
              </div>
              <h2 className="text-2xl font-black text-card-foreground">Add Player</h2>
            </div>
            <button
              onClick={onClose}
              className="w-10 h-10 rounded-xl bg-black/5 text-card-foreground flex items-center justify-center hover:bg-black/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Name Input */}
            <div>
              <label className="block text-sm font-bold text-card-foreground mb-2">
                Player Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter player name..."
                className={cn(
                  'w-full px-4 py-3 rounded-2xl',
                  'bg-black/5 text-card-foreground placeholder:text-card-foreground/40',
                  'border-2 border-black/10 focus:border-primary',
                  'outline-none transition-all duration-200',
                  'text-lg font-medium'
                )}
              />
            </div>
            
            {/* Department Input */}
            <div>
              <label className="block text-sm font-bold text-card-foreground mb-2">
                Department (Optional)
              </label>
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="e.g. Engineering, Marketing..."
                className={cn(
                  'w-full px-4 py-3 rounded-2xl',
                  'bg-black/5 text-card-foreground placeholder:text-card-foreground/40',
                  'border-2 border-black/10 focus:border-primary',
                  'outline-none transition-all duration-200',
                  'text-lg font-medium'
                )}
              />
            </div>
            
            {/* Character Selection */}
            <div>
              <label className="block text-sm font-bold text-card-foreground mb-2">
                Choose Character *
              </label>
              <CharacterSelect value={character} onChange={setCharacter} />
            </div>
            
            {/* Submit */}
            <div className="flex gap-3 pt-2">
              <GameButton
                type="button"
                variant="subtle"
                onClick={onClose}
                className="flex-1"
              >
                Cancel
              </GameButton>
              <GameButton
                type="submit"
                variant="primary"
                disabled={!name.trim() || !character}
                className="flex-1"
              >
                Add Player
              </GameButton>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
