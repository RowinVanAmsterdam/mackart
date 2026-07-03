'use client'

import { useState } from 'react'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
} from '@dnd-kit/core'
import {
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable'
import { Shuffle, Users } from 'lucide-react'
import { cn } from '@/lib/utils'
import { GameButton } from './game-button'
import { PoolCard } from './pool-card'
import { CharacterAvatar } from './character-avatar'
import { useTournamentStore } from '@/lib/store'
import type { PoolName, Player } from '@/lib/types'

export function PoolsManager() {
  const [activeId, setActiveId] = useState<string | null>(null)
  const { 
    currentTournament, 
    assignPlayerToPool, 
    autoAssignPools,
  } = useTournamentStore()
  
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )
  
  if (!currentTournament) return null
  
  const unassignedPlayers = currentTournament.players.filter(
    player => !currentTournament.pools.some(pool => 
      pool.players.some(p => p.id === player.id)
    )
  )
  
  const activePlayer = activeId 
    ? currentTournament.players.find(p => p.id === activeId)
    : null
  
  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string)
  }
  
  const handleDragEnd = (event: DragEndEvent) => {
    setActiveId(null)
    const { active, over } = event
    
    if (!over) return
    
    const overId = over.id as string
    
    // Check if dropped on a pool
    if (overId.startsWith('pool-')) {
      const poolName = overId.replace('pool-', '') as PoolName
      assignPlayerToPool(active.id as string, poolName)
    }
  }
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-foreground">Pool Assignment</h2>
          <p className="text-muted-foreground">
            Drag players into pools or auto-assign randomly
          </p>
        </div>
        <GameButton 
          onClick={autoAssignPools}
          variant="secondary"
          size="md"
          disabled={currentTournament.players.length === 0}
        >
          <Shuffle className="w-5 h-5" />
          Auto-Assign
        </GameButton>
      </div>
      
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        {/* Unassigned Players */}
        {unassignedPlayers.length > 0 && (
          <div className="p-5 rounded-3xl bg-white/5 backdrop-blur-sm border border-white/10">
            <div className="flex items-center gap-2 mb-4">
              <Users className="w-5 h-5 text-muted-foreground" />
              <h3 className="font-bold text-foreground">
                Unassigned Players ({unassignedPlayers.length})
              </h3>
            </div>
            <div className="flex flex-wrap gap-3">
              {unassignedPlayers.map((player) => (
                <DraggablePlayerChip key={player.id} player={player} />
              ))}
            </div>
          </div>
        )}
        
        {/* Pools Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
          {currentTournament.pools.map((pool) => (
            <PoolCard
              key={pool.name}
              poolName={pool.name}
              players={pool.players}
              isDraggable
            />
          ))}
        </div>
        
        <DragOverlay>
          {activePlayer && (
            <div className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-primary text-primary-foreground shadow-2xl">
              <CharacterAvatar character={activePlayer.character} size="sm" />
              <span className="font-bold">{activePlayer.name}</span>
            </div>
          )}
        </DragOverlay>
      </DndContext>
    </div>
  )
}

interface DraggablePlayerChipProps {
  player: Player
}

import { useDraggable } from '@dnd-kit/core'
import { CSS } from '@dnd-kit/utilities'

function DraggablePlayerChip({ player }: DraggablePlayerChipProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging,
  } = useDraggable({ id: player.id })
  
  const style = {
    transform: CSS.Translate.toString(transform),
  }
  
  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'flex items-center gap-2 px-4 py-2 rounded-2xl',
        'bg-white/10 backdrop-blur-sm border border-white/20',
        'cursor-grab active:cursor-grabbing',
        'hover:bg-white/20 hover:border-primary/50 transition-all',
        isDragging && 'opacity-50'
      )}
      {...attributes}
      {...listeners}
    >
      <CharacterAvatar character={player.character} size="sm" />
      <span className="font-bold text-foreground">{player.name}</span>
    </div>
  )
}
