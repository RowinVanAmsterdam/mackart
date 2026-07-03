'use client'

import { cn } from '@/lib/utils'
import { CHARACTER_INFO, type Character } from '@/lib/types'

interface CharacterAvatarProps {
  character: Character
  size?: 'sm' | 'md' | 'lg' | 'xl'
  selected?: boolean
  onClick?: () => void
  showName?: boolean
  className?: string
}

const sizeClasses = {
  sm: 'w-8 h-8 text-lg',
  md: 'w-12 h-12 text-2xl',
  lg: 'w-16 h-16 text-3xl',
  xl: 'w-20 h-20 text-4xl',
}

const nameSizeClasses = {
  sm: 'text-xs',
  md: 'text-sm',
  lg: 'text-base',
  xl: 'text-lg',
}

export function CharacterAvatar({ 
  character, 
  size = 'md', 
  selected = false,
  onClick,
  showName = false,
  className,
}: CharacterAvatarProps) {
  const info = CHARACTER_INFO[character]
  
  return (
    <div className={cn('flex flex-col items-center gap-1', className)}>
      <button
        type="button"
        onClick={onClick}
        disabled={!onClick}
        className={cn(
          'rounded-full flex items-center justify-center transition-all duration-200',
          'border-2 shadow-md',
          sizeClasses[size],
          onClick && 'cursor-pointer hover:scale-105 active:scale-95',
          !onClick && 'cursor-default',
          selected 
            ? 'border-primary ring-2 ring-primary/40 scale-105' 
            : 'border-white/20 hover:border-white/40'
        )}
        style={{ 
          backgroundColor: info.color,
          boxShadow: selected 
            ? `0 0 15px ${info.color}60` 
            : undefined
        }}
      >
        <span className="drop-shadow-md">{info.emoji}</span>
      </button>
      {showName && (
        <span className={cn(
          'font-bold text-foreground/90',
          nameSizeClasses[size]
        )}>
          {info.name}
        </span>
      )}
    </div>
  )
}

interface CharacterSelectProps {
  value: Character | null
  onChange: (character: Character) => void
  className?: string
}

const CHARACTERS: Character[] = [
  'mario', 'luigi', 'peach', 'yoshi', 'toad', 'bowser',
  'donkey-kong', 'wario', 'waluigi', 'daisy', 'rosalina', 
  'koopa', 'shy-guy', 'lakitu', 'toadette', 'dry-bones'
]

export function CharacterSelect({ value, onChange, className }: CharacterSelectProps) {
  return (
    <div className={cn(
      'grid grid-cols-4 sm:grid-cols-8 gap-3 p-4 rounded-2xl bg-card/50 backdrop-blur-sm',
      className
    )}>
      {CHARACTERS.map((character) => (
        <CharacterAvatar
          key={character}
          character={character}
          size="md"
          selected={value === character}
          onClick={() => onChange(character)}
          showName={false}
        />
      ))}
    </div>
  )
}
