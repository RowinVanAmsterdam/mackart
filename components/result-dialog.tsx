'use client'

import { useEffect, useRef, useState } from 'react'
import { Scale, Shuffle, TriangleAlert } from 'lucide-react'
import { useStore } from '@/lib/store'
import { STAGE_LABEL, getPlayer, playerName, poolColor, raceLabel } from '@/lib/labels'
import {
  correctionImpact, hasAllScores, isValidScore, rankByScore, scoreTies, shuffle, type Impact, type ScoreTie, type Scores,
} from '@/lib/tournament'
import { MAX_CUP_SCORE, type Race, type Tournament } from '@/lib/types'
import { cn } from '@/lib/utils'
import { Avatar, Button, Position } from './ui'

/** Players whose order on an equal score was already chosen for this cup. */
function initialPicks(race: Race): string[] {
  if (!race.scores || !race.result) return []
  return scoreTies(race, race.scores, race.result).filter(tie => tie.matters).flatMap(tie => tie.playerIds)
}

/**
 * Enter a cup: every player's score as the game shows it at the end of the cup. The order follows
 * from the scores. When an equal score decides something (who goes through, a place in the final),
 * the organiser says who finished higher.
 */
export function ResultDialog({ t, race, onClose }: { t: Tournament; race: Race; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const inputs = useRef<(HTMLInputElement | null)[]>([])
  const submit = useStore(s => s.submitResult)
  const clear = useStore(s => s.clearResult)
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(race.playerIds.map(id => [id, race.scores?.[id] !== undefined ? String(race.scores[id]) : ''])),
  )
  /** Order chosen for players on the same score, across all ties of this cup. */
  const [picks, setPicks] = useState<string[]>(() => initialPicks(race))
  /** Set when a correction in an earlier stage changes who goes through: ask first. */
  const [impact, setImpact] = useState<Impact | null>(null)
  const inCurrentStage = t.status === 'running' && race.stage === t.stage

  useEffect(() => {
    ref.current?.showModal()
    if (!race.result) inputs.current[0]?.focus()
  }, [race.result])

  const parsed: Partial<Scores> = Object.fromEntries(
    race.playerIds.map(id => [id, values[id].trim() === '' ? undefined : Number(values[id])]),
  )
  const complete = hasAllScores(race, parsed)
  const ties = complete ? scoreTies(race, parsed, picks).filter(tie => tie.matters) : []
  const isDecided = (tie: ScoreTie) => tie.playerIds.every(id => picks.includes(id))
  const ready = complete && ties.every(isDecided)
  const order = complete ? rankByScore(race.playerIds, parsed, picks) : []

  const setValue = (id: string, value: string) => {
    setImpact(null)
    setValues(v => ({ ...v, [id]: value.replace(/[^0-9]/g, '').slice(0, 2) }))
  }

  /** Tap players on the same score from high to low; the last one follows. Tap again to undo. */
  const pick = (tie: ScoreTie, id: string) => {
    setImpact(null)
    const mine = picks.filter(p => tie.playerIds.includes(p))
    const others = picks.filter(p => !tie.playerIds.includes(p))
    const at = mine.indexOf(id)
    let next = at >= 0 ? mine.slice(0, at) : [...mine, id]
    const rest = tie.playerIds.filter(p => !next.includes(p))
    if (at < 0 && rest.length === 1) next = [...next, rest[0]]
    setPicks([...others, ...next])
  }
  const draw = (tie: ScoreTie) => {
    setImpact(null)
    setPicks([...picks.filter(p => !tie.playerIds.includes(p)), ...shuffle(tie.playerIds)])
  }

  const commit = () => {
    if (!complete) return
    submit(t.id, race.id, parsed, picks)
    onClose()
  }
  const save = () => {
    if (!ready) return
    const found = inCurrentStage ? null : correctionImpact(t, race.id, parsed, picks)
    if (found) setImpact(found)
    else commit()
  }
  const names = (ids: string[]) => ids.map(id => playerName(t, id)).join(', ')

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={e => e.target === ref.current && ref.current?.close()}
      className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-3xl bg-white p-0 text-ink shadow-2xl"
    >
      <div className="h-2 rounded-t-3xl" style={{ background: race.poolId ? poolColor(t, race.poolId) : '#fbd200' }} />
      <form
        className="p-6"
        onSubmit={e => {
          e.preventDefault()
          save()
        }}
      >
        <p className="text-sm font-bold text-muted">
          {race.switchNo ? `Switch ${race.switchNo}` : 'Nog niet op een Switch'}
        </p>
        <h2 className="font-display mt-1 text-2xl">{raceLabel(t, race)}</h2>
        <p className="mt-1 text-muted">Vul de eindscore van de cup in, zoals de Switch die laat zien.</p>

        <ul className="mt-5 grid gap-2">
          {race.playerIds.map((id, i) => {
            const raw = values[id]
            const invalid = raw !== '' && !isValidScore(parsed[id])
            const pos = order.indexOf(id)
            // Equal scores share a place until their order is decided (see the tie blocks below).
            const tie = ties.find(x => x.playerIds.includes(id))
            const place = tie && isDecided(tie) ? pos + 1 : 1 + order.filter(o => parsed[o]! > parsed[id]!).length
            const goesThrough = race.advance !== undefined && pos >= 0 && pos < race.advance && !(tie && !isDecided(tie))
            return (
              <li key={id} className={cn('flex items-center gap-3 rounded-2xl p-2 pl-3 ring-1', pos >= 0 ? 'bg-yellow-soft ring-yellow' : 'ring-line')}>
                {pos >= 0 ? <Position n={place} className="size-9 text-base" /> : (
                  <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg border-2 border-dashed border-line text-muted">?</span>
                )}
                <Avatar player={getPlayer(t, id)} className="size-10" />
                <label htmlFor={`score-${id}`} className="min-w-0 flex-1 truncate text-lg font-bold">{playerName(t, id)}</label>
                {pos >= 0 && race.advance !== undefined && !(tie && !isDecided(tie)) && (
                  <span className={cn('text-sm font-bold', goesThrough ? 'text-through' : 'text-out')}>{goesThrough ? 'door' : 'uit'}</span>
                )}
                <input
                  id={`score-${id}`}
                  ref={el => { inputs.current[i] = el }}
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="0"
                  value={raw}
                  onChange={e => setValue(id, e.target.value)}
                  onFocus={e => e.target.select()}
                  onKeyDown={e => {
                    if (e.key === 'Enter' && i < race.playerIds.length - 1) {
                      e.preventDefault()
                      inputs.current[i + 1]?.focus()
                    }
                  }}
                  aria-invalid={invalid}
                  aria-label={`Score van ${playerName(t, id)}`}
                  className={cn(
                    'font-display h-12 w-20 rounded-xl bg-white text-center text-2xl tabular-nums outline-none ring-1 focus:ring-2 focus:ring-ink',
                    invalid ? 'ring-2 ring-out text-out' : 'ring-line',
                  )}
                />
              </li>
            )
          })}
        </ul>
        {race.playerIds.some(id => values[id] !== '' && !isValidScore(parsed[id])) && (
          <p className="mt-2 text-sm font-bold text-out">Een cupscore is hooguit {MAX_CUP_SCORE}.</p>
        )}

        {ties.map(tie => {
          const mine = picks.filter(p => tie.playerIds.includes(p))
          return (
            <div key={tie.playerIds.join()} className="mt-4 rounded-2xl bg-chance-soft p-4">
              <p className="flex items-center gap-2 font-bold">
                <Scale className="size-4 shrink-0" /> Gelijke score ({parsed[tie.playerIds[0]]}): wie eindigde hoger?
              </p>
              <p className="mt-1 text-sm text-muted">
                Tik ze aan van hoog naar laag, zoals de Switch ze toont. Staan ze daar gelijk, rijd dan één beslissende race of loot.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {tie.playerIds.map(id => {
                  const at = mine.indexOf(id)
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => pick(tie, id)}
                      className={cn(
                        'flex items-center gap-2 rounded-full py-1 pl-1 pr-3 text-sm font-bold ring-1 transition',
                        at >= 0 ? 'bg-white ring-2 ring-ink' : 'bg-white/60 ring-line hover:ring-ink/40',
                      )}
                    >
                      {at >= 0 ? <Position n={tie.rank + at + 1} className="size-6 text-xs" /> : <Avatar player={getPlayer(t, id)} className="size-6 text-[10px]" />}
                      {playerName(t, id)}
                    </button>
                  )
                })}
                <Button type="button" variant="ghost" size="sm" onClick={() => draw(tie)} title="Laat het lot beslissen">
                  <Shuffle className="size-4" /> Loten
                </Button>
              </div>
            </div>
          )
        })}

        {impact && (
          <div className="mt-6 rounded-2xl bg-chance-soft p-4" role="alert">
            <p className="flex items-center gap-2 font-bold">
              <TriangleAlert className="size-4 shrink-0" /> Dit verandert wie er doorgaat
            </p>
            <ul className="mt-2 grid gap-1 text-sm">
              {impact.joined.length > 0 && (
                <li><span className="font-bold">Nu wel door naar de {STAGE_LABEL[impact.fromStage].toLowerCase()}:</span> {names(impact.joined)}</li>
              )}
              {impact.left.length > 0 && (
                <li><span className="font-bold">Niet meer door:</span> {names(impact.left)}</li>
              )}
              {impact.joined.length === 0 && impact.left.length === 0 && (
                <li>De indeling van de {STAGE_LABEL[impact.fromStage].toLowerCase()} verandert.</li>
              )}
              <li>
                De {STAGE_LABEL[impact.fromStage].toLowerCase()} en alles daarna wordt opnieuw ingedeeld
                {impact.lostRaces > 0
                  ? `; ${impact.lostRaces === 1 ? '1 gereden cup vervalt' : `${impact.lostRaces} gereden cups vervallen`}.`
                  : '.'}
              </li>
            </ul>
            <div className="mt-4 flex justify-end gap-2">
              <Button type="button" variant="secondary" size="sm" onClick={() => setImpact(null)}>Terug</Button>
              <Button type="button" variant="dark" size="sm" onClick={commit}>Toch aanpassen</Button>
            </div>
          </div>
        )}

        <div className={cn('mt-6 flex flex-wrap items-center gap-2', impact && 'hidden')}>
          {race.result && inCurrentStage && (
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={() => {
                clear(t.id, race.id)
                onClose()
              }}
            >
              Uitslag wissen
            </Button>
          )}
          <div className="ml-auto flex gap-2">
            <Button type="button" variant="secondary" onClick={() => ref.current?.close()}>Annuleren</Button>
            <Button type="submit" disabled={!ready}>Opslaan</Button>
          </div>
        </div>
      </form>
    </dialog>
  )
}
