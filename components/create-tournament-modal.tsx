'use client'

import { useState } from 'react'
import { X, Trophy, Calendar } from 'lucide-react'
import { cn } from '@/lib/utils'
import { GameButton } from './game-button'
import { useTournamentStore } from '@/lib/store'

interface CreateTournamentModalProps {
  isOpen: boolean
  onClose: () => void
}

export function CreateTournamentModal({ isOpen, onClose }: CreateTournamentModalProps) {
  const [name, setName] = useState('')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const { createTournament } = useTournamentStore()
  
  if (!isOpen) return null
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    
    createTournament(name.trim(), date)
    setName('')
    setDate(new Date().toISOString().split('T')[0])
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
      <div className="relative w-full max-w-md animate-pop-in">
        <div className="mk-panel p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-primary flex items-center justify-center shadow-md animate-glow">
                <Trophy className="w-6 h-6 text-primary-foreground" />
              </div>
              <h2 className="text-2xl font-black text-card-foreground">New Tournament</h2>
            </div>
            <button
              onClick={onClose}
              className="w-10 h-10 rounded-xl bg-black/5 text-card-foreground flex items-center justify-center hover:bg-black/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Tournament Name */}
            <div>
              <label className="block text-sm font-bold text-card-foreground mb-2">
                Tournament Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Friday Night Showdown..."
                className={cn(
                  'w-full px-4 py-3 rounded-2xl',
                  'bg-black/5 text-card-foreground placeholder:text-card-foreground/40',
                  'border-2 border-black/10 focus:border-primary',
                  'outline-none transition-all duration-200',
                  'text-lg font-medium'
                )}
              />
            </div>
            
            {/* Date */}
            <div>
              <label className="block text-sm font-bold text-card-foreground mb-2">
                <span className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Date
                </span>
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className={cn(
                  'w-full px-4 py-3 rounded-2xl',
                  'bg-black/5 text-card-foreground',
                  'border-2 border-black/10 focus:border-primary',
                  'outline-none transition-all duration-200',
                  'text-lg font-medium'
                )}
              />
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
                disabled={!name.trim()}
                className="flex-1"
              >
                Create Tournament
              </GameButton>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
