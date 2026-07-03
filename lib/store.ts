import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Tournament, Player, Pool, Race, PoolName, TournamentStage, Character, POINTS_SYSTEM } from './types'

interface TournamentStore {
  tournaments: Tournament[]
  currentTournament: Tournament | null
  
  // Tournament actions
  createTournament: (name: string, date: string) => Tournament
  setCurrentTournament: (id: string | null) => void
  deleteTournament: (id: string) => void
  
  // Player actions
  addPlayer: (player: Omit<Player, 'id' | 'totalPoints'>) => void
  removePlayer: (playerId: string) => void
  updatePlayer: (playerId: string, updates: Partial<Player>) => void
  
  // Pool actions
  assignPlayerToPool: (playerId: string, poolName: PoolName) => void
  autoAssignPools: () => void
  
  // Race actions
  createRace: (poolName: PoolName) => Race
  submitRaceResults: (raceId: string, results: { playerId: string; position: number }[]) => void
  
  // Tournament progression
  advanceToLastChance: () => void
  advanceToSemiFinals: () => void
  advanceToFinal: () => void
  
  // Scoring helpers
  getPlayerStatus: (playerId: string) => 'qualified' | 'last-chance' | 'eliminated' | 'pending'
  getPoolStandings: (poolName: PoolName) => Player[]
}

const generateId = () => Math.random().toString(36).substring(2, 9)

const POINTS_MAP: Record<number, number> = {
  1: 15,
  2: 12,
  3: 10,
  4: 8,
  5: 6,
  6: 5,
  7: 4,
  8: 3,
}

export const useTournamentStore = create<TournamentStore>()(
  persist(
    (set, get) => ({
      tournaments: [],
      currentTournament: null,
      
      createTournament: (name, date) => {
        const tournament: Tournament = {
          id: generateId(),
          name,
          date,
          stage: 'pools',
          pools: [
            { name: 'A', players: [], races: [] },
            { name: 'B', players: [], races: [] },
            { name: 'C', players: [], races: [] },
            { name: 'D', players: [], races: [] },
          ],
          players: [],
        }
        
        set(state => ({
          tournaments: [...state.tournaments, tournament],
          currentTournament: tournament,
        }))
        
        return tournament
      },
      
      setCurrentTournament: (id) => {
        if (!id) {
          set({ currentTournament: null })
          return
        }
        const tournament = get().tournaments.find(t => t.id === id)
        set({ currentTournament: tournament || null })
      },
      
      deleteTournament: (id) => {
        set(state => ({
          tournaments: state.tournaments.filter(t => t.id !== id),
          currentTournament: state.currentTournament?.id === id ? null : state.currentTournament,
        }))
      },
      
      addPlayer: (playerData) => {
        const player: Player = {
          ...playerData,
          id: generateId(),
          totalPoints: 0,
        }
        
        set(state => {
          if (!state.currentTournament) return state
          
          const updatedTournament = {
            ...state.currentTournament,
            players: [...state.currentTournament.players, player],
          }
          
          return {
            currentTournament: updatedTournament,
            tournaments: state.tournaments.map(t =>
              t.id === updatedTournament.id ? updatedTournament : t
            ),
          }
        })
      },
      
      removePlayer: (playerId) => {
        set(state => {
          if (!state.currentTournament) return state
          
          const updatedTournament = {
            ...state.currentTournament,
            players: state.currentTournament.players.filter(p => p.id !== playerId),
            pools: state.currentTournament.pools.map(pool => ({
              ...pool,
              players: pool.players.filter(p => p.id !== playerId),
            })),
          }
          
          return {
            currentTournament: updatedTournament,
            tournaments: state.tournaments.map(t =>
              t.id === updatedTournament.id ? updatedTournament : t
            ),
          }
        })
      },
      
      updatePlayer: (playerId, updates) => {
        set(state => {
          if (!state.currentTournament) return state
          
          const updatedTournament = {
            ...state.currentTournament,
            players: state.currentTournament.players.map(p =>
              p.id === playerId ? { ...p, ...updates } : p
            ),
            pools: state.currentTournament.pools.map(pool => ({
              ...pool,
              players: pool.players.map(p =>
                p.id === playerId ? { ...p, ...updates } : p
              ),
            })),
          }
          
          return {
            currentTournament: updatedTournament,
            tournaments: state.tournaments.map(t =>
              t.id === updatedTournament.id ? updatedTournament : t
            ),
          }
        })
      },
      
      assignPlayerToPool: (playerId, poolName) => {
        set(state => {
          if (!state.currentTournament) return state
          
          const player = state.currentTournament.players.find(p => p.id === playerId)
          if (!player) return state
          
          // Remove player from all pools first
          const updatedPools = state.currentTournament.pools.map(pool => ({
            ...pool,
            players: pool.players.filter(p => p.id !== playerId),
          }))
          
          // Add to new pool
          const targetPoolIndex = updatedPools.findIndex(p => p.name === poolName)
          if (targetPoolIndex !== -1) {
            updatedPools[targetPoolIndex] = {
              ...updatedPools[targetPoolIndex],
              players: [...updatedPools[targetPoolIndex].players, player],
            }
          }
          
          const updatedTournament = {
            ...state.currentTournament,
            pools: updatedPools,
          }
          
          return {
            currentTournament: updatedTournament,
            tournaments: state.tournaments.map(t =>
              t.id === updatedTournament.id ? updatedTournament : t
            ),
          }
        })
      },
      
      autoAssignPools: () => {
        set(state => {
          if (!state.currentTournament) return state
          
          const players = [...state.currentTournament.players]
          // Shuffle players
          for (let i = players.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1))
            ;[players[i], players[j]] = [players[j], players[i]]
          }
          
          const pools: Pool[] = [
            { name: 'A', players: [], races: [] },
            { name: 'B', players: [], races: [] },
            { name: 'C', players: [], races: [] },
            { name: 'D', players: [], races: [] },
          ]
          
          players.forEach((player, index) => {
            const poolIndex = index % 4
            pools[poolIndex].players.push(player)
          })
          
          const updatedTournament = {
            ...state.currentTournament,
            pools,
          }
          
          return {
            currentTournament: updatedTournament,
            tournaments: state.tournaments.map(t =>
              t.id === updatedTournament.id ? updatedTournament : t
            ),
          }
        })
      },
      
      createRace: (poolName) => {
        const race: Race = {
          id: generateId(),
          poolName,
          stage: 'pools',
          results: [],
          completed: false,
        }
        
        set(state => {
          if (!state.currentTournament) return state
          
          const updatedPools = state.currentTournament.pools.map(pool =>
            pool.name === poolName
              ? { ...pool, races: [...pool.races, race] }
              : pool
          )
          
          const updatedTournament = {
            ...state.currentTournament,
            pools: updatedPools,
          }
          
          return {
            currentTournament: updatedTournament,
            tournaments: state.tournaments.map(t =>
              t.id === updatedTournament.id ? updatedTournament : t
            ),
          }
        })
        
        return race
      },
      
      submitRaceResults: (raceId, results) => {
        set(state => {
          if (!state.currentTournament) return state
          
          const raceResults = results.map(r => ({
            ...r,
            points: POINTS_MAP[r.position] || 0,
          }))
          
          // Update player total points
          const updatedPlayers = state.currentTournament.players.map(player => {
            const result = raceResults.find(r => r.playerId === player.id)
            if (result) {
              return { ...player, totalPoints: player.totalPoints + result.points }
            }
            return player
          })
          
          // Update race in pools
          const updatedPools = state.currentTournament.pools.map(pool => ({
            ...pool,
            races: pool.races.map(race =>
              race.id === raceId
                ? { ...race, results: raceResults, completed: true }
                : race
            ),
            players: pool.players.map(p => {
              const updated = updatedPlayers.find(up => up.id === p.id)
              return updated || p
            }),
          }))
          
          const updatedTournament = {
            ...state.currentTournament,
            players: updatedPlayers,
            pools: updatedPools,
          }
          
          return {
            currentTournament: updatedTournament,
            tournaments: state.tournaments.map(t =>
              t.id === updatedTournament.id ? updatedTournament : t
            ),
          }
        })
      },
      
      advanceToLastChance: () => {
        set(state => {
          if (!state.currentTournament) return state
          
          const lastChanceRace: Race = {
            id: generateId(),
            stage: 'last-chance',
            results: [],
            completed: false,
          }
          
          const updatedTournament = {
            ...state.currentTournament,
            stage: 'last-chance' as TournamentStage,
            lastChanceRace,
          }
          
          return {
            currentTournament: updatedTournament,
            tournaments: state.tournaments.map(t =>
              t.id === updatedTournament.id ? updatedTournament : t
            ),
          }
        })
      },
      
      advanceToSemiFinals: () => {
        set(state => {
          if (!state.currentTournament) return state
          
          const semiFinals: Race[] = [
            { id: generateId(), stage: 'semi-finals', results: [], completed: false },
            { id: generateId(), stage: 'semi-finals', results: [], completed: false },
          ]
          
          const updatedTournament = {
            ...state.currentTournament,
            stage: 'semi-finals' as TournamentStage,
            semiFinals,
          }
          
          return {
            currentTournament: updatedTournament,
            tournaments: state.tournaments.map(t =>
              t.id === updatedTournament.id ? updatedTournament : t
            ),
          }
        })
      },
      
      advanceToFinal: () => {
        set(state => {
          if (!state.currentTournament) return state
          
          const final: Race = {
            id: generateId(),
            stage: 'final',
            results: [],
            completed: false,
          }
          
          const updatedTournament = {
            ...state.currentTournament,
            stage: 'final' as TournamentStage,
            final,
          }
          
          return {
            currentTournament: updatedTournament,
            tournaments: state.tournaments.map(t =>
              t.id === updatedTournament.id ? updatedTournament : t
            ),
          }
        })
      },
      
      getPlayerStatus: (playerId) => {
        const state = get()
        if (!state.currentTournament) return 'pending'
        
        const pool = state.currentTournament.pools.find(p =>
          p.players.some(player => player.id === playerId)
        )
        
        if (!pool || pool.races.length === 0) return 'pending'
        
        // Sort players in pool by total points
        const sortedPlayers = [...pool.players].sort((a, b) => b.totalPoints - a.totalPoints)
        const playerIndex = sortedPlayers.findIndex(p => p.id === playerId)
        
        if (playerIndex < 2) return 'qualified'
        if (playerIndex < 4) return 'last-chance'
        return 'eliminated'
      },
      
      getPoolStandings: (poolName) => {
        const state = get()
        if (!state.currentTournament) return []
        
        const pool = state.currentTournament.pools.find(p => p.name === poolName)
        if (!pool) return []
        
        return [...pool.players].sort((a, b) => b.totalPoints - a.totalPoints)
      },
    }),
    {
      name: 'mackart-tournament-storage',
    }
  )
)
