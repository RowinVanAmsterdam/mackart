'use client'

import { getPlayer, playerName, poolColor } from '@/lib/labels'
import { Scale } from 'lucide-react'
import { planOf, poolStandings, poolTies, poolZone, type PoolZone, type Tie } from '@/lib/tournament'
import type { Pool, Tournament } from '@/lib/types'
import { cn } from '@/lib/utils'
import { Avatar } from './ui'

export const ZONE: Record<PoolZone, { label: string; cls: string; dark: string }> = {
  through: { label: 'Door', cls: 'bg-through-soft text-through', dark: 'bg-through text-white' },
  'last-chance': { label: 'Last chance', cls: 'bg-chance-soft text-chance', dark: 'bg-yellow text-ink' },
  out: { label: 'Uit', cls: 'bg-out-soft text-out', dark: 'bg-white/10 text-white/50' },
}

export function PoolTable({
  t, pool, dark, onPlayer, onDecide,
}: {
  t: Tournament
  pool: Pool
  dark?: boolean
  onPlayer?: (playerId: string) => void
  /** Admin only: open the dialog to decide a tie. */
  onDecide?: (tie: Tie) => void
}) {
  const plan = planOf(t)
  const rows = poolStandings(t, pool.id)
  const races = t.races.filter(r => r.poolId === pool.id)
  const played = races.filter(r => r.result).length
  const finished = played === races.length && races.length > 0
  const color = poolColor(t, pool.id)
  const ties = poolTies(t, pool.id)
  const tieOf = (id: string) => ties.find(tie => tie.playerIds.includes(id))
  // Ask for a decision once the pool is done: before that, the next cup may settle it anyway.
  const toDecide = finished ? ties.filter(tie => tie.matters) : []
  const open = toDecide.filter(tie => !tie.decided)

  return (
    <div className={cn('overflow-hidden rounded-[20px]', dark ? 'bg-white/[0.06]' : 'bg-white ring-1 ring-line')}>
      <div className={cn('flex items-center gap-3 px-4 pb-2', dark ? 'pt-3' : 'pt-4')}>
        <span className="font-display flex size-9 items-center justify-center rounded-xl text-lg text-white" style={{ background: color }}>
          {pool.name}
        </span>
        <span className="font-display text-lg">Pool {pool.name}</span>
        <span className={cn('ml-auto text-sm font-bold', dark ? 'text-white/50' : 'text-muted')}>
          {played}/{races.length} {races.length === 1 ? 'cup' : 'cups'}
        </span>
      </div>
      {toDecide.length > 0 && (
        <div
          className={cn(
            'mx-3 mb-2 flex items-center gap-2 rounded-xl px-3 py-2 text-sm',
            open.length ? (dark ? 'bg-yellow text-ink' : 'bg-chance-soft') : dark ? 'bg-white/10' : 'bg-paper',
          )}
        >
          <Scale className="size-4 shrink-0" />
          <span className="min-w-0 flex-1 font-bold">
            {open.length ? 'Gelijke stand: wie eindigt hoger?' : 'Gelijke stand beslist'}
          </span>
          {onDecide && t.stage === 'pools' && (
            <button
              type="button"
              onClick={() => onDecide((open[0] ?? toDecide[0]))}
              className={cn('rounded-full px-3 py-1 text-xs font-extrabold', open.length ? 'bg-ink text-yellow' : 'ring-1 ring-line hover:bg-white')}
            >
              {open.length ? 'Beslissen' : 'Wijzigen'}
            </button>
          )}
        </div>
      )}
      <table className="w-full text-left">
        <thead className="sr-only">
          <tr><th>Plek</th><th>Speler</th><th>Status</th><th>Punten</th></tr>
        </thead>
        <tbody>
          {rows.map((row, i) => {
            const zone = ZONE[poolZone(plan, i)]
            return (
              <tr key={row.playerId} className={cn('border-t', dark ? 'border-white/10' : 'border-line')}>
                <td className={cn('w-10 pl-4 font-display', dark ? 'py-1.5' : 'py-2', dark ? 'text-white/60' : 'text-muted')}>{i + 1}</td>
                <td className={cn('font-bold', dark ? 'py-1.5' : 'py-2')}>
                  {onPlayer ? (
                    <button type="button" onClick={() => onPlayer(row.playerId)} className="flex items-center gap-2 text-left hover:underline">
                      <Avatar player={getPlayer(t, row.playerId)} className="size-7 text-[10px]" />
                      {playerName(t, row.playerId)}
                    </button>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Avatar player={getPlayer(t, row.playerId)} className={dark ? 'size-8 text-[10px]' : 'size-7 text-[10px]'} />
                      {playerName(t, row.playerId)}
                    </span>
                  )}
                </td>
                <td className="py-2 text-right">
                  {played > 0 && (
                    <span className={cn('rounded-full px-2 py-0.5 text-xs font-extrabold whitespace-nowrap', dark ? zone.dark : zone.cls)}>
                      {zone.label}
                    </span>
                  )}
                </td>
                <td className="w-16 py-2 pr-4 text-right font-display text-lg tabular-nums">
                  {tieOf(row.playerId) && (
                    <span
                      className={cn('mr-1.5 align-middle font-sans text-[10px] font-extrabold uppercase', dark ? 'text-white/50' : 'text-muted')}
                      title={tieOf(row.playerId)!.decided ? 'Gelijk, beslist door de organisatie' : 'Gelijk op punten'}
                    >
                      {tieOf(row.playerId)!.decided ? 'beslist' : 'gelijk'}
                    </span>
                  )}
                  {row.points}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
