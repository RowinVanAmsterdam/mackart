'use client'

import { Flag, ChevronLeft } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useTournamentStore } from '@/lib/store'

interface HeaderProps {
  onBack?: () => void
}

export function Header({ onBack }: HeaderProps) {
  const { currentTournament } = useTournamentStore()

  return (
    <header className="sticky top-0 z-40 px-4 py-3">
      <div className="max-w-7xl mx-auto">
        <div className="mk-panel px-5 py-3 flex items-center justify-between">
          {/* Left */}
          <div className="flex items-center gap-3">
            {onBack && (
              <button
                onClick={onBack}
                className="w-9 h-9 rounded-xl bg-[#1240a8]/10 flex items-center justify-center hover:bg-[#1240a8]/20 transition-colors"
              >
                <ChevronLeft className="w-5 h-5 text-[#1240a8]" />
              </button>
            )}

            <div className="flex items-center gap-3">
              {/* Yellow flag badge */}
              <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-md animate-glow shrink-0">
                <Flag className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-black text-[#0f1f5c] tracking-tight leading-none">
                  Mackart
                </h1>
                {currentTournament && (
                  <p className="text-xs text-[#1240a8]/60 font-semibold mt-0.5">
                    {currentTournament.name}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Right — stage chip */}
          {currentTournament && (
            <div className="px-3 py-1.5 rounded-full bg-[#1240a8]/10 text-[#1240a8] text-xs font-bold uppercase tracking-wide">
              {currentTournament.stage.replace('-', ' ')}
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
