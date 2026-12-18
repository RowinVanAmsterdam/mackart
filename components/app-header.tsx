'use client'

import { Logo } from './ui'

/**
 * The header of the working pages (a tournament, the tournament list):
 * logo, a divider, the page title, then that page's buttons on the right.
 */
export function AppHeader({ title, actions, below }: { title: React.ReactNode; actions?: React.ReactNode; below?: React.ReactNode }) {
  return (
    <header className="sticky top-0 z-10 border-b border-line bg-paper/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-6 py-3">
        <Logo className="text-[15px]" />
        <span className="h-6 w-px bg-line" aria-hidden />
        <div className="flex min-w-0 flex-1 items-center">{title}</div>
        {actions}
      </div>
      {below && <div className="mx-auto max-w-7xl px-6 pb-3">{below}</div>}
    </header>
  )
}
