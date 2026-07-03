'use client'

import { cn } from '@/lib/utils'
import { POOL_COLORS, type PoolName, type Player } from '@/lib/types'
import { CharacterAvatar } from './character-avatar'
import { useTournamentStore } from '@/lib/store'
import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { SortablePlayer } from './sortable-player'

interface PoolCardProps {
  poolName: PoolName
  players: Player[]
  onPlayerClick?: (player: Player) => void
  showRanking?: boolean
  isDraggable?: boolean
}

export function PoolCard({
  poolName,
  players,
  onPlayerClick,
  showRanking = false,
  isDraggable = false,
}: PoolCardProps) {
  const color = POOL_COLORS[poolName]
  const { getPlayerStatus, getPoolStandings } = useTournamentStore()

  const displayPlayers = showRanking ? getPoolStandings(poolName) : players

  const { setNodeRef, isOver } = useDroppable({
    id: `pool-${poolName}`,
    data: { poolName },
  })

  return (
    <div
      ref={setNodeRef}
      className={cn(
        'pool-card mk-panel rounded-2xl overflow-hidden transition-all duration-200',
        isOver && 'ring-4 ring-primary ring-offset-2 ring-offset-transparent scale-[1.01]'
      )}
    >
      {/* Colored header band */}
      <div
        className="px-5 py-3 flex items-center gap-3"
        style={{ background: color }}
      >
        <div className="w-9 h-9 rounded-lg bg-white/25 flex items-center justify-center text-lg font-black text-white">
          {poolName}
        </div>
        <div>
          <h3 className="font-black text-white text-base leading-none">Pool {poolName}</h3>
          <p className="text-white/75 text-xs mt-0.5">{players.length} players</p>
        </div>
      </div>

      {/* Players */}
      <div className="p-4">
        {isDraggable ? (
          <SortableContext
            items={displayPlayers.map(p => p.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-2 min-h-[90px]">
              {displayPlayers.length === 0 ? (
                <div className="h-20 rounded-xl border-2 border-dashed border-[#1240a8]/15 flex items-center justify-center text-[#1240a8]/40 text-sm font-semibold">
                  Drop players here
                </div>
              ) : (
                displayPlayers.map((player, index) => (
                  <SortablePlayer
                    key={player.id}
                    player={player}
                    rank={showRanking ? index + 1 : undefined}
                    status={showRanking ? getPlayerStatus(player.id) : undefined}
                  />
                ))
              )}
            </div>
          </SortableContext>
        ) : (
          <div className="space-y-2 min-h-[90px]">
            {displayPlayers.length === 0 ? (
              <div className="h-20 rounded-xl border-2 border-dashed border-[#1240a8]/15 flex items-center justify-center text-[#1240a8]/40 text-sm font-semibold">
                No players yet
              </div>
            ) : (
              displayPlayers.map((player, index) => (
                <PlayerRow
                  key={player.id}
                  player={player}
                  rank={showRanking ? index + 1 : undefined}
                  status={showRanking ? getPlayerStatus(player.id) : undefined}
                  onClick={() => onPlayerClick?.(player)}
                />
              ))
            )}
          </div>
        )}
      </div>
    </div>
  )
}

interface PlayerRowProps {
  player: Player
  rank?: number
  status?: 'qualified' | 'last-chance' | 'eliminated' | 'pending'
  onClick?: () => void
}

function PlayerRow({ player, rank, status, onClick }: PlayerRowProps) {
  const statusConfig = {
    qualified:    { text: 'Qualified',    cls: 'badge-qualified' },
    'last-chance':{ text: 'Last Chance',  cls: 'badge-last-chance' },
    eliminated:   { text: 'Eliminated',   cls: 'badge-eliminated' },
    pending:      { text: 'Pending',      cls: '' },
  }

  return (
    <div
      className={cn(
        'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150',
        'border border-transparent',
        onClick && 'cursor-pointer hover:bg-[#1240a8]/06',
        rank === 1 && 'rank-1-row',
        rank === 2 && 'rank-2-row',
        rank === 3 && 'rank-3-row',
        rank && rank > 3 && 'bg-[#1240a8]/04',
      )}
      onClick={onClick}
    >
      {rank && (
        <div className={cn(
          'w-7 h-7 rounded-full flex items-center justify-center font-black text-xs shrink-0',
          rank === 1 && 'bg-primary text-primary-foreground',
          rank === 2 && 'bg-gray-300 text-gray-700',
          rank === 3 && 'bg-amber-500 text-white',
          rank > 3  && 'bg-[#1240a8]/10 text-[#1240a8]/60'
        )}>
          {rank}
        </div>
      )}

      <CharacterAvatar character={player.character} size="sm" />

      <div className="flex-1 min-w-0">
        <p className="font-bold text-card-foreground truncate text-sm">{player.name}</p>
        {player.department && (
          <p className="text-xs text-[#1240a8]/50 truncate">{player.department}</p>
        )}
      </div>

      <p className="font-black text-lg text-[#1240a8]">{player.totalPoints}<span className="text-xs font-semibold text-[#1240a8]/50 ml-0.5">pts</span></p>

      {status && status !== 'pending' && (
        <div className={cn('px-2 py-1 rounded-full text-xs font-bold', statusConfig[status].cls)}>
          <span className="hidden sm:inline">{statusConfig[status].text}</span>
        </div>
      )}
    </div>
  )
}
