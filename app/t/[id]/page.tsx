'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Check, Tv } from 'lucide-react'
import { DoneView, PastStageView, RunView } from '@/components/run-view'
import { AppHeader } from '@/components/app-header'
import { BackupMenuButton } from '@/components/backup'
import { SetupView } from '@/components/setup-view'
import { Button } from '@/components/ui'
import { STAGE_LABEL } from '@/lib/labels'
import { useHydrated, useStore, useTournament } from '@/lib/store'
import { previewPlan } from '@/lib/tournament'
import type { Stage, Tournament } from '@/lib/types'
import { cn } from '@/lib/utils'

/**
 * Where we are: setup → each stage of this tournament's plan.
 * Stages that have been reached are clickable, to look back and correct results.
 */
function Track({ t, view, onView }: { t: Tournament; view: Stage | null; onView: (stage: Stage | null) => void }) {
  const plan = previewPlan(t)
  const steps = ['setup', ...plan.stages] as const
  const current = t.status === 'done' ? steps.length : t.status === 'setup' ? 0 : steps.indexOf(t.stage!)
  const shown = view ? steps.indexOf(view) : current

  return (
    <ol className="flex items-center gap-1 overflow-x-auto text-sm font-bold">
      {steps.map((s, i) => {
        const reached = s !== 'setup' && i <= current && t.status !== 'setup'
        const label = s === 'setup' ? 'Voorbereiding' : STAGE_LABEL[s]
        const cls = cn(
          'inline-flex items-center gap-1.5 rounded-full px-3 py-1 transition',
          i === current && 'bg-ink text-yellow',
          i < current && 'text-ink',
          i > current && 'text-muted',
          i === shown && i !== current && 'bg-yellow text-ink',
          reached && i !== shown && 'hover:bg-sand',
          reached && i === current && i !== shown && 'hover:bg-ink-soft',
        )
        return (
          <li key={s} className="flex shrink-0 items-center gap-1">
            {i > 0 && <span className={cn('h-0.5 w-4 rounded', i <= current ? 'bg-ink' : 'bg-line')} aria-hidden />}
            {reached ? (
              <button
                type="button"
                className={cls}
                onClick={() => onView(i === current && t.status === 'running' ? null : (s as Stage))}
                aria-current={i === current ? 'step' : undefined}
                aria-pressed={i === shown}
                title={i === current ? 'Huidige fase' : `${label} terugkijken`}
              >
                {i < current && <Check className="size-3.5" />}
                {label}
              </button>
            ) : (
              <span className={cls} aria-current={i === current ? 'step' : undefined}>
                {i < current && <Check className="size-3.5" />}
                {label}
              </span>
            )}
          </li>
        )
      })}
    </ol>
  )
}

export default function TournamentPage() {
  const { id } = useParams<{ id: string }>()
  const hydrated = useHydrated()
  const t = useTournament(id)
  const rename = useStore(s => s.rename)
  const phase = t ? `${t.status}:${t.stage}` : ''
  /** A finished stage we're looking back at; null shows the current stage. */
  const [view, setView] = useState<Stage | null>(null)

  // A new stage (or another stage to look at) is a new screen: start at the top.
  useEffect(() => {
    setView(null)
    window.scrollTo({ top: 0 })
  }, [phase])
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [view])

  if (!hydrated) return null
  if (!t) {
    return (
      <main className="mx-auto max-w-md px-6 py-24 text-center">
        <p className="font-display text-3xl">Toernooi niet gevonden</p>
        <p className="mt-2 text-muted">Het staat niet in deze browser. Gegevens worden per browser bewaard.</p>
        <Link href="/" className="mt-6 inline-block font-bold underline decoration-yellow decoration-2 underline-offset-4">Naar overzicht</Link>
      </main>
    )
  }

  return (
    <div className="min-h-screen">
      <AppHeader
        title={
          <input
            value={t.name}
            onChange={e => rename(t.id, e.target.value)}
            aria-label="Naam van het toernooi"
            className="font-display w-full min-w-0 truncate rounded-lg bg-transparent px-1 text-xl outline-none focus:bg-white focus:ring-2 focus:ring-yellow"
          />
        }
        actions={
          <>
            <BackupMenuButton />
            <Button
              variant="dark"
              size="sm"
              onClick={() => window.open(`/t/${t.id}/tv`, `mackart-tv-${t.id}`)}
              title="Open dit op het grote scherm; het blijft vanzelf bijgewerkt"
            >
              <Tv className="size-4" /> Tv-weergave
            </Button>
          </>
        }
        below={<Track t={t} view={view} onView={setView} />}
      />

      <main className="mx-auto max-w-7xl px-6 py-6 pb-20">
        {t.status === 'setup' && <SetupView t={t} />}
        {view && <PastStageView t={t} stage={view} onClose={() => setView(null)} />}
        {!view && t.status === 'running' && <RunView t={t} />}
        {!view && t.status === 'done' && <DoneView t={t} />}
      </main>
    </div>
  )
}
