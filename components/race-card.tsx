'use client'

import { Check, Clock } from 'lucide-react'
import { getPlayer, playerName, poolColor, raceLabel } from '@/lib/labels'
import type { Race, Tournament } from '@/lib/types'
import { cn } from '@/lib/utils'
import { sharedPlace } from '@/lib/tournament'
import { Avatar, Position } from './ui'

export type RaceState = 'live' | 'waiting' | 'done'

export function raceState(race: Race): RaceState {
  if (race.result) return 'done'
  return race.switchNo !== null ? 'live' : 'waiting'
}

/** A race as a clickable card. Live races are the big ones: they're on a Switch right now. */
export function RaceCard({ t, race, onOpen, compact }: { t: Tournament; race: Race; onOpen?: () => void; compact?: boolean }) {
  const state = raceState(race)
  const players = race.result ?? race.playerIds
  const accent = race.poolId ? poolColor(t, race.poolId) : '#1c1c1c'

  return (
    <button
      type="button"
      onClick={onOpen}
      disabled={!onOpen}
      className={cn(
        'group relative w-full overflow-hidden rounded-[20px] bg-white text-left ring-1 transition',
        state === 'live' ? 'ring-2 ring-ink shadow-[0_4px_0_#1c1c1c]' : 'ring-line',
        onOpen && 'hover:-translate-y-0.5 hover:ring-ink/50',
        state === 'done' && 'bg-white/70',
      )}
    >
      <span className="absolute inset-y-0 left-0 w-1.5" style={{ background: accent }} aria-hidden />
      <div className={cn('pl-5 pr-4', compact ? 'py-3' : 'py-4')}>
        <div className="flex items-center gap-2">
          {state === 'live' && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-ink px-2.5 py-0.5 text-xs font-extrabold text-yellow">
              <span className="size-1.5 rounded-full bg-yellow animate-pulse-dot" /> Switch {race.switchNo}
            </span>
          )}
          {state === 'waiting' && (
            <span className="inline-flex items-center gap-1 text-xs font-bold text-muted">
              <Clock className="size-3.5" /> Wacht
            </span>
          )}
          {state === 'done' && (
            <span className="inline-flex items-center gap-1 text-xs font-bold text-through">
              <Check className="size-3.5" /> Gereden
            </span>
          )}
          <span className="text-sm font-bold">{raceLabel(t, race)}</span>
          {race.advance !== undefined && <span className="ml-auto text-xs font-bold text-muted">top {race.advance} door</span>}
        </div>

        {!compact && (
          <ul className="mt-3 grid gap-1.5">
            {players.map((id, i) => (
              <li key={id} className="flex items-center gap-2.5">
                {race.result ? <Position n={sharedPlace(race, id)} className="size-6 text-xs" /> : <Avatar player={getPlayer(t, id)} className="size-6 text-[10px]" />}
                <span className={cn('font-semibold', race.result && race.advance !== undefined && i >= race.advance && 'text-muted')}>
                  {playerName(t, id)}
                </span>
                {race.scores && <span className="font-display ml-auto tabular-nums">{race.scores[id]}</span>}
              </li>
            ))}
          </ul>
        )}
        {compact && (
          <p className="mt-1 truncate text-sm text-muted">
            {players.map(id => (race.scores ? `${playerName(t, id)} ${race.scores[id]}` : playerName(t, id))).join(' · ')}
          </p>
        )}
        {state === 'live' && onOpen && (
          <p className="mt-3 text-sm font-bold underline decoration-yellow decoration-2 underline-offset-4">Scores invullen</p>
        )}
      </div>
    </button>
  )
}
