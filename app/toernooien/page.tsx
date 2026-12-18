'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowRight, Plus, Trash2 } from 'lucide-react'
import { AppHeader } from '@/components/app-header'
import { BackupMenuButton } from '@/components/backup'
import { Avatar, Button, Card } from '@/components/ui'
import { STAGE_LABEL, getPlayer } from '@/lib/labels'
import { useHydrated, useStore } from '@/lib/store'
import { podium } from '@/lib/tournament'
import type { Status, Tournament } from '@/lib/types'
import { cn } from '@/lib/utils'

/** Running first, then in preparation, then finished; newest first within each. */
const ORDER: Record<Status, number> = { running: 0, setup: 1, done: 2 }

const date = (t: Tournament) => new Date(t.createdAt).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long' })

function StatusChip({ t }: { t: Tournament }) {
  if (t.status === 'running') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-yellow px-2.5 py-0.5 text-xs font-extrabold">
        <span className="size-1.5 rounded-full bg-ink animate-pulse-dot" /> {t.stage ? STAGE_LABEL[t.stage] : 'Bezig'}
      </span>
    )
  }
  if (t.status === 'setup') return <span className="rounded-full bg-sand px-2.5 py-0.5 text-xs font-extrabold text-ink-soft">Voorbereiding</span>
  return <span className="rounded-full bg-ink px-2.5 py-0.5 text-xs font-extrabold text-white">Afgelopen</span>
}

function TournamentCard({ t }: { t: Tournament }) {
  const remove = useStore(s => s.remove)
  const winner = t.status === 'done' ? getPlayer(t, podium(t)[0]) : undefined

  return (
    <Card className="group relative flex h-full flex-col p-5 transition hover:ring-ink/40">
      <div className="flex items-center gap-2">
        <StatusChip t={t} />
        <span className="text-sm text-muted">{date(t)}</span>
        <button
          type="button"
          onClick={() => confirm(`"${t.name}" verwijderen? Dit kan niet ongedaan worden.`) && remove(t.id)}
          className="relative z-10 -my-1 ml-auto rounded-full p-2 text-muted opacity-0 transition group-hover:opacity-100 hover:bg-sand hover:text-ink focus:opacity-100"
          aria-label={`${t.name} verwijderen`}
        >
          <Trash2 className="size-4" />
        </button>
      </div>
      <Link href={`/t/${t.id}`} className="mt-3 after:absolute after:inset-0 after:rounded-[20px]">
        <span className="font-display block text-2xl leading-tight">{t.name}</span>
      </Link>
      <div className="mt-auto flex items-center gap-3 pt-5">
        {winner ? (
          <>
            <Avatar player={winner} className="size-8 text-[11px] ring-2 ring-yellow" />
            <span className="text-sm">
              <span className="font-bold">{winner.name}</span> <span className="text-muted">won</span>
            </span>
          </>
        ) : (
          <span className="text-sm text-muted">{t.players.length} spelers</span>
        )}
        <span
          aria-hidden
          className={cn('ml-auto rounded-full p-2 transition', t.status === 'running' ? 'bg-yellow' : 'bg-sand group-hover:bg-yellow')}
        >
          <ArrowRight className="size-4" />
        </span>
      </div>
    </Card>
  )
}

export default function Tournaments() {
  const hydrated = useHydrated()
  const router = useRouter()
  const tournaments = useStore(s => s.tournaments)
  const list = Object.values(tournaments).sort(
    (a, b) => ORDER[a.status] - ORDER[b.status] || b.createdAt.localeCompare(a.createdAt),
  )

  return (
    <div className="min-h-screen">
      <AppHeader
        title={
          <h1 className="font-display truncate px-1 text-xl">
            Toernooien {hydrated && list.length > 0 && <span className="ml-1 text-base text-muted not-italic">{list.length}</span>}
          </h1>
        }
        actions={
          <>
            <BackupMenuButton />
            <Button variant="dark" size="sm" onClick={() => router.push('/')}>
              <Plus className="size-4" /> Nieuw toernooi
            </Button>
          </>
        }
      />

      <main className="mx-auto max-w-7xl px-6 py-6 pb-20">
        {hydrated && list.length === 0 && (
          <Card className="p-8 text-center">
            <p className="font-display text-2xl">Nog geen toernooien</p>
            <p className="mt-2 text-muted">Begin op de startpagina met een naam.</p>
            <Button className="mt-5" onClick={() => router.push('/')}>
              Nieuw toernooi
            </Button>
          </Card>
        )}

        {hydrated && list.length > 0 && (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {list.map(t => (
              <li key={t.id}>
                <TournamentCard t={t} />
              </li>
            ))}
          </ul>
        )}

      </main>
    </div>
  )
}
