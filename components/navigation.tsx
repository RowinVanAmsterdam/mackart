'use client'

import { Users, Grid3X3, Flag, Trophy, BarChart3 } from 'lucide-react'
import { cn } from '@/lib/utils'

export type Tab = 'players' | 'pools' | 'racing' | 'bracket' | 'scoreboard'

interface NavigationProps {
  activeTab: Tab
  onTabChange: (tab: Tab) => void
}

const TABS = [
  { id: 'players' as const,    label: 'Players',   icon: Users },
  { id: 'pools' as const,      label: 'Pools',     icon: Grid3X3 },
  { id: 'racing' as const,     label: 'Racing',    icon: Flag },
  { id: 'bracket' as const,    label: 'Bracket',   icon: Trophy },
  { id: 'scoreboard' as const, label: 'Scores',    icon: BarChart3 },
]

export function Navigation({ activeTab, onTabChange }: NavigationProps) {
  return (
    <nav className="sticky bottom-0 z-40 px-4 pb-4 pt-2">
      <div className="max-w-3xl mx-auto">
        <div className="mk-panel p-2 flex items-center justify-around gap-1">
          {TABS.map((tab) => {
            const Icon = tab.icon
            const isActive = activeTab === tab.id

            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={cn(
                  'flex flex-col md:flex-row items-center gap-1 md:gap-2',
                  'px-3 py-2 md:px-5 md:py-2.5 rounded-xl flex-1 md:flex-none',
                  'transition-all duration-150 font-bold text-xs md:text-sm',
                  isActive
                    ? 'bg-primary text-primary-foreground game-button'
                    : 'text-[#1240a8]/50 hover:text-[#1240a8] hover:bg-[#1240a8]/08'
                )}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span className="leading-none">{tab.label}</span>
              </button>
            )
          })}
        </div>
      </div>
    </nav>
  )
}
