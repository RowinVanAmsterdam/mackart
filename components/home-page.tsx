'use client'

import { useState } from 'react'
import { Plus, Trophy, Flag } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Header } from './header'
import { GameButton } from './game-button'
import { TournamentCard } from './tournament-card'
import { CreateTournamentModal } from './create-tournament-modal'
import { useTournamentStore } from '@/lib/store'

interface HomePageProps {
  onSelectTournament: (id: string) => void
}

export function HomePage({ onSelectTournament }: HomePageProps) {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const { tournaments, deleteTournament, setCurrentTournament } = useTournamentStore()

  const handleSelectTournament = (id: string) => {
    setCurrentTournament(id)
    onSelectTournament(id)
  }

  return (
    <div className="min-h-screen">
      <Header />

      <main className="max-w-6xl mx-auto px-4 py-8">

        {/* ── Hero ─────────────────────────────────────── */}
        <div className="text-center mb-12 animate-fade-up">
          {/* Floating trophy icon */}
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-primary shadow-lg mb-6 animate-float">
            <Trophy className="w-10 h-10 text-primary-foreground" />
          </div>

          <h1 className="text-5xl md:text-7xl font-black text-white mb-3 tracking-tight text-balance">
            Mackart
          </h1>
          <p className="text-lg text-white/70 font-semibold max-w-xl mx-auto mb-8 text-balance">
            Your Mario Kart tournament companion. Create pools, race, and crown champions!
          </p>

          <GameButton
            onClick={() => setIsCreateModalOpen(true)}
            variant="primary"
            size="lg"
            className="animate-glow"
          >
            <Plus className="w-5 h-5" />
            Start New Tournament
          </GameButton>
        </div>

        {/* ── Tournaments List ─────────────────────────── */}
        {tournaments.length > 0 && (
          <section className="mb-12">
            <h2 className="section-header text-xl font-black text-white mb-5">
              Your Tournaments
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {tournaments.map((tournament) => (
                <TournamentCard
                  key={tournament.id}
                  tournament={tournament}
                  onSelect={() => handleSelectTournament(tournament.id)}
                  onDelete={() => deleteTournament(tournament.id)}
                />
              ))}
            </div>
          </section>
        )}

        {/* ── Empty State ──────────────────────────────── */}
        {tournaments.length === 0 && (
          <section className="text-center py-12">
            <div className="w-24 h-24 mx-auto mb-5 rounded-full bg-white/10 flex items-center justify-center">
              <Flag className="w-12 h-12 text-white/40" />
            </div>
            <h3 className="text-lg font-bold text-white/80 mb-2">No tournaments yet</h3>
            <p className="text-white/50 text-sm">Create your first tournament to get started!</p>
          </section>
        )}

        {/* ── Feature Cards ────────────────────────────── */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
          <FeatureCard
            icon="🏁"
            title="Pool Racing"
            description="Organize players into pools and track race results with drag-and-drop ease"
          />
          <FeatureCard
            icon="⚡"
            title="Last Chance"
            description="Give 3rd and 4th place finishers one more shot at glory"
          />
          <FeatureCard
            icon="👑"
            title="Grand Final"
            description="Advance through semi-finals to the ultimate championship showdown"
          />
        </section>
      </main>

      <CreateTournamentModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />
    </div>
  )
}

interface FeatureCardProps {
  icon: string
  title: string
  description: string
}

function FeatureCard({ icon, title, description }: FeatureCardProps) {
  return (
    <div className={cn(
      'mk-panel-glass p-6 rounded-2xl text-center transition-all duration-200',
      'hover:-translate-y-1'
    )}>
      <div className="text-4xl mb-3">{icon}</div>
      <h3 className="font-black text-base text-white mb-1.5">{title}</h3>
      <p className="text-white/60 text-sm leading-relaxed">{description}</p>
    </div>
  )
}
