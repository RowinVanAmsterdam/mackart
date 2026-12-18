import type { Plan } from './tournament'
import type { Player, Race, Stage, Tournament } from './types'

export const STAGE_LABEL: Record<Stage, string> = {
  pools: 'Pools',
  'last-chance': 'Last chance',
  'last-chance-final': 'Last chance-finale',
  'semi-final': 'Halve finale',
  final: 'Finale',
}

/** Distinct, vivid colours that sit well next to Macaw yellow and ink. */
const POOL_COLORS = ['#e5484d', '#3e63dd', '#30a46c', '#8e4ec6', '#f76b15', '#12a594', '#d6409f', '#ad7f58']

export function poolColor(t: Tournament, poolId?: string): string {
  const i = t.pools.findIndex(p => p.id === poolId)
  return i >= 0 ? POOL_COLORS[i % POOL_COLORS.length] : '#1c1c1c'
}

export function raceLabel(t: Tournament, race: Race): string {
  switch (race.stage) {
    case 'pools': {
      const pool = `Pool ${t.pools.find(p => p.id === race.poolId)?.name ?? '?'}`
      return t.settings.cupsPerPool > 1 ? `${pool} · cup ${race.number}` : pool
    }
    case 'last-chance':
      return `Last chance · heat ${race.number}`
    case 'last-chance-final':
      return 'Last chance-finale'
    case 'semi-final':
      return `Halve finale ${race.number}`
    case 'final':
      return 'Finale'
  }
}

export function getPlayer(t: Tournament, id: string): Player | undefined {
  return t.players.find(p => p.id === id)
}

export function playerName(t: Tournament, id: string): string {
  return getPlayer(t, id)?.name ?? '?'
}

/** "Macaw · Data", or empty. */
export function playerTeam(p?: Player): string {
  return [p?.company, p?.department].filter(Boolean).join(' · ')
}

/** One line per stage, explaining the format for this many players. */
export function describePlan(plan: Plan, cupsPerPool: number, n: number): string[] {
  if (plan.stages[0] === 'final') return [`Met ${n} spelers is het één cup: meteen de finale.`]
  const sizes = [...new Set(plan.poolSizes)].sort((a, b) => b - a)
  const lines = [
    `${plan.poolSizes.length} pools van ${sizes.join(' of ')} spelers, elk ${cupsPerPool} ${cupsPerPool === 1 ? 'cup' : 'cups (scores tellen op)'}.`,
    `De ${plan.direct} poolwinnaars gaan direct door.`,
  ]
  if (plan.stages.includes('last-chance')) {
    const heats = plan.lastChanceHeats.length
    const perHeat = [...new Set(plan.lastChanceAdvance)]
    lines.push(
      `Last chance: de nummers 2 en 3 (${plan.lastChancePlayers} spelers) in ${heats} ${heats === 1 ? 'heat' : 'heats'}` +
        (plan.stages.includes('last-chance-final')
          ? `; de heatwinnaars rijden een finale om ${plan.lastChanceSpots} ${plan.lastChanceSpots === 1 ? 'plek' : 'plekken'}.`
          : `; per heat ${perHeat.join(' of ')} door.`),
    )
  }
  lines.push(
    plan.knockoutSize === 8
      ? 'Twee halve finales van 4, de top 2 gaat naar de finale van 4.'
      : 'De laatste 4 rijden de finale.',
  )
  return lines
}
