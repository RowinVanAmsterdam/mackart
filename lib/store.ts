'use client'

import { useEffect, useState } from 'react'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import * as rules from './tournament'
import type { Player, Settings, Tournament } from './types'

export type NewPlayer = Omit<Player, 'id'>

/**
 * All data lives in the browser (localStorage). Every change goes through `update`, which hands a
 * tournament to a pure function from ./tournament. To move to a shared backend later, replace the
 * persist storage below; the rules and the UI don't need to change.
 */
const STORAGE_KEY = 'mackart'

/** Trim text fields and drop empty optional ones. */
function cleanPlayer(p: NewPlayer): NewPlayer {
  const out: NewPlayer = { name: p.name.trim() }
  if (p.company?.trim()) out.company = p.company.trim()
  if (p.department?.trim()) out.department = p.department.trim()
  if (p.character) out.character = p.character
  return out
}

interface State {
  tournaments: Record<string, Tournament>
  create: (name: string) => string
  remove: (id: string) => void
  /** Restore from a back-up: same id overwrites, other tournaments stay. */
  importTournaments: (tournaments: Tournament[]) => void
  rename: (id: string, name: string) => void
  addPlayers: (id: string, players: NewPlayer[]) => void
  updatePlayer: (id: string, playerId: string, patch: Partial<Omit<Player, 'id'>>) => void
  removePlayer: (id: string, playerId: string) => void
  updateSettings: (id: string, settings: Partial<Settings>) => void
  /** Show or hide specials in this tournament; null goes back to the automatic rule. */
  setSpecials: (id: string, characterIds: string[], visible: boolean | null) => void
  drawPools: (id: string) => void
  movePlayer: (id: string, playerId: string, poolId: string) => void
  /** Swap two players, usually from different pools, so pool sizes stay the same. */
  swapPlayers: (id: string, a: string, b: string) => void
  start: (id: string) => void
  /** Enter or correct a cup: scores per player, plus the order of players on the same score. */
  submitResult: (id: string, raceId: string, scores: Record<string, number>, tiebreak?: string[]) => void
  clearResult: (id: string, raceId: string) => void
  decideTie: (id: string, poolId: string, order: string[]) => void
  advance: (id: string) => void
  goBack: (id: string) => void
}

export const useStore = create<State>()(
  persist(
    (set, get) => {
      const update = (id: string, fn: (t: Tournament) => Tournament) => {
        const t = get().tournaments[id]
        if (t) set({ tournaments: { ...get().tournaments, [id]: fn(t) } })
      }
      /** Setup changes that alter who plays invalidate the draw. */
      const inSetup = (fn: (t: Tournament) => Tournament) => (t: Tournament) =>
        t.status === 'setup' ? fn(t) : t

      return {
        tournaments: {},

        create: name => {
          const t = rules.emptyTournament(name)
          set({ tournaments: { ...get().tournaments, [t.id]: t } })
          return t.id
        },
        remove: id => {
          const { [id]: _, ...rest } = get().tournaments
          set({ tournaments: rest })
        },
        importTournaments: list =>
          set({ tournaments: { ...get().tournaments, ...Object.fromEntries(list.map(t => [t.id, t])) } }),
        rename: (id, name) => update(id, t => ({ ...t, name })),

        addPlayers: (id, players) =>
          update(id, inSetup(t => {
            const existing = new Set(t.players.map(p => p.name.toLowerCase()))
            const fresh = players
              .map(p => cleanPlayer(p))
              .filter(p => p.name && !existing.has(p.name.toLowerCase()) && (existing.add(p.name.toLowerCase()), true))
              .map(p => ({ ...p, id: rules.makeId() }))
            return { ...t, players: [...t.players, ...fresh].slice(0, 32), pools: [] }
          })),
        // Name, company, department and character can change any time, also mid-tournament.
        updatePlayer: (id, playerId, patch) =>
          update(id, t => ({
            ...t,
            players: t.players.map(p => (p.id === playerId ? { id: p.id, ...cleanPlayer({ ...p, ...patch }) } : p)),
          })),
        removePlayer: (id, playerId) =>
          update(id, inSetup(t => ({ ...t, players: t.players.filter(p => p.id !== playerId), pools: [] }))),

        updateSettings: (id, settings) =>
          update(id, t => {
            const next = { ...t, settings: { ...t.settings, ...settings } }
            // Cups per pool only changes the plan before the start; Switches can change any time.
            if (t.status !== 'setup') next.settings.cupsPerPool = t.settings.cupsPerPool
            return t.status === 'running' ? rules.assignSwitches(next) : next
          }),

        setSpecials: (id, characterIds, visible) =>
          update(id, t => {
            const specials = { ...t.settings.specials }
            for (const c of characterIds) {
              if (visible === null) delete specials[c]
              else specials[c] = visible
            }
            return { ...t, settings: { ...t.settings, specials } }
          }),

        drawPools: id => update(id, inSetup(t => ({ ...t, pools: rules.drawPools(t.players) }))),
        movePlayer: (id, playerId, poolId) =>
          update(id, inSetup(t => ({
            ...t,
            pools: t.pools.map(p => ({
              ...p,
              playerIds: p.id === poolId
                ? [...p.playerIds.filter(x => x !== playerId), playerId]
                : p.playerIds.filter(x => x !== playerId),
            })),
          }))),

        swapPlayers: (id, a, b) =>
          update(id, inSetup(t => ({
            ...t,
            pools: t.pools.map(p => ({ ...p, playerIds: p.playerIds.map(x => (x === a ? b : x === b ? a : x)) })),
          }))),

        start: id => update(id, rules.start),
        submitResult: (id, raceId, scores, tiebreak) => update(id, t => rules.correctResult(t, raceId, scores, tiebreak)),
        clearResult: (id, raceId) => update(id, t => rules.clearResult(t, raceId)),
        decideTie: (id, poolId, order) => update(id, t => rules.decideTie(t, poolId, order)),
        advance: id => update(id, rules.advance),
        goBack: id => update(id, rules.goBack),
      }
    },
    {
      name: STORAGE_KEY,
      version: 3,
      storage: createJSONStorage(() => localStorage),
      // Version 1 was the first prototype: not compatible, not needed. Version 2 had single races
      // instead of cups: upgraded in place.
      migrate: (persisted, version) => {
        if (version !== 2) return { tournaments: {} } as unknown as State
        const { tournaments } = persisted as { tournaments: Record<string, Tournament> }
        return {
          tournaments: Object.fromEntries(Object.entries(tournaments).map(([id, t]) => [id, rules.upgradeTournament(t)])),
        } as unknown as State
      },
      partialize: state => ({ tournaments: state.tournaments }) as State,
    },
  ),
)

/** True once localStorage has been read. Render nothing data-driven before that. */
export function useHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false)
  useEffect(() => {
    setHydrated(useStore.persist.hasHydrated())
    return useStore.persist.onFinishHydration(() => setHydrated(true))
  }, [])
  return hydrated
}

/** Keep every open tab (admin and TV view) in sync: reload the store when another tab writes. */
export function useCrossTabSync() {
  useEffect(() => {
    localStorage.removeItem('mackart-tournament-storage') // data of the first prototype
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) useStore.persist.rehydrate()
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])
}

export function useTournament(id: string): Tournament | undefined {
  return useStore(s => s.tournaments[id])
}
