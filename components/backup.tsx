'use client'

import { useEffect, useRef, useState } from 'react'
import { Download, Upload, X } from 'lucide-react'
import { backupFileName, makeBackup, readBackup } from '@/lib/backup'
import { useStore } from '@/lib/store'
import type { Tournament } from '@/lib/types'
import { Button, ConfirmDialog } from './ui'

/** Download every tournament in this browser as one file. */
export function downloadBackup(tournaments: Record<string, Tournament>) {
  const blob = new Blob([makeBackup(tournaments)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = backupFileName()
  a.click()
  URL.revokeObjectURL(url)
}

export function BackupButton({ size = 'sm', label = 'Back-up' }: { size?: 'sm' | 'md'; label?: string }) {
  const tournaments = useStore(s => s.tournaments)
  return (
    <Button variant="secondary" size={size} onClick={() => downloadBackup(tournaments)} title="Alle toernooien als bestand opslaan">
      <Download className="size-4" /> {label}
    </Button>
  )
}

/** Pick a back-up file, show what it holds, and restore after confirmation. */
export function RestoreButton({ label = 'Back-up terugzetten' }: { label?: string }) {
  const input = useRef<HTMLInputElement>(null)
  const existing = useStore(s => s.tournaments)
  const importTournaments = useStore(s => s.importTournaments)
  const [found, setFound] = useState<Tournament[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState<string | null>(null)

  const onFile = async (file?: File) => {
    setError(null)
    setDone(null)
    if (!file) return
    try {
      setFound(readBackup(await file.text()))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Dit bestand kan niet worden gelezen.')
    }
    if (input.current) input.current.value = ''
  }

  const overwritten = found?.filter(t => existing[t.id]) ?? []

  return (
    <>
      <input ref={input} type="file" accept="application/json,.json" className="hidden" onChange={e => onFile(e.target.files?.[0])} />
      <Button variant="secondary" size="md" onClick={() => input.current?.click()}>
        <Upload className="size-4" /> {label}
      </Button>
      {error && <p className="w-full text-sm font-bold text-[#c62828]" role="alert">{error}</p>}
      {done && <p className="w-full text-sm font-bold text-through" role="status">{done}</p>}
      {found && (
        <ConfirmDialog
          title="Back-up terugzetten?"
          confirmLabel="Terugzetten"
          onConfirm={() => {
            importTournaments(found)
            setDone(`${found.length} ${found.length === 1 ? 'toernooi' : 'toernooien'} teruggezet.`)
          }}
          onClose={() => setFound(null)}
        >
          <p>
            In dit bestand {found.length === 1 ? 'staat 1 toernooi' : `staan ${found.length} toernooien`}:{' '}
            {found.map(t => t.name).join(', ')}.
          </p>
          {overwritten.length > 0 ? (
            <p className="font-bold text-ink">
              {overwritten.length === 1 ? `"${existing[overwritten[0].id].name}" staat al in deze browser en wordt` : `${overwritten.length} daarvan staan al in deze browser en worden`}{' '}
              overschreven met de versie uit de back-up.
            </p>
          ) : (
            <p>Ze komen erbij; bestaande toernooien blijven staan.</p>
          )}
        </ConfirmDialog>
      )}
    </>
  )
}


/** Back-up and restore in a dialog, so they're one click away from every page. */
function BackupDialog({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const count = useStore(s => Object.keys(s.tournaments).length)
  useEffect(() => {
    ref.current?.showModal()
  }, [])
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={e => e.target === ref.current && ref.current?.close()}
      className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-3xl bg-white p-6 text-ink shadow-2xl backdrop:bg-ink/40"
    >
      <div className="flex items-start gap-4">
        <h2 className="font-display flex-1 text-2xl">Back-up</h2>
        <button type="button" onClick={() => ref.current?.close()} className="-m-1 rounded-full p-2 hover:bg-sand" aria-label="Sluiten">
          <X className="size-5" />
        </button>
      </div>
      <p className="mt-2 text-muted">
        Alles staat alleen in deze browser. Maak voor en tijdens een toernooi een back-up: wis je je browsergegevens of wissel je
        van laptop, dan zet je hem hier terug.
      </p>
      <div className="mt-5 grid gap-3 rounded-2xl bg-paper p-4">
        <div className="flex flex-wrap items-center gap-3">
          <p className="min-w-0 flex-1 text-sm">
            <span className="font-bold">Opslaan</span>
            <span className="block text-muted">{count === 1 ? '1 toernooi' : `${count} toernooien`} als bestand</span>
          </p>
          <BackupButton size="md" label="Downloaden" />
        </div>
        <div className="h-px bg-line" />
        <div className="flex flex-wrap items-center gap-3">
          <p className="min-w-0 flex-1 text-sm">
            <span className="font-bold">Terugzetten</span>
            <span className="block text-muted">Uit een eerder opgeslagen bestand</span>
          </p>
          <RestoreButton label="Kies bestand" />
        </div>
      </div>
    </dialog>
  )
}

/** The header's Back-up button: opens the dialog with saving and restoring. */
export function BackupMenuButton() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="ghost" size="sm" onClick={() => setOpen(true)} title="Back-up opslaan of terugzetten">
        <Download className="size-4" /> Back-up
      </Button>
      {open && <BackupDialog onClose={() => setOpen(false)} />}
    </>
  )
}
