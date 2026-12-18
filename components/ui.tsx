'use client'

import Link from 'next/link'
import { forwardRef, useEffect, useRef, useState } from 'react'
import { characterById, characterFullImage, characterImage } from '@/lib/characters'
import type { Player } from '@/lib/types'
import { cn } from '@/lib/utils'

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'dark'

const BUTTON: Record<ButtonVariant, string> = {
  primary: 'bg-yellow text-ink hover:bg-[#ffdd33] shadow-[0_2px_0_#c9a800]',
  secondary: 'bg-white text-ink ring-1 ring-line hover:ring-ink/40',
  ghost: 'text-ink hover:bg-sand',
  danger: 'text-[#c62828] hover:bg-[#fde8e8]',
  dark: 'bg-ink text-white hover:bg-ink-soft',
}

export const Button = forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; size?: 'sm' | 'md' | 'lg' }
>(function Button({ variant = 'primary', size = 'md', className, ...props }, ref) {
  return (
    <button
      ref={ref}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full font-bold transition',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink',
        'disabled:pointer-events-none disabled:opacity-40 active:translate-y-px',
        size === 'sm' && 'h-8 px-3 text-sm',
        size === 'md' && 'h-10 px-5 text-[15px]',
        size === 'lg' && 'h-12 px-7 text-base',
        BUTTON[variant],
        className,
      )}
      {...props}
    />
  )
})

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('rounded-[20px] bg-white ring-1 ring-line', className)} {...props} />
}

export function SectionTitle({ children, aside, className }: { children: React.ReactNode; aside?: React.ReactNode; className?: string }) {
  return (
    <div className={cn('mb-3 flex items-end justify-between gap-4', className)}>
      <h2 className="font-display text-xl">{children}</h2>
      {aside}
    </div>
  )
}

/** Wordmark: lowercase heavy italic like the Macaw logo, with a checkered flag. */
export function Logo({ className, href = '/' }: { className?: string; href?: string }) {
  return (
    <Link href={href} className={cn('inline-flex items-center gap-2', className)} aria-label="Mackart, naar overzicht">
      <span className="font-display text-[1.7em] leading-none font-black lowercase">mackart</span>
      <span className="checkered inline-block h-[0.9em] w-[1.2em] rounded-[3px] ring-1 ring-current" aria-hidden />
    </Link>
  )
}

const AVATAR_COLORS = ['#e5484d', '#3e63dd', '#30a46c', '#8e4ec6', '#f76b15', '#12a594', '#d6409f', '#ad7f58', '#1c1c1c']

function hash(s: string) {
  let h = 0
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0
  return Math.abs(h)
}

export function initials(name: string) {
  const parts = name.trim().split(/\s+/)
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : parts[0]?.[1] ?? '')).toUpperCase()
}

/** Character images that failed to load, so we don't retry them on every render. */
const missingImages = new Set<string>()

/**
 * The character's picture when the player picked one and the image exists in public/characters/,
 * otherwise the player's initials on the character's colour (or a colour derived from the name).
 */
export function Avatar({ player, name, className }: { player?: Player; name?: string; className?: string }) {
  const label = player?.name ?? name ?? '?'
  const character = characterById(player?.character)
  const src = character ? characterImage(character.id) : null
  const [failed, setFailed] = useState(() => !src || missingImages.has(src))

  useEffect(() => {
    setFailed(!src || missingImages.has(src))
  }, [src])

  return (
    <span
      className={cn('relative inline-flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full text-xs font-extrabold text-white', className)}
      style={{ background: character?.color ?? AVATAR_COLORS[hash(label) % AVATAR_COLORS.length] }}
      title={character?.name}
      aria-hidden
    >
      {src && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt=""
          className={cn('size-full', character?.custom ? 'object-cover' : 'scale-110 object-contain')}
          onError={() => {
            missingImages.add(src)
            setFailed(true)
          }}
        />
      ) : (
        initials(label)
      )}
    </span>
  )
}

/**
 * The whole character when there's a full-body cutout, otherwise the round avatar.
 * `className` sets the box (height); the figure sits on the bottom edge.
 */
export function Figure({ player, className, avatarClassName }: { player?: Player; className?: string; avatarClassName?: string }) {
  const src = characterFullImage(player?.character)
  if (!src) return <Avatar player={player} className={avatarClassName} />
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={characterById(player?.character)?.name ?? ''}
      className={cn('w-auto max-w-full object-contain object-bottom drop-shadow-[0_6px_10px_rgb(0_0_0/0.25)]', className)}
    />
  )
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative h-6 w-11 shrink-0 rounded-full transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink',
        checked ? 'bg-ink' : 'bg-line',
      )}
    >
      <span className={cn('absolute top-0.5 size-5 rounded-full bg-white shadow transition-all', checked ? 'left-[22px] bg-yellow' : 'left-0.5')} />
    </button>
  )
}

/** Finishing position: 1st gold, 2nd silver, 3rd bronze. */
export function Position({ n, className }: { n: number; className?: string }) {
  const bg = n === 1 ? 'bg-gold' : n === 2 ? 'bg-silver' : n === 3 ? 'bg-bronze' : 'bg-sand'
  return (
    <span className={cn('font-display inline-flex size-7 shrink-0 items-center justify-center rounded-lg text-sm text-ink', bg, className)}>
      {n}
    </span>
  )
}

export function Stepper({
  value, min, max, onChange, label, disabled,
}: { value: number; min: number; max: number; onChange: (n: number) => void; label: string; disabled?: boolean }) {
  return (
    <div className="inline-flex items-center rounded-full bg-sand p-1" role="group" aria-label={label}>
      <button
        type="button"
        className="size-8 rounded-full text-lg font-bold hover:bg-white disabled:opacity-30"
        onClick={() => onChange(value - 1)}
        disabled={disabled || value <= min}
        aria-label={`${label} minder`}
      >
        −
      </button>
      <span className="w-8 text-center font-display text-lg tabular-nums" aria-live="polite">{value}</span>
      <button
        type="button"
        className="size-8 rounded-full text-lg font-bold hover:bg-white disabled:opacity-30"
        onClick={() => onChange(value + 1)}
        disabled={disabled || value >= max}
        aria-label={`${label} meer`}
      >
        +
      </button>
    </div>
  )
}

/** A yes/no question in a modal. */
export function ConfirmDialog({
  title, children, confirmLabel, onConfirm, onClose,
}: { title: string; children: React.ReactNode; confirmLabel: string; onConfirm: () => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    ref.current?.showModal()
  }, [])
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={e => e.target === ref.current && ref.current?.close()}
      className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-3xl bg-white p-6 text-ink shadow-2xl"
    >
      <h2 className="font-display text-2xl">{title}</h2>
      <div className="mt-2 grid gap-2 text-muted">{children}</div>
      <div className="mt-6 flex justify-end gap-2">
        <Button variant="secondary" onClick={() => ref.current?.close()}>Annuleren</Button>
        <Button
          variant="dark"
          onClick={() => {
            onConfirm()
            ref.current?.close()
          }}
        >
          {confirmLabel}
        </Button>
      </div>
    </dialog>
  )
}
