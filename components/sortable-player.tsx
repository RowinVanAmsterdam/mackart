'use client'

import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { cn } from '@/lib/utils'
import { CharacterAvatar } from './character-avatar'
import type { Player } from '@/lib/types'
import { GripVertical } from 'lucide-react'

interface SortablePlayerProps {
  player: Player
  rank?: number
  status?: 'qualified' | 'last-chance' | 'eliminated' | 'pending'
}

export function SortablePlayer({ player, rank, status }: SortablePlayerProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: player.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const statusConfig = {
    qualified:     { text: 'Qualified',   cls: 'badge-qualified' },
    'last-chance': { text: 'Last Chance', cls: 'badge-last-chance' },
    eliminated:    { text: 'Eliminated',  cls: 'badge-eliminated' },
    pending:       { text: 'Pending',     cls: '' },
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150',
        'cursor-grab active:cursor-grabbing',
        isDragging ? 'opacity-40 scale-95' : 'hover:bg-[#1240a8]/06',
        rank === 1 && 'rank-1-row',
        rank === 2 && 'rank-2-row',
        rank === 3 && 'rank-3-row',
        rank && rank > 3 && 'bg-[#1240a8]/04',
      )}
      {...attributes}
      {...listeners}
    >
      <GripVertical className="w-4 h-4 text-[#1240a8]/25 shrink-0" />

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

      <p className="font-black text-lg text-[#1240a8]">
        {player.totalPoints}
        <span className="text-xs font-semibold text-[#1240a8]/50 ml-0.5">pts</span>
      </p>

      {status && status !== 'pending' && (
        <div className={cn('px-2 py-1 rounded-full text-xs font-bold', statusConfig[status].cls)}>
          <span className="hidden sm:inline">{statusConfig[status].text}</span>
        </div>
      )}
    </div>
  )
}

/* ── Race finish-order drag item ──────────────────────────── */
interface DraggableRaceItemProps {
  player: Player
  position: number
}

export function DraggableRaceItem({ player, position }: DraggableRaceItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: player.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const MK_POINTS = [15, 12, 10, 8, 6, 5, 4, 3]

  const positionStyles: Record<number, string> = {
    1: 'bg-primary text-primary-foreground',
    2: 'bg-gray-300 text-gray-700',
    3: 'bg-amber-500 text-white',
    4: 'bg-[#1240a8] text-white',
    5: 'bg-[#1240a8]/70 text-white',
    6: 'bg-[#1240a8]/55 text-white',
    7: 'bg-[#1240a8]/45 text-white',
    8: 'bg-[#1240a8]/35 text-white',
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-150',
        'cursor-grab active:cursor-grabbing',
        isDragging ? 'opacity-40 scale-95' : 'hover:bg-[#1240a8]/06',
      )}
      {...attributes}
      {...listeners}
    >
      <GripVertical className="w-5 h-5 text-[#1240a8]/30 shrink-0" />

      <div className={cn(
        'w-9 h-9 rounded-xl flex items-center justify-center font-black text-base shrink-0',
        positionStyles[position] ?? 'bg-[#1240a8]/10 text-[#1240a8]/60'
      )}>
        {position}
      </div>

      <CharacterAvatar character={player.character} size="md" />

      <div className="flex-1 min-w-0">
        <p className="font-bold text-card-foreground">{player.name}</p>
        {player.department && (
          <p className="text-sm text-[#1240a8]/50">{player.department}</p>
        )}
      </div>

      <div className="text-right px-3 py-1.5 rounded-lg bg-[#1240a8]/08">
        <p className="text-[10px] text-[#1240a8]/50 font-semibold uppercase">Points</p>
        <p className="font-black text-xl text-[#1240a8]">
          +{position <= 8 ? MK_POINTS[position - 1] : 0}
        </p>
      </div>
    </div>
  )
}
