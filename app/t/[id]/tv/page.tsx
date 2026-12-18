'use client'

import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Maximize } from 'lucide-react'
import { Bracket } from '@/components/bracket'
import { Podium } from '@/components/podium'
import { PoolTable } from '@/components/standings'
import { Avatar } from '@/components/ui'
import { STAGE_LABEL, getPlayer, playerName, playerTeam, poolColor, raceLabel } from '@/lib/labels'
import { useHydrated, useTournament } from '@/lib/store'
import { stageRaces } from '@/lib/tournament'
import type { Race, Tournament } from '@/lib/types'
import { cn } from '@/lib/utils'

/** Scale the whole page with the screen: everything is sized in rem. */
function useScreenScale() {
  useEffect(() => {
    const html = document.documentElement
    const before = html.style.fontSize
    html.style.fontSize = 'clamp(12px, 0.9vw, 26px)'
    return () => { html.style.fontSize = before }
  }, [])
}

function SwitchSlot({ t, n, race }: { t: Tournament; n: number; race?: Race }) {
  const accent = race?.poolId ? poolColor(t, race.poolId) : '#fbd200'
  return (
    <div className={cn('relative overflow-hidden rounded-3xl p-5', race ? 'bg-white text-ink' : 'bg-white/[0.04] text-white/30')}>
      {race && <span className="absolute inset-x-0 top-0 h-2" style={{ background: accent }} aria-hidden />}
      <div className="flex items-baseline justify-between gap-3">
        <span className="font-display text-xl">Switch {n}</span>
        {race && <span className="truncate text-base font-bold text-muted">{raceLabel(t, race)}</span>}
      </div>
      {race ? (
        <ul className="mt-4 grid gap-2.5">
          {race.playerIds.map(id => (
            <li key={id} className="flex items-center gap-3">
              <Avatar player={getPlayer(t, id)} className="size-12 text-sm" />
              <span className="min-w-0">
                <span className="block truncate text-2xl leading-tight font-extrabold">{playerName(t, id)}</span>
                {playerTeam(getPlayer(t, id)) && <span className="block truncate text-base font-semibold text-muted">{playerTeam(getPlayer(t, id))}</span>}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-xl font-bold">Vrij</p>
      )}
    </div>
  )
}

function Running({ t }: { t: Tournament }) {
  const races = t.stage ? stageRaces(t, t.stage) : []
  const waiting = races.filter(r => !r.result && r.switchNo === null)
  const done = races.filter(r => r.result).length
  const liveOn = (n: number) => races.find(r => r.switchNo === n && !r.result)
  // Pools: show every Switch, free ones too. Knockout: only the Switches in use.
  const switches = Array.from({ length: t.settings.switches }, (_, i) => i + 1)
    .filter(n => t.stage === 'pools' || liveOn(n))

  return (
    <div className={cn('grid flex-1 gap-8', t.stage === 'pools' ? 'xl:grid-cols-[1.25fr_1fr]' : 'xl:grid-cols-[1fr_1.6fr]')}>
      <section>
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="font-display text-3xl text-yellow">Nu racen</h2>
          <span className="text-lg font-bold text-white/50">{done} / {races.length} gereden</span>
        </div>
        <div className={cn('grid gap-4', switches.length > 1 && 'sm:grid-cols-2')}>
          {switches.map(n => <SwitchSlot key={n} t={t} n={n} race={liveOn(n)} />)}
        </div>
        {switches.length === 0 && (
          <p className="rounded-3xl bg-white/[0.04] p-8 text-2xl font-bold text-white/40">Even pauze: de volgende ronde komt eraan.</p>
        )}
        {waiting.length > 0 && (
          <div className="mt-8">
            <h2 className="font-display mb-3 text-2xl">Hierna</h2>
            <ul className="grid gap-2">
              {waiting.slice(0, 3).map(r => (
                <li key={r.id} className="flex items-center gap-4 rounded-2xl bg-white/[0.06] px-5 py-3">
                  <span className="size-3 shrink-0 rounded-full" style={{ background: r.poolId ? poolColor(t, r.poolId) : '#fbd200' }} />
                  <span className="shrink-0 font-bold text-white/60">{raceLabel(t, r)}</span>
                  <span className="truncate text-xl font-bold">{r.playerIds.map(id => playerName(t, id)).join(' · ')}</span>
                </li>
              ))}
              {waiting.length > 3 && <li className="px-5 text-white/40">en nog {waiting.length - 3} cups</li>}
            </ul>
          </div>
        )}
      </section>

      <section>
        {t.stage === 'pools' ? (
          <>
            <h2 className="font-display mb-4 text-3xl text-yellow">Stand</h2>
            <div className={cn('grid gap-3', t.pools.length > 2 && '2xl:grid-cols-2')}>
              {t.pools.map(p => <PoolTable key={p.id} t={t} pool={p} dark />)}
            </div>
          </>
        ) : (
          <>
            <h2 className="font-display mb-4 text-3xl text-yellow">Knock-out</h2>
            <Bracket t={t} dark />
          </>
        )}
      </section>
    </div>
  )
}

function Waiting({ t }: { t: Tournament }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center text-center">
      <p className="font-display text-6xl">Bijna van start</p>
      <p className="mt-4 text-2xl text-white/60">{t.players.length} {t.players.length === 1 ? 'coureur' : 'coureurs'} ingeschreven</p>
      <ul className="mt-10 flex max-w-5xl flex-wrap justify-center gap-3">
        {t.players.map(p => (
          <li key={p.id} className="flex items-center gap-2 rounded-full bg-white/[0.08] py-1.5 pr-4 pl-1.5 text-xl font-bold">
            <Avatar player={p} className="size-9" /> {p.name}
          </li>
        ))}
      </ul>
    </div>
  )
}

function Finished({ t }: { t: Tournament }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center">
      <p className="font-display mb-10 text-6xl text-yellow">Kampioen!</p>
      <Podium t={t} dark large />
    </div>
  )
}

export default function TvPage() {
  const { id } = useParams<{ id: string }>()
  const hydrated = useHydrated()
  const t = useTournament(id)
  const [fullscreen, setFullscreen] = useState(false)
  useScreenScale()

  useEffect(() => {
    const onChange = () => setFullscreen(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])

  if (!hydrated) return <div className="min-h-screen bg-ink" />

  return (
    <div className="flex min-h-screen flex-col bg-ink px-10 pt-0 pb-10 text-white">
      <div className="checkered -mx-10 h-3 text-white/90" aria-hidden />
      <header className="flex items-center gap-6 py-6">
        <span className="font-display text-4xl font-black lowercase text-yellow">mackart</span>
        <span className="truncate text-2xl font-bold text-white/60">{t?.name}</span>
        {t && (
          <span className="font-display ml-auto shrink-0 rounded-full bg-yellow px-6 py-2 text-2xl text-ink">
            {t.status === 'setup' ? 'Inschrijving' : t.status === 'done' ? 'Afgelopen' : t.stage && STAGE_LABEL[t.stage]}
          </span>
        )}
        {!fullscreen && (
          <button
            type="button"
            onClick={() => document.documentElement.requestFullscreen()}
            className="rounded-full p-2 text-white/40 hover:bg-white/10 hover:text-white"
            aria-label="Volledig scherm"
          >
            <Maximize className="size-5" />
          </button>
        )}
      </header>

      {!t && <p className="m-auto text-3xl text-white/60">Toernooi niet gevonden in deze browser.</p>}
      {t?.status === 'setup' && <Waiting t={t} />}
      {t?.status === 'running' && <Running t={t} />}
      {t?.status === 'done' && <Finished t={t} />}
    </div>
  )
}
