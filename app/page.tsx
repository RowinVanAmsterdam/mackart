'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { List } from 'lucide-react'
import { BackupMenuButton } from '@/components/backup'
import { Button, Logo } from '@/components/ui'
import { useHydrated, useStore } from '@/lib/store'
import { cn } from '@/lib/utils'

/** Three red lights, then green: they light up one by one when the page opens. */
function StartLights() {
  const delays = [250, 600, 950, 1600]
  return (
    <div className="flex gap-4 rounded-full bg-ink px-5 py-3 shadow-[0_18px_40px_rgb(28_28_28/0.25)]" role="img" aria-label="Startlichten: drie rood, één groen">
      {delays.map((delay, i) => (
        <span
          key={i}
          className={cn('size-7 rounded-full sm:size-8', i === 3 ? 'animate-light-green' : 'animate-light-red')}
          style={{ animationDelay: `${delay}ms` }}
        />
      ))}
    </div>
  )
}

export default function Home() {
  const hydrated = useHydrated()
  const tournaments = useStore(s => s.tournaments)
  const create = useStore(s => s.create)
  const router = useRouter()
  const [name, setName] = useState('')

  const list = Object.values(tournaments)

  const onCreate = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    router.push(`/t/${create(name.trim())}`)
  }

  return (
    <div className="min-h-screen">
      {/* Hero: start lights, the invitation and the name field, over the outlined wordmark. */}
      <section className="relative flex min-h-svh flex-col overflow-clip">
        <p
          aria-hidden
          className="font-display text-ghost pointer-events-none absolute inset-x-0 -bottom-[3.4vw] text-center text-[17.5vw] leading-none font-black whitespace-nowrap select-none"
        >
          MACKART
        </p>
        <header className="relative mx-auto flex w-full max-w-7xl items-center gap-2 px-6 py-3">
          <Logo className="text-[15px]" />
          <span className="flex-1" />
          <BackupMenuButton />
          <Link
            href="/toernooien"
            className="inline-flex h-8 items-center gap-2 rounded-full bg-white px-3 text-sm font-bold ring-1 ring-line transition hover:ring-ink/40"
          >
            <List className="size-4" /> Toernooien
            {hydrated && list.length > 0 && <span className="text-muted">{list.length}</span>}
          </Link>
        </header>
        <div className="relative mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-6 pt-6 pb-[clamp(96px,14vw,220px)] text-center">
          <StartLights />
          <p className="mt-9 text-sm font-extrabold tracking-[0.18em] text-muted uppercase">Mario Kart bij Macaw</p>
          <h1 className="font-display mt-3 text-[clamp(52px,8vw,128px)] leading-[0.9] font-black">
            Klaar voor
            <br />
            de start?
          </h1>
          <p className="mt-6 max-w-[560px] text-lg leading-normal text-ink-soft sm:text-xl">
            Pools, een last chance en een knock-out. Cups van 4 races, maximaal 4 spelers per Switch.
          </p>
          <form
            onSubmit={onCreate}
            className="mt-8 flex w-full max-w-[560px] gap-1.5 rounded-full bg-white p-1.5 shadow-[0_0_0_1px_var(--color-line),0_18px_40px_rgb(28_28_28/0.12)]"
          >
            <label htmlFor="name" className="sr-only">Naam van het toernooi</label>
            <input
              id="name"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Naam van je toernooi"
              className="min-w-0 flex-1 rounded-full bg-transparent px-5 text-[17px] outline-none placeholder:text-muted"
            />
            <Button size="lg" type="submit" disabled={!name.trim()} className="h-[52px] px-5 sm:px-7">
              Start je toernooi
            </Button>
          </form>
        </div>
      </section>

    </div>
  )
}
