export interface Player {
  id: string
  name: string
  company?: string
  department?: string
  /** Mario Kart 8 Deluxe character id, see lib/characters.ts. */
  character?: string
}

export interface Pool {
  id: string
  /** Display name: 'A', 'B', 'C', … */
  name: string
  playerIds: string[]
  /** Decided ties: tied players in the order the organiser chose (a play-off race, a coin, …). */
  tiebreak?: string[]
}

/** Knockout stages, in the order they can occur. Which ones a tournament uses depends on its size. */
export type Stage = 'pools' | 'last-chance' | 'last-chance-final' | 'semi-final' | 'final'

/**
 * One cup: a Grand Prix of 4 races on one Switch. We store the cup's final scores as the game
 * shows them, and the finishing order that follows from them.
 */
export interface Race {
  id: string
  stage: Stage
  /** Pool races only. */
  poolId?: string
  /** Pool cups: which cup of the pool this is (1-based). Other stages: heat number (1-based). */
  number: number
  /** At most 4 players: one Switch, split screen. */
  playerIds: string[]
  /** How many players go through to the next stage. Pool cups and the final have none. */
  advance?: number
  /** Finishing order (player ids, winner first), or null while not raced. Follows from `scores`. */
  result: string[] | null
  /** Cup score per player id, as the game shows it at the end of the cup. Null while not raced. */
  scores: Record<string, number> | null
  /** The Switch this race is (or was) played on, 1-based. */
  switchNo: number | null
}

export interface Settings {
  /** Number of Switches that run races at the same time. */
  switches: number
  /** Number of cups every pool plays. Scores add up. */
  cupsPerPool: number
  /**
   * Manual choices for which specials (our own characters) can be picked in this tournament.
   * A special without an entry follows the default rule, see `isSpecialVisible` in lib/characters.ts.
   */
  specials?: Record<string, boolean>
}

export type Status = 'setup' | 'running' | 'done'

export interface Tournament {
  id: string
  name: string
  createdAt: string
  status: Status
  settings: Settings
  players: Player[]
  /** Drawn during setup, fixed once the tournament starts. */
  pools: Pool[]
  races: Race[]
  /** The stage being played. Null during setup. */
  stage: Stage | null
}

export const MAX_PLAYERS_PER_RACE = 4
export const MIN_PLAYERS = 2
export const MAX_PLAYERS = 32

/** Highest possible cup score: 4 races, 15 points for a win. */
export const MAX_CUP_SCORE = 60
