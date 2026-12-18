'use client'

import { getPlayer, playerName, playerTeam } from '@/lib/labels'
import { podium } from '@/lib/tournament'
import type { Tournament } from '@/lib/types'
import { cn } from '@/lib/utils'
import { Figure } from './ui'

const STEPS = [
  { place: 2, height: 'h-28', bg: 'bg-silver' },
  { place: 1, height: 'h-40', bg: 'bg-gold' },
  { place: 3, height: 'h-20', bg: 'bg-bronze' },
]

export function Podium({ t, dark, large }: { t: Tournament; dark?: boolean; large?: boolean }) {
  const order = podium(t)
  if (order.length === 0) return null

  return (
    <div>
      <div className="flex items-end justify-center gap-3">
        {STEPS.filter(s => order[s.place - 1]).map(s => {
          const player = getPlayer(t, order[s.place - 1])
          const name = player?.name ?? '?'
          const team = playerTeam(player)
          return (
            <div key={s.place} className={cn('flex flex-col items-center animate-rise', large ? 'w-64' : 'w-36')} style={{ animationDelay: `${(3 - s.place) * 120}ms` }}>
              <Figure
                player={player}
                className={large ? 'h-64' : 'h-28'}
                avatarClassName={large ? 'size-24 text-2xl' : 'size-14 text-base'}
              />
              <p className={cn('font-display mt-2 text-center leading-tight', large ? 'text-4xl' : 'text-lg')}>{name}</p>
              {team && <p className={cn('text-center font-semibold', dark ? 'text-white/60' : 'text-muted', large ? 'text-xl' : 'text-sm')}>{team}</p>}
              <div className={cn('mt-3 flex w-full items-start justify-center rounded-t-2xl pt-3 text-ink', s.bg, large ? (s.place === 1 ? 'h-64' : s.place === 2 ? 'h-44' : 'h-32') : s.height)}>
                <span className={cn('font-display', large ? 'text-7xl' : 'text-4xl')}>{s.place}</span>
              </div>
            </div>
          )
        })}
      </div>
      {order[3] && (
        <p className={cn('mt-4 text-center font-bold', dark ? 'text-white/60' : 'text-muted', large && 'text-2xl')}>
          4e plek: {playerName(t, order[3])}
        </p>
      )}
    </div>
  )
}
