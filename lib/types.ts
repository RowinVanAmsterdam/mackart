export type Character = 
  | 'mario'
  | 'luigi'
  | 'peach'
  | 'yoshi'
  | 'toad'
  | 'bowser'
  | 'donkey-kong'
  | 'wario'
  | 'waluigi'
  | 'daisy'
  | 'rosalina'
  | 'koopa'
  | 'shy-guy'
  | 'lakitu'
  | 'toadette'
  | 'dry-bones'

export interface Player {
  id: string
  name: string
  department?: string
  character: Character
  totalPoints: number
}

export type PoolName = 'A' | 'B' | 'C' | 'D'

export interface Pool {
  name: PoolName
  players: Player[]
  races: Race[]
}

export interface Race {
  id: string
  poolName?: PoolName
  stage: TournamentStage
  results: RaceResult[]
  completed: boolean
}

export interface RaceResult {
  playerId: string
  position: number
  points: number
}

export type TournamentStage = 
  | 'pools'
  | 'last-chance'
  | 'semi-finals'
  | 'final'

export type PlayerStatus = 'qualified' | 'last-chance' | 'eliminated' | 'pending'

export interface Tournament {
  id: string
  name: string
  date: string
  stage: TournamentStage
  pools: Pool[]
  lastChanceRace?: Race
  semiFinals?: Race[]
  final?: Race
  players: Player[]
}

// Mario Kart scoring system
export const POINTS_SYSTEM: Record<number, number> = {
  1: 15,
  2: 12,
  3: 10,
  4: 8,
  5: 6,
  6: 5,
  7: 4,
  8: 3,
}

export const CHARACTER_INFO: Record<Character, { name: string; color: string; emoji: string }> = {
  'mario': { name: 'Mario', color: '#E52521', emoji: '🔴' },
  'luigi': { name: 'Luigi', color: '#4CAF50', emoji: '🟢' },
  'peach': { name: 'Peach', color: '#FFB7C5', emoji: '🩷' },
  'yoshi': { name: 'Yoshi', color: '#7CB342', emoji: '🦎' },
  'toad': { name: 'Toad', color: '#2196F3', emoji: '🍄' },
  'bowser': { name: 'Bowser', color: '#FF9800', emoji: '🐢' },
  'donkey-kong': { name: 'Donkey Kong', color: '#8D6E63', emoji: '🦍' },
  'wario': { name: 'Wario', color: '#FDD835', emoji: '💛' },
  'waluigi': { name: 'Waluigi', color: '#7B1FA2', emoji: '💜' },
  'daisy': { name: 'Daisy', color: '#FF9800', emoji: '🧡' },
  'rosalina': { name: 'Rosalina', color: '#81D4FA', emoji: '💫' },
  'koopa': { name: 'Koopa', color: '#4CAF50', emoji: '🐚' },
  'shy-guy': { name: 'Shy Guy', color: '#F44336', emoji: '👺' },
  'lakitu': { name: 'Lakitu', color: '#FFEB3B', emoji: '☁️' },
  'toadette': { name: 'Toadette', color: '#E91E63', emoji: '🎀' },
  'dry-bones': { name: 'Dry Bones', color: '#ECEFF1', emoji: '💀' },
}

export const POOL_COLORS: Record<PoolName, string> = {
  'A': '#E53935', // Red
  'B': '#43A047', // Green  
  'C': '#8E24AA', // Purple
  'D': '#FB8C00', // Orange
}
