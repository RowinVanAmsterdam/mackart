'use client'

import { useState } from 'react'
import { ArrowRight, Undo2 } from 'lucide-react'
import { STAGE_LABEL } from '@/lib/labels'
import { useStore } from '@/lib/store'
import { advanceBlocker, canGoBack, goBackImpact, type Tie, isStageComplete, nextStage, previousStage, stageRaces } from '@/lib/tournament'
import type { Race, Stage, Tournament } from '@/lib/types'
import { Bracket } from './bracket'
import { Podium } from './podium'
import { RaceCard, raceState } from './race-card'
import { ResultDialog } from './result-dialog'
import { PlayerDialog } from './player-dialog'
import { PoolTable } from './standings'
import { TieDialog } from './tie-dialog'
import { Button, Card, ConfirmDialog, SectionTitle, Stepper } from './ui'

function StageBar({ t }: { t: Tournament }) {
  const advance = useStore(s => s.advance)
  const goBack = useStore(s => s.goBack)
  const updateSettings = useStore(s => s.updateSettings)
  const [confirmBack, setConfirmBack] = useState(false)
  const races = t.stage ? stageRaces(t, t.stage) : []
  const done = races.filter(r => r.result).length
  const complete = isStageComplete(t)
  const next = nextStage(t)
  const prev = previousStage(t)
  const lost = goBackImpact(t)
  const blocker = advanceBlocker(t)

  return (
    <Card className="flex flex-wrap items-center gap-x-6 gap-y-3 p-4 pl-5">
      <div className="min-w-0">
        <p className="text-sm font-bold text-muted">Nu bezig</p>
        <p className="font-display text-2xl leading-tight">{t.stage && STAGE_LABEL[t.stage]}</p>
      </div>
      <div className="min-w-40 flex-1">
        <div className="flex justify-between text-sm font-bold">
          <span>{done} van {races.length} cups gereden</span>
        </div>
        <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-sand">
          <div className="h-full rounded-full bg-yellow transition-all" style={{ width: `${races.length ? (done / races.length) * 100 : 0}%` }} />
        </div>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-sm font-bold text-muted">Switches</span>
        <Stepper label="Switches" value={t.settings.switches} min={1} max={8} onChange={v => updateSettings(t.id, { switches: v })} />
      </div>
      <div className="flex items-center gap-2">
        {canGoBack(t) && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => (lost > 0 ? setConfirmBack(true) : goBack(t.id))}
            title={prev ? `Terug naar ${STAGE_LABEL[prev].toLowerCase()}` : 'Terug naar de voorbereiding'}
          >
            <Undo2 className="size-4" /> Stap terug
          </Button>
        )}
        {confirmBack && t.stage && (
          <ConfirmDialog
            title={prev ? `Terug naar ${STAGE_LABEL[prev].toLowerCase()}?` : 'Terug naar de voorbereiding?'}
            confirmLabel="Stap terug"
            onConfirm={() => goBack(t.id)}
            onClose={() => setConfirmBack(false)}
          >
            <p>
              De {STAGE_LABEL[t.stage].toLowerCase()} verdwijnt, met {lost === 1 ? 'de gereden cup' : `alle ${lost} gereden cups`}.
              {prev ? ' Daarna kun je uitslagen corrigeren en opnieuw doorgaan.' : ' De pools en spelers blijven staan.'}
            </p>
          </ConfirmDialog>
        )}
        {blocker && <p className="max-w-56 text-right text-sm font-bold text-chance">{blocker}</p>}
        <Button onClick={() => advance(t.id)} disabled={!complete || !!blocker}>
          {next ? <>Door naar {STAGE_LABEL[next].toLowerCase()} <ArrowRight className="size-4" /></> : 'Toernooi afronden'}
        </Button>
      </div>
    </Card>
  )
}

function RaceBoard({ t, onOpen }: { t: Tournament; onOpen: (race: Race) => void }) {
  const races = t.stage ? stageRaces(t, t.stage) : []
  const live = races.filter(r => raceState(r) === 'live').sort((a, b) => (a.switchNo ?? 0) - (b.switchNo ?? 0))
  const waiting = races.filter(r => raceState(r) === 'waiting')
  const done = races.filter(r => raceState(r) === 'done')

  return (
    <div className="grid gap-6">
      <section>
        <SectionTitle>Op de Switches</SectionTitle>
        {live.length === 0 ? (
          <p className="rounded-2xl border-2 border-dashed border-line p-6 text-center text-muted">
            {isStageComplete(t)
              ? 'Alle cups van deze fase zijn gereden. Ga verder met de knop rechtsboven.'
              : 'Geen cup klaar om te starten.'}
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {live.map(r => <RaceCard key={r.id} t={t} race={r} onOpen={() => onOpen(r)} />)}
          </div>
        )}
      </section>

      {waiting.length > 0 && (
        <section>
          <SectionTitle aside={<span className="text-sm text-muted">Gaat vanzelf naar de eerste vrije Switch</span>}>Wachtrij</SectionTitle>
          <div className="grid gap-2 sm:grid-cols-2">
            {waiting.map(r => <RaceCard key={r.id} t={t} race={r} compact onOpen={() => onOpen(r)} />)}
          </div>
        </section>
      )}

      {done.length > 0 && (
        <section>
          <SectionTitle aside={<span className="text-sm text-muted">Klik om te corrigeren</span>}>Gereden</SectionTitle>
          <div className="grid gap-2 sm:grid-cols-2">
            {done.map(r => <RaceCard key={r.id} t={t} race={r} compact onOpen={() => onOpen(r)} />)}
          </div>
        </section>
      )}
    </div>
  )
}

export function RunView({ t }: { t: Tournament }) {
  const [open, setOpen] = useState<string | null>(null)
  const [editing, setEditing] = useState<string | null>(null)
  const [tie, setTie] = useState<Tie | null>(null)
  const openRace = t.races.find(r => r.id === open)
  const editPlayer = t.players.find(p => p.id === editing)

  return (
    <div className="grid gap-6">
      <StageBar t={t} />
      {t.stage === 'pools' ? (
        <div className="grid gap-6 lg:grid-cols-[1fr_420px]">
          <RaceBoard t={t} onOpen={r => setOpen(r.id)} />
          <aside className="grid content-start gap-3">
            <SectionTitle>Stand</SectionTitle>
            {t.pools.map(p => <PoolTable key={p.id} t={t} pool={p} onPlayer={setEditing} onDecide={setTie} />)}
          </aside>
        </div>
      ) : (
        <>
          <RaceBoard t={t} onOpen={r => setOpen(r.id)} />
          <section>
            <SectionTitle>Knock-out</SectionTitle>
            <Bracket t={t} />
          </section>
        </>
      )}
      {openRace && <ResultDialog key={openRace.id} t={t} race={openRace} onClose={() => setOpen(null)} />}
      {editPlayer && <PlayerDialog key={editPlayer.id} t={t} player={editPlayer} onClose={() => setEditing(null)} />}
      {tie && <TieDialog key={tie.playerIds.join()} t={t} tie={tie} onClose={() => setTie(null)} />}
    </div>
  )
}

/** A finished stage, to look back at and correct results in. */
export function PastStageView({ t, stage, onClose }: { t: Tournament; stage: Stage; onClose: () => void }) {
  const [open, setOpen] = useState<string | null>(null)
  const races = stageRaces(t, stage)
  const openRace = t.races.find(r => r.id === open)
  const current = t.status === 'done' ? 'de uitslag' : t.stage ? STAGE_LABEL[t.stage].toLowerCase() : ''

  return (
    <div className="grid gap-6">
      <Card className="flex flex-wrap items-center gap-x-6 gap-y-3 bg-yellow-soft p-4 pl-5 ring-yellow">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-muted">Je kijkt terug</p>
          <p className="font-display text-2xl leading-tight">{STAGE_LABEL[stage]}</p>
          <p className="mt-1 text-sm">
            Klik op een cup om de scores te corrigeren. Verandert daardoor wie er doorgaat, dan zie je eerst wat er gebeurt.
          </p>
        </div>
        <Button variant="dark" onClick={onClose}>
          Terug naar {current} <ArrowRight className="size-4" />
        </Button>
      </Card>

      <div className={stage === 'pools' ? 'grid gap-6 lg:grid-cols-[1fr_420px]' : 'grid gap-6'}>
        <section>
          <SectionTitle aside={<span className="text-sm text-muted">{races.length} {races.length === 1 ? 'cup' : 'cups'}</span>}>Cups</SectionTitle>
          <div className="grid gap-3 sm:grid-cols-2">
            {races.map(r => <RaceCard key={r.id} t={t} race={r} onOpen={() => setOpen(r.id)} />)}
          </div>
        </section>
        {stage === 'pools' ? (
          <aside className="grid content-start gap-3">
            <SectionTitle>Eindstand</SectionTitle>
            {t.pools.map(p => <PoolTable key={p.id} t={t} pool={p} />)}
          </aside>
        ) : (
          <section>
            <SectionTitle>Knock-out</SectionTitle>
            <Bracket t={t} />
          </section>
        )}
      </div>
      {openRace && <ResultDialog key={openRace.id} t={t} race={openRace} onClose={() => setOpen(null)} />}
    </div>
  )
}

export function DoneView({ t }: { t: Tournament }) {
  const goBack = useStore(s => s.goBack)
  return (
    <div className="grid gap-8">
      <Card className="relative overflow-hidden px-6 pt-10">
        <div className="checkered-lg absolute inset-x-0 top-0 h-6 text-ink" aria-hidden />
        <h2 className="font-display mt-4 text-center text-4xl">Kampioen!</h2>
        <div className="mt-8"><Podium t={t} /></div>
      </Card>
      <section>
        <SectionTitle aside={<Button variant="ghost" size="sm" onClick={() => goBack(t.id)}><Undo2 className="size-4" /> Finale heropenen</Button>}>
          Knock-out
        </SectionTitle>
        <Bracket t={t} />
      </section>
      {t.pools.length > 0 && (
        <section>
          <SectionTitle>Pools</SectionTitle>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {t.pools.map(p => <PoolTable key={p.id} t={t} pool={p} />)}
          </div>
        </section>
      )}
    </div>
  )
}
