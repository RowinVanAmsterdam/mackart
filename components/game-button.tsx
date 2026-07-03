'use client'

import { cn } from '@/lib/utils'
import { forwardRef } from 'react'

interface GameButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'white' | 'danger' | 'ghost' | 'subtle'
  size?: 'sm' | 'md' | 'lg'
  children: React.ReactNode
}

const variantClasses = {
  primary: 'bg-primary text-primary-foreground font-black game-button',
  white:   'game-button-white font-black',
  danger:  'bg-destructive text-destructive-foreground font-black hover:bg-red-600',
  ghost:   'bg-white/12 text-white font-bold hover:bg-white/20 border border-white/20',
  subtle:  'bg-black/5 text-card-foreground font-bold hover:bg-black/10 border border-black/10',
}

const sizeClasses = {
  sm: 'px-4 py-2 text-sm rounded-xl',
  md: 'px-6 py-3 text-base rounded-2xl',
  lg: 'px-8 py-4 text-lg rounded-2xl',
}

export const GameButton = forwardRef<HTMLButtonElement, GameButtonProps>(
  ({ className, variant = 'primary', size = 'md', children, disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          'inline-flex items-center justify-center gap-2 transition-all duration-150',
          'disabled:opacity-40 disabled:pointer-events-none',
          variantClasses[variant],
          sizeClasses[size],
          className
        )}
        disabled={disabled}
        {...props}
      >
        {children}
      </button>
    )
  }
)

GameButton.displayName = 'GameButton'
