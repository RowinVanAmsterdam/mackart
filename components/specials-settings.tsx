'use client'

import { useEffect, useRef, useState } from 'react'
import { ChevronDown, RotateCcw, Search } from 'lucide-react'
import { HOME_COMPANY, SPECIALS, isSpecialVisible, specialDefault, specialGroups, type Character, type SpecialGroup } from '@/lib/characters'
import { useStore } from '@/lib/store'
import type { Tournament } from '@/lib/types'
import { cn } from '@/lib/utils'
import { Avatar, Button, Card, SectionTitle, Toggle } from './ui'

/** Show a search field once the list gets long. */
const SEARCH_FROM = 8
/** Faces shown in the summary before "+n". */
const FACES = 6

const isHome = (company?: string) => company?.trim().toLowerCase() === HOME_COMPANY.toLowerCase()

/** Why a special is on or off right now, in plain words. */
function reason(t: Tournament, c: Character): string {
  const manual = t.settings.specials?.[c.id]
  if (c.legend) return 'Aan: legende, altijd zichtbaar'
  if (manual !== undefined) return manual ? 'Aan: zelf ingesteld' : 'Uit: zelf ingesteld'
  if (isHome(c.origin)) return `Aan: van ${HOME_COMPANY}`
  if (specialDefault(c, t.players.map(p => p.company))) return `Aan: ${c.origin} doet mee`
  return `Uit: niemand van ${c.origin ?? 'dit bedrijf'} doet mee`
}

function ResetButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold text-muted hover:bg-sand hover:text-ink"
    >
      <RotateCcw className="size-3" /> Herstel
    </button>
  )
}

function Group({ t, group, query }: { t: Tournament; group: SpecialGroup; query: string }) {
  const setSpecials = useStore(s => s.setSpecials)
  const specials = group.specials.filter(c => c.name.toLowerCase().includes(query) || group.company.toLowerCase().includes(query))
  const visible = group.specials.filter(c => isSpecialVisible(c, t))
  const anyManual = group.specials.some(c => t.settings.specials?.[c.id] !== undefined)
  // Groups that matter tonight start open; the rest stay folded so a long list stays short.
  const [open, setOpen] = useState(group.isHome || group.playing || visible.length > 0)
  const expanded = open || query.length > 0
  const allOn = visible.length === group.specials.length
  const ids = group.specials.map(c => c.id)

  if (specials.length === 0) return null

  return (
    <li className="rounded-2xl ring-1 ring-line">
      <div className="flex items-center gap-2 py-2 pr-3 pl-2">
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="flex min-w-0 flex-1 items-center gap-2 rounded-xl px-1 py-1 text-left hover:bg-sand"
          aria-expanded={expanded}
        >
          <ChevronDown className={cn('size-4 shrink-0 text-muted transition', !expanded && '-rotate-90')} />
          <span className="truncate font-bold">{group.company}</span>
          {group.playing && <span className="rounded-full bg-through-soft px-2 py-0.5 text-[11px] font-extrabold text-through">speelt mee</span>}
          <span className="ml-auto shrink-0 text-xs font-bold text-muted">{visible.length}/{group.specials.length} aan</span>
        </button>
        {anyManual && <ResetButton onClick={() => setSpecials(t.id, ids, null)} label={`Alle specials van ${group.company} terug naar de standaardregel`} />}
        <Toggle checked={allOn} onChange={v => setSpecials(t.id, ids, v)} label={`Alle specials van ${group.company} zichtbaar in dit toernooi`} />
      </div>

      {expanded && (
        <ul className="grid gap-1 px-2 pb-2">
          {specials.map(c => {
            const on = isSpecialVisible(c, t)
            const manual = t.settings.specials?.[c.id] !== undefined
            return (
              <li key={c.id} className={cn('flex items-center gap-3 rounded-xl p-1.5 pr-1', on ? 'bg-paper' : 'bg-white')}>
                <Avatar player={{ id: c.id, name: c.name, character: c.id }} className={cn('size-9', !on && 'opacity-40 grayscale')} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold">{c.name}</p>
                  <p className={cn('truncate text-xs', on ? 'text-through' : 'text-muted')}>{reason(t, c)}</p>
                </div>
                {manual && <ResetButton onClick={() => setSpecials(t.id, [c.id], null)} label={`${c.name} terug naar de standaardregel`} />}
                <Toggle checked={on} onChange={v => setSpecials(t.id, [c.id], v)} label={`${c.name} zichtbaar in dit toernooi`} />
              </li>
            )
          })}
        </ul>
      )}
    </li>
  )
}

/** The full list per company, in its own scrolling dialog. */
function SpecialsDialog({ t, onClose }: { t: Tournament; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const [query, setQuery] = useState('')
  const q = query.trim().toLowerCase()
  const groups = specialGroups(t.players)

  useEffect(() => {
    ref.current?.showModal()
  }, [])

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={e => e.target === ref.current && ref.current?.close()}
      className="m-auto w-[min(36rem,calc(100vw-2rem))] rounded-3xl bg-white p-0 text-ink shadow-2xl"
    >
      <div className="grid max-h-[85vh] grid-rows-[auto_1fr_auto]">
        <div className="p-6 pb-3">
          <h2 className="font-display text-2xl">Specials in dit toernooi</h2>
          <p className="mt-2 text-sm text-muted">
            Standaard beslist de app: specials van {HOME_COMPANY} zijn altijd zichtbaar, die van een ander bedrijf
            zodra er iemand van dat bedrijf meedoet. Zet je zelf een schakelaar om, dan geldt jouw keuze.
            Met <span className="font-bold text-ink">Herstel</span> laat je het weer aan de app over.
          </p>
          {SPECIALS.length >= SEARCH_FROM && (
            <label className="mt-3 flex h-9 items-center gap-2 rounded-full bg-sand px-3">
              <Search className="size-4 text-muted" />
              <span className="sr-only">Zoek special of bedrijf</span>
              <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Zoek special of bedrijf" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
            </label>
          )}
        </div>
        <ul className="grid content-start gap-2 overflow-y-auto px-6 pb-2">
          {groups.map(g => <Group key={g.company} t={t} group={g} query={q} />)}
        </ul>
        <div className="flex justify-end border-t border-line p-4 px-6">
          <Button type="button" onClick={() => ref.current?.close()}>Klaar</Button>
        </div>
      </div>
    </dialog>
  )
}

/** Compact summary for the sidebar; the full list opens in a dialog. */
export function SpecialsSettings({ t }: { t: Tournament }) {
  const [open, setOpen] = useState(false)
  if (SPECIALS.length === 0) return null
  const visible = SPECIALS.filter(c => isSpecialVisible(c, t))

  return (
    <Card className="p-5">
      <SectionTitle aside={<Button variant="secondary" size="sm" onClick={() => setOpen(true)}>Beheren</Button>}>Specials</SectionTitle>
      <p className="-mt-1 text-sm text-muted">
        {visible.length} van {SPECIALS.length} zichtbaar in dit toernooi
      </p>
      {visible.length > 0 && (
        <div className="mt-3 flex items-center">
          {visible.slice(0, FACES).map(c => (
            <Avatar key={c.id} player={{ id: c.id, name: c.name, character: c.id }} className="-mr-2 size-10 ring-2 ring-white" />
          ))}
          {visible.length > FACES && (
            <span className="ml-3 text-sm font-bold text-muted">+{visible.length - FACES}</span>
          )}
        </div>
      )}
      {open && <SpecialsDialog t={t} onClose={() => setOpen(false)} />}
    </Card>
  )
}
