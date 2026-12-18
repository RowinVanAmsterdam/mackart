'use client'

import { useEffect, useRef, useState } from 'react'
import { Search } from 'lucide-react'
import { CHARACTERS, specialGroups, type Character } from '@/lib/characters'
import { cn } from '@/lib/utils'
import { Avatar, Button, Figure } from './ui'

/**
 * Grid of characters to pick from, with search. Our own characters come first.
 * `takenBy` maps character id → names of the players who already have it (still pickable, just dimmed).
 */
export function CharacterGrid({
  value, onChange, takenBy, playerName, isVisible = () => true,
}: {
  value?: string
  onChange: (id: string | undefined) => void
  takenBy?: Map<string, string[]>
  playerName: string
  /** Hide specials that are off in this tournament. The current choice always stays visible. */
  isVisible?: (c: Character) => boolean
}) {
  const [query, setQuery] = useState('')
  const q = query.trim().toLowerCase()
  const match = (c: Character) =>
    (c.name.toLowerCase().includes(q) || !!c.origin?.toLowerCase().includes(q)) && (isVisible(c) || c.id === value)
  // Specials in one grid, sorted per company (ours first), each card labelled with its company.
  const specials = specialGroups([]).flatMap(g => g.specials).filter(match)
  const groups = [
    { title: 'Specials', items: specials },
    { title: 'Mario Kart 8 Deluxe', items: CHARACTERS.filter(c => !c.custom && match(c)) },
  ].filter(g => g.items.length > 0)

  const tile = (selected: boolean, dimmed = false) =>
    cn(
      'flex flex-col items-center gap-1 rounded-2xl p-2 text-center text-xs font-bold leading-tight ring-1 transition',
      selected ? 'bg-yellow-soft ring-2 ring-ink' : 'ring-line hover:ring-ink/40',
      dimmed && !selected && 'opacity-50',
    )

  return (
    <fieldset>
      <div className="mb-2 flex items-center justify-between gap-3">
        <legend className="text-sm font-bold">Character</legend>
        <label className="flex h-8 items-center gap-2 rounded-full bg-sand px-3">
          <Search className="size-3.5 text-muted" />
          <span className="sr-only">Zoek character</span>
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Zoeken" className="w-28 bg-transparent text-sm outline-none" />
        </label>
      </div>

      {!q && (
        <div className="mb-3 grid grid-cols-4 gap-2 sm:grid-cols-6">
          <button type="button" onClick={() => onChange(undefined)} className={tile(!value)} aria-pressed={!value}>
            <Avatar name={playerName || '?'} className="size-12 text-sm" />
            Geen
          </button>
        </div>
      )}

      {groups.map(group => (
        <div key={group.title} className="mb-3">
          <p className="mb-1.5 text-xs font-extrabold tracking-wide text-muted uppercase">
            {group.title}
          </p>
          {group.items.some(c => c.full) && (
            <div className="mb-2 grid grid-cols-3 gap-2 sm:grid-cols-4">
              {group.items.filter(c => c.full).map(c => {
                const taken = takenBy?.get(c.id) ?? []
                const selected = value === c.id
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => onChange(c.id)}
                    className={cn(
                      'group/card relative flex flex-col items-center overflow-hidden rounded-2xl px-2 pt-3 pb-2 ring-1 transition',
                      selected ? 'bg-yellow-soft ring-2 ring-ink' : 'bg-paper ring-line hover:ring-ink/40',
                      taken.length > 0 && !selected && 'opacity-50',
                    )}
                    aria-pressed={selected}
                    title={takenTitle(c, taken)}
                  >
                    <TakenCount n={taken.length} />
                    <span className="absolute inset-x-0 bottom-0 h-1/3 opacity-25" style={{ background: c.color }} aria-hidden />
                    <Figure player={{ id: c.id, name: c.name, character: c.id }} className="relative h-28 transition group-hover/card:scale-105" />
                    <span className="font-display relative mt-1 text-sm leading-tight">{c.name}</span>
                    {c.origin && <span className="relative text-[11px] font-bold text-muted">{c.origin}</span>}
                    {taken.length > 0 && <span className="relative w-full truncate text-xs font-semibold text-muted">{takenLabel(taken)}</span>}
                  </button>
                )
              })}
            </div>
          )}
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
            {group.items.filter(c => !c.full).map(c => {
              const taken = takenBy?.get(c.id) ?? []
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => onChange(c.id)}
                  className={cn(tile(value === c.id, taken.length > 0), 'relative')}
                  aria-pressed={value === c.id}
                  title={takenTitle(c, taken)}
                >
                  <TakenCount n={taken.length} />
                  <Avatar player={{ id: c.id, name: c.name, character: c.id }} className="size-12 text-sm" />
                  <span>{c.name}</span>
                  {taken.length > 0 && <span className="w-full truncate text-[10px] font-semibold text-muted">{takenLabel(taken)}</span>}
                </button>
              )
            })}
          </div>
        </div>
      ))}
      {groups.length === 0 && <p className="py-6 text-center text-sm text-muted">Geen character gevonden.</p>}
    </fieldset>
  )
}

/** The grid in its own dialog: pick, and it closes. */
export function CharacterPickerDialog({
  value, onPick, onClose, takenBy, playerName, isVisible,
}: {
  value?: string
  onPick: (id: string | undefined) => void
  onClose: () => void
  takenBy?: Map<string, string[]>
  playerName: string
  isVisible?: (c: Character) => boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    ref.current?.showModal()
  }, [])

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={e => e.target === ref.current && ref.current?.close()}
      className="m-auto w-[min(44rem,calc(100vw-2rem))] rounded-3xl bg-white p-0 text-ink shadow-2xl"
    >
      <div className="grid max-h-[85vh] grid-rows-[auto_1fr_auto]">
        <h2 className="font-display p-6 pb-3 text-2xl">Kies een character{playerName ? ` voor ${playerName}` : ''}</h2>
        <div className="overflow-y-auto px-6">
          <CharacterGrid
            value={value}
            takenBy={takenBy}
            playerName={playerName}
            isVisible={isVisible}
            onChange={id => {
              onPick(id)
              ref.current?.close()
            }}
          />
        </div>
        <div className="flex justify-end border-t border-line p-4 px-6">
          <Button type="button" variant="secondary" onClick={() => ref.current?.close()}>Sluiten</Button>
        </div>
      </div>
    </dialog>
  )
}

/** Which characters are taken in a tournament, optionally ignoring one player. */
/** Character id → names of the players who picked it, in player order. */
export function takenCharacters(players: { id: string; name: string; character?: string }[], except?: string) {
  const map = new Map<string, string[]>()
  for (const p of players) {
    if (!p.character || p.id === except) continue
    map.set(p.character, [...(map.get(p.character) ?? []), p.name])
  }
  return map
}

/** One name fits under a tile; more become "Anna +2". All names are in the tooltip. */
function takenLabel(names: string[]): string {
  return names.length > 1 ? `${names[0]} +${names.length - 1}` : names[0]
}

function takenTitle(c: Character, names: string[]): string {
  if (names.length === 0) return c.name
  const list = names.length > 1 ? `${names.slice(0, -1).join(', ')} en ${names.at(-1)}` : names[0]
  return `${c.name}: al gekozen door ${list}`
}

/** How many players already have this character, from two on. */
function TakenCount({ n }: { n: number }) {
  if (n < 2) return null
  return (
    <span className="absolute top-1.5 right-1.5 z-10 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1.5 text-[11px] font-extrabold text-white" aria-hidden>
      {n}×
    </span>
  )
}
