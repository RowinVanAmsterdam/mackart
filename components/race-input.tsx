'use client'

import { useState, useEffect } from 'react'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { Flag, Trophy, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { GameButton } from './game-button'
import { DraggableRaceItem } from './sortable-player'
import { useTournamentStore } from '@/lib/store'
import type { PoolName, Player, Race } from '@/lib/types'
import { POOL_COLORS, POINTS_SYSTEM } from '@/lib/types'

interface RaceInputProps {
  poolName: PoolName
  race: Race
  onClose: () => void
}

export function RaceInput({ poolName, race, onClose }: RaceInputProps) {
  const { currentTournament, submitRaceResults } = useTournamentStore()
  const pool = currentTournament?.pools.find(p => p.name === poolName)
  
  const [orderedPlayers, setOrderedPlayers] = useState<Player[]>([])
  
  useEffect(() => {
    if (pool) {
      // If race has results, use that order, otherwise use pool order
      if (race.results.length > 0) {
        const sorted = [...pool.players].sort((a, b) => {
          const aResult = race.results.find(r => r.playerId === a.id)
          const bResult = race.results.find(r => r.playerId === b.id)
          return (aResult?.position || 99) - (bResult?.position || 99)
        })
        setOrderedPlayers(sorted)
      } else {
        setOrderedPlayers([...pool.players])
      }
    }
  }, [pool, race])
  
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
  
  if (!pool) return null
  
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    
    if (over && active.id !== over.id) {
      setOrderedPlayers((items) => {
        const oldIndex = items.findIndex(p => p.id === active.id)
        const newIndex = items.findIndex(p => p.id === over.id)
        return arrayMove(items, oldIndex, newIndex)
      })
    }
  }
  
  const handleSubmit = () => {
    const results = orderedPlayers.map((player, index) => ({
      playerId: player.id,
      position: index + 1,
    }))
    
    submitRaceResults(race.id, results)
    onClose()
  }
  
  const color = POOL_COLORS[poolName]
  
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-hidden animate-bounce-in">
        <div className="bg-card rounded-3xl shadow-2xl border border-white/10 flex flex-col max-h-[90vh]">
          {/* Header */}
          <div 
            className="p-6 rounded-t-3xl flex items-center justify-between shrink-0"
            style={{ background: `linear-gradient(145deg, ${color}60, ${color}30)` }}
          >
            <div className="flex items-center gap-4">
              <div 
                className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl font-black text-white shadow-lg"
                style={{ backgroundColor: color }}
              >
                {poolName}
              </div>
              <div>
                <h2 className="text-2xl font-black text-foreground">
                  Pool {poolName} - Race {pool.races.indexOf(race) + 1}
                </h2>
                <p className="text-foreground/70">
                  Drag to reorder finishing positions
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          
          {/* Race Order */}
          <div className="flex-1 overflow-y-auto p-6">
            <div className="mb-4 flex items-center gap-2 text-muted-foreground">
              <Flag className="w-5 h-5" />
              <span className="font-bold">Finishing Order (1st at top)</span>
            </div>
            
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={orderedPlayers.map(p => p.id)}
                strategy={verticalListSortingStrategy}
              >
                <div className="space-y-3">
                  {orderedPlayers.map((player, index) => (
                    <DraggableRaceItem
                      key={player.id}
                      player={player}
                      position={index + 1}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          </div>
          
          {/* Footer */}
          <div className="p-6 border-t border-white/10 shrink-0">
            <div className="flex gap-3">
              <GameButton
                onClick={onClose}
                variant="ghost"
                className="flex-1"
              >
                Cancel
              </GameButton>
              <GameButton
                onClick={handleSubmit}
                variant="primary"
                className="flex-1"
              >
                <Trophy className="w-5 h-5" />
                Submit Results
              </GameButton>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
