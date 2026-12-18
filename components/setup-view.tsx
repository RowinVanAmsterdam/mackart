'use client'

import { useState } from 'react'
import { ArrowLeftRight, Flag, GripVertical, Shuffle, UserRound, X } from 'lucide-react'
import { characterById, isSpecialVisible } from '@/lib/characters'
import { describePlan, poolColor } from '@/lib/labels'
import { parsePlayers } from '@/lib/players'
import { useStore } from '@/lib/store'
import { previewPlan, startBlocker } from '@/lib/tournament'
import { MAX_PLAYERS, type Tournament } from '@/lib/types'
import { cn } from '@/lib/utils'
import { CharacterPickerDialog, takenCharacters } from './character-picker'
import { PlayerDialog } from './player-dialog'
import { SpecialsSettings } from './specials-settings'
import { Avatar, Button, Card, SectionTitle, Stepper } from './ui'

const FIELD = 'h-10 min-w-0 rounded-2xl bg-sand px-4 text-base outline-none focus:ring-2 focus:ring-ink disabled:opacity-50'

function Players({ t }: { t: Tournament }) {
  const addPlayers = useStore(s => s.addPlayers)
  const removePlayer = useStore(s => s.removePlayer)
  const [name, setName] = useState('')
  // Company and department stay filled in after adding: usually a group comes from the same place.
  const [company, setCompany] = useState('')
  const [department, setDepartment] = useState('')
  const [character, setCharacter] = useState<string | undefined>()
  const [picking, setPicking] = useState(false)
  const [editing, setEditing] = useState<string | null>(null)
  const full = t.players.length >= MAX_PLAYERS
  const editPlayer = t.players.find(p => p.id === editing)

  const add = (text: string) => addPlayers(t.id, parsePlayers(text, { company, department }))

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    // One typed name gets the chosen character; a pasted list doesn't.
    const parsed = parsePlayers(name, { company, department })
    addPlayers(t.id, parsed.length === 1 ? [{ ...parsed[0], character }] : parsed)
    setName('')
    setCharacter(undefined)
  }

  return (
    <Card className="p-5">
      <SectionTitle aside={<span className="text-sm font-bold text-muted">{t.players.length} / {MAX_PLAYERS}</span>}>Spelers</SectionTitle>
      <form onSubmit={submit} className="grid gap-2">
        <p className="text-sm text-muted">
          Kies eventueel een character met het rondje, typ een naam en druk op Enter. Bedrijf en afdeling blijven staan voor de volgende. Een lijst plakken kan ook:
          één speler per regel, eventueel met bedrijf en afdeling in kolommen (uit Excel) of als <code className="rounded bg-sand px-1">Naam; Bedrijf; Afdeling</code>.
        </p>
        <div className="grid gap-2 sm:grid-cols-[auto_2fr_1.3fr_1.3fr_auto]">
          <button
            type="button"
            onClick={() => setPicking(true)}
            disabled={full}
            className="group/pick relative flex size-10 items-center justify-center rounded-full bg-sand ring-1 ring-line transition hover:ring-ink disabled:opacity-50"
            aria-label={character ? `Character: ${characterById(character)?.name}. Wijzigen` : 'Character kiezen'}
            title={character ? characterById(character)?.name : 'Character kiezen'}
          >
            {character ? (
              <Avatar player={{ id: 'new', name: name || '?', character }} className="size-10" />
            ) : (
              <UserRound className="size-5 text-muted group-hover/pick:text-ink" />
            )}
          </button>
          <label className="sr-only" htmlFor="player-name">Naam</label>
          <input
            id="player-name"
            value={name}
            disabled={full}
            onChange={e => setName(e.target.value)}
            onPaste={e => {
              const pasted = e.clipboardData.getData('text')
              if (/[\n\t;]/.test(pasted.trim())) {
                e.preventDefault()
                add(pasted)
              }
            }}
            placeholder={full ? 'Maximum bereikt' : 'Naam speler'}
            className={FIELD}
          />
          <label className="sr-only" htmlFor="player-company">Bedrijf</label>
          <input id="player-company" list="setup-companies" value={company} onChange={e => setCompany(e.target.value)} placeholder="Bedrijf (optioneel)" className={FIELD} />
          <label className="sr-only" htmlFor="player-department">Afdeling</label>
          <input id="player-department" list="setup-departments" value={department} onChange={e => setDepartment(e.target.value)} placeholder="Afdeling (optioneel)" className={FIELD} />
          <Button type="submit" disabled={!name.trim() || full}>Toevoegen</Button>
          <datalist id="setup-companies">{[...new Set(t.players.map(p => p.company).filter(Boolean))].map(c => <option key={c} value={c} />)}</datalist>
          <datalist id="setup-departments">{[...new Set(t.players.map(p => p.department).filter(Boolean))].map(d => <option key={d} value={d} />)}</datalist>
        </div>
      </form>

      {t.players.length === 0 ? (
        <p className="mt-6 rounded-2xl border-2 border-dashed border-line p-6 text-center text-muted">Nog niemand ingeschreven.</p>
      ) : (
        <>
          <p className="mt-5 mb-2 text-sm text-muted">Klik op een speler om een character te kiezen of gegevens aan te passen.</p>
          <ul className="grid gap-1 sm:grid-cols-2">
            {t.players.map(p => (
              <li key={p.id} className="group flex items-center rounded-xl hover:bg-sand">
                <button type="button" onClick={() => setEditing(p.id)} className="flex min-w-0 flex-1 items-center gap-2.5 py-1.5 pl-1.5 text-left">
                  <Avatar player={p} className="size-9" />
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">{p.name}</span>
                    <span className="block truncate text-xs text-muted">
                      {[p.company, p.department].filter(Boolean).join(' · ') || (p.character ? '' : 'Nog geen character')}
                      {p.character && (p.company || p.department) ? ' · ' : ''}
                      {characterById(p.character)?.name}
                    </span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => removePlayer(t.id, p.id)}
                  className="mr-1 rounded-full p-1.5 text-muted opacity-0 group-hover:opacity-100 hover:bg-white hover:text-ink focus:opacity-100"
                  aria-label={`${p.name} verwijderen`}
                >
                  <X className="size-4" />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
      {picking && (
        <CharacterPickerDialog
          value={character}
          playerName={name.trim()}
          takenBy={takenCharacters(t.players)}
          isVisible={c => isSpecialVisible(c, t)}
          onPick={setCharacter}
          onClose={() => setPicking(false)}
        />
      )}
      {editPlayer && <PlayerDialog key={editPlayer.id} t={t} player={editPlayer} onClose={() => setEditing(null)} />}
    </Card>
  )
}

function Settings({ t }: { t: Tournament }) {
  const updateSettings = useStore(s => s.updateSettings)
  const n = t.players.length
  const plan = previewPlan(t)

  return (
    <Card className="p-5">
      <SectionTitle>Opzet</SectionTitle>
      <div className="grid gap-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="font-bold">Switches</p>
            <p className="text-sm text-muted">Zoveel cups lopen er tegelijk.</p>
          </div>
          <Stepper label="Switches" value={t.settings.switches} min={1} max={8} onChange={v => updateSettings(t.id, { switches: v })} />
        </div>
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="font-bold">Cups per pool</p>
            <p className="text-sm text-muted">Elke cup rijdt de hele pool mee; de scores tellen op.</p>
          </div>
          <Stepper label="Cups per pool" value={t.settings.cupsPerPool} min={1} max={4} onChange={v => updateSettings(t.id, { cupsPerPool: v })} />
        </div>
      </div>

      <div className="mt-5 rounded-2xl bg-paper p-4">
        <p className="flex items-center gap-2 font-bold"><Flag className="size-4" /> Zo gaat het met {n} spelers</p>
        {n < 2 ? (
          <p className="mt-2 text-sm text-muted">Voeg minstens 2 spelers toe.</p>
        ) : (
          <ol className="mt-2 grid list-decimal gap-1 pl-5 text-sm">
            {describePlan(plan, t.settings.cupsPerPool, n).map(line => <li key={line}>{line}</li>)}
          </ol>
        )}
        <p className="mt-3 text-xs text-muted">Alles wordt gespeeld als cup van 4 races, met maximaal 4 spelers: één Switch, split screen. Je vult de eindscore van de cup in.</p>
      </div>
    </Card>
  )
}

function Pools({ t }: { t: Tournament }) {
  const drawPools = useStore(s => s.drawPools)
  const movePlayer = useStore(s => s.movePlayer)
  const swapPlayers = useStore(s => s.swapPlayers)
  // Drag and drop: onto a pool moves the player there, onto a player in another pool swaps them.
  const [dragging, setDragging] = useState<string | null>(null)
  const [overPool, setOverPool] = useState<string | null>(null)
  const [overPlayer, setOverPlayer] = useState<string | null>(null)
  const poolOf = (playerId: string | null) => t.pools.find(p => playerId && p.playerIds.includes(playerId))?.id
  const endDrag = () => {
    setDragging(null)
    setOverPool(null)
    setOverPlayer(null)
  }
  const n = t.players.length
  const needsPools = n > 4
  const tooBig = t.pools.some(p => p.playerIds.length > 4)
  const empty = t.pools.some(p => p.playerIds.length < 2)

  if (!needsPools) return null

  return (
    <Card className="p-5">
      <SectionTitle
        aside={
          <Button variant={t.pools.length ? 'secondary' : 'primary'} size="sm" onClick={() => drawPools(t.id)} disabled={n < 5}>
            <Shuffle className="size-4" /> {t.pools.length ? 'Opnieuw loten' : 'Pools loten'}
          </Button>
        }
      >
        Pools
      </SectionTitle>
      {t.pools.length === 0 ? (
        <p className="rounded-2xl border-2 border-dashed border-line p-6 text-center text-muted">
          Loot de pools zodra alle spelers erin staan. Daarna kun je spelers nog verplaatsen.
        </p>
      ) : (
        <>
          <p className="-mt-1 mb-3 text-sm text-muted">
            Sleep een speler naar een andere pool, of op een speler in een andere pool om ze te wisselen.
          </p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {t.pools.map(pool => (
              <div
                key={pool.id}
                onDragOver={e => {
                  if (!dragging) return
                  e.preventDefault()
                  e.dataTransfer.dropEffect = 'move'
                  setOverPool(pool.id)
                }}
                onDragLeave={e => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOverPool(p => (p === pool.id ? null : p))
                }}
                onDrop={e => {
                  e.preventDefault()
                  if (dragging && poolOf(dragging) !== pool.id) movePlayer(t.id, dragging, pool.id)
                  endDrag()
                }}
                className={cn(
                  'rounded-2xl bg-paper p-3 transition',
                  dragging && overPool === pool.id && !overPlayer && poolOf(dragging) !== pool.id && 'bg-yellow-soft ring-2 ring-ink',
                )}
              >
                <div className="mb-2 flex items-center gap-2">
                  <span className="font-display flex size-7 items-center justify-center rounded-lg text-white" style={{ background: poolColor(t, pool.id) }}>{pool.name}</span>
                  <span className={cn('text-sm font-bold', pool.playerIds.length > 4 ? 'text-[#c62828]' : 'text-muted')}>{pool.playerIds.length} spelers</span>
                </div>
                <ul className="grid gap-1">
                  {pool.playerIds.map(id => {
                    const player = t.players.find(p => p.id === id)
                    const name = player?.name ?? '?'
                    return (
                      <li
                        key={id}
                        draggable
                        onDragStart={e => {
                          e.dataTransfer.setData('text/plain', id)
                          e.dataTransfer.effectAllowed = 'move'
                          setDragging(id)
                        }}
                        onDragEnd={endDrag}
                        onDragOver={e => {
                          if (!dragging || dragging === id || poolOf(dragging) === pool.id) return setOverPlayer(null)
                          e.preventDefault()
                          e.stopPropagation()
                          e.dataTransfer.dropEffect = 'move'
                          setOverPool(pool.id)
                          setOverPlayer(id)
                        }}
                        onDragLeave={() => setOverPlayer(p => (p === id ? null : p))}
                        onDrop={e => {
                          if (!dragging || dragging === id || poolOf(dragging) === pool.id) return
                          e.preventDefault()
                          e.stopPropagation()
                          swapPlayers(t.id, dragging, id)
                          endDrag()
                        }}
                        className={cn(
                          'group/row flex cursor-grab items-center gap-2 rounded-xl bg-white px-2 py-1.5 ring-1 ring-transparent transition active:cursor-grabbing',
                          dragging === id && 'opacity-40',
                          overPlayer === id && 'ring-2 ring-ink',
                        )}
                      >
                        <GripVertical className="size-3.5 shrink-0 text-line group-hover/row:text-muted" aria-hidden />
                        <Avatar player={player} className="size-6 text-[10px]" />
                        <span className="flex-1 truncate text-sm font-semibold">{name}</span>
                        {overPlayer === id && dragging && (
                          <span className="flex items-center gap-1 text-xs font-extrabold text-ink">
                            <ArrowLeftRight className="size-3.5" /> wisselen
                          </span>
                        )}
                        <label className="sr-only" htmlFor={`move-${id}`}>Pool van {name}</label>
                        <select
                          id={`move-${id}`}
                          value={pool.id}
                          onChange={e => movePlayer(t.id, id, e.target.value)}
                          className="rounded-lg bg-sand px-1.5 py-0.5 text-xs font-bold"
                        >
                          {t.pools.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                      </li>
                    )
                  })}
                </ul>
              </div>
            ))}
          </div>
          {(tooBig || empty) && (
            <p className="mt-3 text-sm font-bold text-[#c62828]">
              {tooBig ? 'Een pool heeft meer dan 4 spelers; dat past niet op één Switch.' : 'Elke pool heeft minstens 2 spelers nodig.'}
            </p>
          )}
        </>
      )}
    </Card>
  )
}

/** Always in view at the bottom of the screen: what's ready, and the start button. */
function StartBar({ t }: { t: Tournament }) {
  const start = useStore(s => s.start)
  const blocker = startBlocker(t)
  const n = t.players.length
  const plan = previewPlan(t)
  const summary = [
    `${n} ${n === 1 ? 'speler' : 'spelers'}`,
    t.pools.length > 0 && `${t.pools.length} pools`,
    `${t.settings.switches} ${t.settings.switches === 1 ? 'Switch' : 'Switches'}`,
    plan.stages[0] === 'pools' && `${t.settings.cupsPerPool} ${t.settings.cupsPerPool === 1 ? 'cup' : 'cups'} per pool`,
  ].filter(Boolean).join(' · ')

  return (
    <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-paper/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-6 py-3">
        <div className="min-w-0 flex-1">
          <p className="truncate font-bold">{summary}</p>
          <p className={cn('truncate text-sm', blocker ? 'text-chance' : 'text-through')}>{blocker ?? 'Klaar om te starten.'}</p>
        </div>
        <Button size="lg" onClick={() => start(t.id)} disabled={!!blocker}>
          <Flag className="size-5" /> Start het toernooi
        </Button>
      </div>
    </div>
  )
}

export function SetupView({ t }: { t: Tournament }) {
  return (
    <div className="grid gap-5 pb-20 lg:grid-cols-[1fr_380px]">
      <div className="grid content-start gap-5">
        <Players t={t} />
        <Pools t={t} />
      </div>
      <div className="grid content-start gap-5 lg:sticky lg:top-32">
        <Settings t={t} />
        <SpecialsSettings t={t} />
      </div>
      <StartBar t={t} />
    </div>
  )
}
