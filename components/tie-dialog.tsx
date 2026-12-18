'use client'

import { useEffect, useRef, useState } from 'react'
import { RotateCcw, Shuffle } from 'lucide-react'
import { getPlayer, playerName, poolColor } from '@/lib/labels'
import { useStore } from '@/lib/store'
import { poolStandings, shuffle, type Tie } from '@/lib/tournament'
import type { Tournament } from '@/lib/types'
import { cn } from '@/lib/utils'
import { Avatar, Button, Position } from './ui'

/**
 * Put players on the same pool total in order: as the Switch shows them, after a play-off race,
 * or by drawing lots.
 */
export function TieDialog({ t, tie, onClose }: { t: Tournament; tie: Tie; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const decide = useStore(s => s.decideTie)
  const [order, setOrder] = useState<string[]>(tie.decided ? tie.playerIds : [])
  const pool = t.pools.find(p => p.id === tie.poolId)
  const points = poolStandings(t, tie.poolId).find(r => r.playerId === tie.playerIds[0])?.points ?? 0

  useEffect(() => {
    ref.current?.showModal()
  }, [])

  const pick = (id: string) => {
    const at = order.indexOf(id)
    if (at >= 0) return setOrder(order.slice(0, at))
    const next = [...order, id]
    const rest = tie.playerIds.filter(p => !next.includes(p))
    setOrder(rest.length === 1 ? [...next, rest[0]] : next)
  }

  const save = () => {
    decide(t.id, tie.poolId, order)
    ref.current?.close()
  }

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={e => e.target === ref.current && ref.current?.close()}
      className="m-auto w-[min(30rem,calc(100vw-2rem))] rounded-3xl bg-white p-0 text-ink shadow-2xl"
    >
      <div className="h-2 rounded-t-3xl" style={{ background: poolColor(t, tie.poolId) }} />
      <div className="p-6">
        <p className="text-sm font-bold text-muted">Pool {pool?.name} · plek {tie.rank + 1} {tie.playerIds.length === 2 ? 'en' : 't/m'} {tie.rank + tie.playerIds.length}</p>
        <h2 className="font-display mt-1 text-2xl">Gelijke stand</h2>
        <p className="mt-1 text-muted">
          Deze spelers hebben {tie.playerIds.length === 2 ? 'allebei' : 'allemaal'} {points} punten. Zet de Switch ze in een
          volgorde, tik ze dan zo aan van hoog naar laag. Staan ze daar ook gelijk, rijd dan één beslissende race of loot.
        </p>

        <ul className="mt-5 grid gap-2">
          {tie.playerIds.map(id => {
            const pos = order.indexOf(id)
            return (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => pick(id)}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-2xl p-3 text-left ring-1 transition',
                    pos >= 0 ? 'bg-yellow-soft ring-yellow' : 'bg-white ring-line hover:ring-ink/40',
                  )}
                >
                  {pos >= 0 ? <Position n={tie.rank + pos + 1} className="size-9 text-base" /> : (
                    <span className="inline-flex size-9 items-center justify-center rounded-lg border-2 border-dashed border-line text-muted">?</span>
                  )}
                  <Avatar player={getPlayer(t, id)} className="size-10" />
                  <span className="text-lg font-bold">{playerName(t, id)}</span>
                </button>
              </li>
            )
          })}
        </ul>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => setOrder([])} disabled={order.length === 0}>
            <RotateCcw className="size-4" /> Opnieuw
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setOrder(shuffle(tie.playerIds))} title="Laat het lot beslissen">
            <Shuffle className="size-4" /> Loten
          </Button>
          <div className="ml-auto flex gap-2">
            <Button variant="secondary" onClick={() => ref.current?.close()}>Annuleren</Button>
            <Button onClick={save} disabled={order.length !== tie.playerIds.length}>Opslaan</Button>
          </div>
        </div>
      </div>
    </dialog>
  )
}
