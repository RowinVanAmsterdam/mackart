'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useStore } from '@/lib/store'
import type { Player, Tournament } from '@/lib/types'
import { isSpecialVisible } from '@/lib/characters'
import { CharacterGrid, takenCharacters } from './character-picker'
import { Button, Figure } from './ui'

/** Every company and department used in any tournament, for autocomplete. */
function useKnownValues() {
  const tournaments = useStore(s => s.tournaments)
  return useMemo(() => {
    const players = Object.values(tournaments).flatMap(t => t.players)
    const uniq = (xs: (string | undefined)[]) => [...new Set(xs.filter((x): x is string => !!x))].sort((a, b) => a.localeCompare(b, 'nl'))
    return { companies: uniq(players.map(p => p.company)), departments: uniq(players.map(p => p.department)) }
  }, [tournaments])
}

function Field({ label, id, children }: { label: string; id: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1">
      <label htmlFor={id} className="text-sm font-bold">{label}</label>
      {children}
    </div>
  )
}

const INPUT = 'h-10 rounded-xl bg-sand px-3 text-base outline-none focus:ring-2 focus:ring-ink'

export function PlayerDialog({ t, player, onClose }: { t: Tournament; player: Player; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const updatePlayer = useStore(s => s.updatePlayer)
  const removePlayer = useStore(s => s.removePlayer)
  const { companies, departments } = useKnownValues()
  const [draft, setDraft] = useState(player)

  useEffect(() => {
    ref.current?.showModal()
  }, [])

  const takenBy = useMemo(() => takenCharacters(t.players, player.id), [t.players, player.id])

  const save = (e: React.FormEvent) => {
    e.preventDefault()
    if (!draft.name.trim()) return
    updatePlayer(t.id, player.id, draft)
    ref.current?.close()
  }

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={e => e.target === ref.current && ref.current?.close()}
      className="m-auto w-[min(44rem,calc(100vw-2rem))] rounded-3xl bg-white p-0 text-ink shadow-2xl"
    >
      <form onSubmit={save} className="grid max-h-[90vh] grid-rows-[auto_1fr_auto]">
        <div className="flex items-center gap-4 p-6 pb-4">
          <Figure player={draft} className="-my-2 h-24" avatarClassName="size-16 text-xl" />
          <div className="min-w-0">
            <h2 className="font-display truncate text-2xl">{draft.name || 'Speler'}</h2>
            <p className="truncate text-muted">{[draft.company, draft.department].filter(Boolean).join(' · ') || 'Geen bedrijf of afdeling'}</p>
          </div>
        </div>

        <div className="grid gap-5 overflow-y-auto px-6 pb-2">
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Naam" id="p-name">
              <input id="p-name" required value={draft.name} onChange={e => setDraft({ ...draft, name: e.target.value })} className={INPUT} />
            </Field>
            <Field label="Bedrijf" id="p-company">
              <input id="p-company" list="companies" value={draft.company ?? ''} onChange={e => setDraft({ ...draft, company: e.target.value })} placeholder="Optioneel" className={INPUT} />
            </Field>
            <Field label="Afdeling" id="p-department">
              <input id="p-department" list="departments" value={draft.department ?? ''} onChange={e => setDraft({ ...draft, department: e.target.value })} placeholder="Optioneel" className={INPUT} />
            </Field>
            <datalist id="companies">{companies.map(c => <option key={c} value={c} />)}</datalist>
            <datalist id="departments">{departments.map(d => <option key={d} value={d} />)}</datalist>
          </div>

          <CharacterGrid
            value={draft.character}
            onChange={character => setDraft({ ...draft, character })}
            takenBy={takenBy}
            playerName={draft.name}
            isVisible={c => isSpecialVisible(c, t)}
          />
        </div>

        <div className="flex items-center gap-2 border-t border-line p-4 px-6">
          {t.status === 'setup' && (
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={() => {
                removePlayer(t.id, player.id)
                ref.current?.close()
              }}
            >
              Verwijderen
            </Button>
          )}
          <div className="ml-auto flex gap-2">
            <Button type="button" variant="secondary" onClick={() => ref.current?.close()}>Annuleren</Button>
            <Button type="submit" disabled={!draft.name.trim()}>Opslaan</Button>
          </div>
        </div>
      </form>
    </dialog>
  )
}
