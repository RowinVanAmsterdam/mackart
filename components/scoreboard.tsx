'use client'

import { Trophy, Crown, Medal, Flame } from 'lucide-react'
import { cn } from '@/lib/utils'
import { CharacterAvatar } from './character-avatar'
import { useTournamentStore } from '@/lib/store'
import { POOL_COLORS, type PoolName } from '@/lib/types'

export function Scoreboard() {
  const { currentTournament, getPoolStandings, getPlayerStatus } = useTournamentStore()

  if (!currentTournament) return null

  const allPlayers = [...currentTournament.players].sort((a, b) => b.totalPoints - a.totalPoints)

  return (
    <div className="space-y-8">
      {/* ── Podium ─────────────────────────────────── */}
      <div className="mk-panel p-6 rounded-2xl text-center">
        <h2 className="text-xl font-black text-[#0f1f5c] mb-6 flex items-center justify-center gap-2">
          <Trophy className="w-6 h-6 text-primary" />
          Tournament Leaders
        </h2>

        <div className="flex items-end justify-center gap-6 mb-2">
          {allPlayers[1] && (
            <PodiumSpot player={allPlayers[1]} position={2} height="h-28" status={getPlayerStatus(allPlayers[1].id)} />
          )}
          {allPlayers[0] && (
            <PodiumSpot player={allPlayers[0]} position={1} height="h-36" status={getPlayerStatus(allPlayers[0].id)} />
          )}
          {allPlayers[2] && (
            <PodiumSpot player={allPlayers[2]} position={3} height="h-20" status={getPlayerStatus(allPlayers[2].id)} />
          )}
        </div>
      </div>

      {/* ── Pool Scoreboards ────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {currentTournament.pools.map((pool) => (
          <PoolScoreboard key={pool.name} poolName={pool.name} />
        ))}
      </div>
    </div>
  )
}

interface PodiumSpotProps {
  player: { id: string; name: string; character: string; totalPoints: number }
  position: 1 | 2 | 3
  height: string
  status: 'qualified' | 'last-chance' | 'eliminated' | 'pending'
}

const positionConfig = {
  1: { podium: 'bg-primary',          icon: Crown,  label: '1st', iconBg: 'bg-primary',    iconText: 'text-primary-foreground' },
  2: { podium: 'bg-gray-300',         icon: Medal,  label: '2nd', iconBg: 'bg-gray-300',   iconText: 'text-gray-700' },
  3: { podium: 'bg-amber-500',        icon: Medal,  label: '3rd', iconBg: 'bg-amber-500',  iconText: 'text-white' },
}

const statusLabels = {
  qualified:     { text: 'Qualified',    cls: 'badge-qualified' },
  'last-chance': { text: 'Last Chance',  cls: 'badge-last-chance' },
  eliminated:    { text: 'Out',          cls: 'badge-eliminated' },
  pending:       { text: 'Racing',       cls: 'bg-[#1240a8]/10 text-[#1240a8]/60 border border-[#1240a8]/15' },
}

function PodiumSpot({ player, position, height, status }: PodiumSpotProps) {
  const cfg = positionConfig[position]
  const Icon = cfg.icon

  return (
    <div className="flex flex-col items-center animate-pop-in" style={{ animationDelay: `${position * 80}ms` }}>
      {/* Avatar */}
      <div className={cn('relative mb-2', position === 1 && 'animate-float')}>
        <CharacterAvatar character={player.character} size="xl" />
        <div className={cn('absolute -top-1 -right-1 w-7 h-7 rounded-full flex items-center justify-center shadow-md', cfg.iconBg)}>
          <Icon className={cn('w-4 h-4', cfg.iconText)} />
        </div>
      </div>
      <p className="font-black text-[#0f1f5c] text-sm">{player.name}</p>
      <p className="font-black text-2xl text-[#1240a8]">{player.totalPoints}</p>
      <div className={cn('px-2 py-0.5 rounded-full text-xs font-bold mt-1', statusLabels[status].cls)}>
        {statusLabels[status].text}
      </div>

      {/* Podium block */}
      <div className={cn('w-20 rounded-t-xl flex items-end justify-center pb-2 mt-3 shadow-md', height, cfg.podium)}>
        <span className="font-black text-white/90 text-xl">{cfg.label}</span>
      </div>
    </div>
  )
}

function PoolScoreboard({ poolName }: { poolName: PoolName }) {
  const { getPoolStandings, getPlayerStatus, currentTournament } = useTournamentStore()
  const standings = getPoolStandings(poolName)
  const pool = currentTournament?.pools.find(p => p.name === poolName)
  const color = POOL_COLORS[poolName]

  if (!pool) return null
  const totalRaces = pool.races.filter(r => r.completed).length

  return (
    <div className="mk-panel rounded-2xl overflow-hidden">
      {/* Colored header */}
      <div className="px-5 py-3 flex items-center justify-between" style={{ background: color }}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-white/25 flex items-center justify-center font-black text-white text-lg">
            {poolName}
          </div>
          <div>
            <h3 className="font-black text-white text-sm leading-none">Pool {poolName}</h3>
            <p className="text-white/70 text-xs mt-0.5">{totalRaces} races done</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Flame className="w-4 h-4 text-white/80" />
          <span className="font-bold text-xs text-white/80">Live</span>
        </div>
      </div>

      {/* Rows */}
      <div className="p-4 space-y-1.5">
        {standings.length === 0 ? (
          <p className="text-center text-[#1240a8]/40 py-8 text-sm">No players in this pool</p>
        ) : (
          standings.map((player, index) => {
            const status = getPlayerStatus(player.id)
            const statusConfig = statusLabels[status]

            return (
              <div
                key={player.id}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all',
                  'hover:bg-[#1240a8]/05',
                  index === 0 && 'rank-1-row',
                  index === 1 && 'rank-2-row',
                  index === 2 && 'rank-3-row',
                )}
              >
                <div className={cn(
                  'w-7 h-7 rounded-full flex items-center justify-center font-black text-xs shrink-0',
                  index === 0 && 'bg-primary text-primary-foreground',
                  index === 1 && 'bg-gray-300 text-gray-700',
                  index === 2 && 'bg-amber-500 text-white',
                  index > 2  && 'bg-[#1240a8]/10 text-[#1240a8]/60'
                )}>
                  {index + 1}
                </div>

                <CharacterAvatar character={player.character} size="sm" />

                <div className="flex-1 min-w-0">
                  <p className="font-bold text-card-foreground truncate text-sm">{player.name}</p>
                  {player.department && (
                    <p className="text-xs text-[#1240a8]/50 truncate">{player.department}</p>
                  )}
                </div>

                <p className="font-black text-xl text-[#1240a8]">{player.totalPoints}</p>

                <div className={cn('px-2 py-0.5 rounded-full text-xs font-bold', statusConfig.cls)}>
                  {statusConfig.text}
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
