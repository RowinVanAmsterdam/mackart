'use client'

import { STAGE_LABEL, playerName } from '@/lib/labels'
import { planOf, poolWinners, sharedPlace, stageRaces } from '@/lib/tournament'
import type { Race, Stage, Tournament } from '@/lib/types'
import { cn } from '@/lib/utils'
import { Position } from './ui'

/** Expected number of races per knockout stage, for placeholders before a stage starts. */
function expectedRaces(t: Tournament, stage: Stage): number {
  const plan = planOf(t)
  if (stage === 'last-chance') return plan.lastChanceHeats.length
  if (stage === 'semi-final') return 2
  return 1
}

function KnockoutRace({ t, race, dark }: { t: Tournament; race: Race; dark?: boolean }) {
  const ids = race.result ?? race.playerIds
  const title = race.stage === 'final' || race.stage === 'last-chance-final' ? STAGE_LABEL[race.stage] : `${race.stage === 'last-chance' ? 'Heat' : 'Halve finale'} ${race.number}`
  return (
    <div className={cn('rounded-2xl p-3', dark ? 'bg-white/[0.06]' : 'bg-white ring-1 ring-line', race.switchNo && !race.result && (dark ? 'ring-2 ring-yellow' : 'ring-2 ring-ink'))}>
      <div className={cn('mb-2 flex items-center justify-between font-extrabold', dark ? 'text-sm' : 'text-xs')}>
        <span>{title}</span>
        {race.switchNo && !race.result && <span className={dark ? 'text-yellow' : ''}>Switch {race.switchNo}</span>}
        {race.advance !== undefined && race.result && <span className="opacity-50">top {race.advance} door</span>}
      </div>
      <ul className="grid gap-1">
        {ids.map((id, i) => {
          const out = race.result && race.advance !== undefined && i >= race.advance
          return (
            <li key={id} className={cn('flex items-center gap-2 font-bold', dark ? 'text-lg' : 'text-sm', out && 'opacity-40')}>
              {race.result ? <Position n={sharedPlace(race, id)} className={cn('rounded-md', dark ? 'size-6 text-xs' : 'size-5 text-[11px]')} /> : <span className={dark ? 'size-6' : 'size-5'} />}
              <span className="truncate">{playerName(t, id)}</span>
              {race.scores && <span className="font-display ml-auto tabular-nums opacity-70">{race.scores[id]}</span>}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

/** Knockout overview: one column per stage after the pools, with placeholders for what's to come. */
export function Bracket({ t, dark }: { t: Tournament; dark?: boolean }) {
  const plan = planOf(t)
  const stages = plan.stages.filter(s => s !== 'pools')
  const direct = plan.stages[0] === 'pools' && t.stage !== 'pools' ? poolWinners(t) : []

  return (
    <div className="flex gap-3 overflow-x-auto pb-2">
      {direct.length > 0 && (
        <div className={cn('shrink-0', dark ? 'w-52' : 'w-44')}>
          <p className={cn('mb-2 text-xs font-extrabold tracking-wide uppercase', dark ? 'text-white/50' : 'text-muted')}>Poolwinnaars</p>
          <div className={cn('rounded-2xl p-3', dark ? 'bg-white/[0.06]' : 'bg-through-soft')}>
            <ul className="grid gap-1">
              {direct.map(id => <li key={id} className={cn('truncate font-bold', dark ? 'text-lg' : 'text-sm')}>{playerName(t, id)}</li>)}
            </ul>
          </div>
        </div>
      )}
      {stages.map(stage => {
        const races = stageRaces(t, stage)
        return (
          <div key={stage} className={cn('shrink-0', dark ? 'w-60' : 'w-48')}>
            <p className={cn('mb-2 text-xs font-extrabold tracking-wide uppercase', dark ? 'text-white/50' : 'text-muted', t.stage === stage && (dark ? 'text-yellow' : 'text-ink'))}>
              {STAGE_LABEL[stage]}
            </p>
            <div className="grid gap-2">
              {races.length > 0
                ? races.map(r => <KnockoutRace key={r.id} t={t} race={r} dark={dark} />)
                : Array.from({ length: expectedRaces(t, stage) }, (_, i) => (
                    <div key={i} className={cn('flex h-24 items-center justify-center rounded-2xl border-2 border-dashed text-sm font-bold', dark ? 'border-white/15 text-white/30' : 'border-line text-muted')}>
                      Nog te bepalen
                    </div>
                  ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}
