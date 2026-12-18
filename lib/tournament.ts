/**
 * Tournament rules. Pure functions only: every function takes a tournament and returns
 * data or a new tournament, so the store stays thin and the rules can be tested on their own.
 *
 * Everything is played as cups: a Grand Prix of 4 races, at most 4 players, one Switch in split
 * screen. The organiser enters each player's cup score as the game shows it; the order follows.
 * (In code a cup is a `Race`.)
 *
 * 1. Pools of 3–4 players. Every pool plays `cupsPerPool` cups with all its players; scores add up.
 * 2. Pool winners go straight to the knockout.
 * 3. Last chance: numbers 2 and 3 of every pool race in heats for the remaining knockout spots.
 *    When there are fewer spots than heats, the heat winners race a last-chance final.
 * 4. Knockout of 8 (two semi-finals of 4, top 2 through) or, for small groups, of 4 (final only).
 */
import { MAX_CUP_SCORE, type Player, type Pool, type Race, type Stage, type Tournament } from './types.ts'

const MAX_PER_RACE = 4
const POOL_NAMES = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

// ── Helpers ──────────────────────────────────────────────────────────────

export function makeId(): string {
  return Math.random().toString(36).slice(2, 10)
}

export function shuffle<T>(items: T[], random: () => number = Math.random): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/** Deal items over groups in snake order (1-2-3-3-2-1-…), so strong seeds spread evenly. */
export function snake<T>(items: T[], groups: number): T[][] {
  const out: T[][] = Array.from({ length: groups }, () => [])
  items.forEach((item, i) => {
    const round = Math.floor(i / groups)
    const pos = i % groups
    out[round % 2 === 0 ? pos : groups - 1 - pos].push(item)
  })
  return out
}

// ── Cup scores ───────────────────────────────────────────────────────────

export type Scores = Record<string, number>

/** A whole number from 0 up to the highest cup score. */
export function isValidScore(n: unknown): n is number {
  return typeof n === 'number' && Number.isInteger(n) && n >= 0 && n <= MAX_CUP_SCORE
}

/** Every player of the race has a valid score. */
export function hasAllScores(race: Pick<Race, 'playerIds'>, scores: Partial<Scores>): scores is Scores {
  return race.playerIds.every(id => isValidScore(scores[id]))
}

/**
 * Finishing order from cup scores: highest first. Players on the same score keep the order in
 * `tiebreak` (who the game put higher, a play-off, the lot); without one, the order of the race.
 */
export function rankByScore(playerIds: string[], scores: Scores, tiebreak: string[] = []): string[] {
  const rank = (id: string) => {
    const i = tiebreak.indexOf(id)
    return i >= 0 ? i : tiebreak.length + playerIds.indexOf(id)
  }
  return [...playerIds].sort((a, b) => scores[b] - scores[a] || rank(a) - rank(b))
}

export interface ScoreTie {
  /** Players on the same score, in their current order. */
  playerIds: string[]
  /** Finishing position (0-based) of the first of them. */
  rank: number
  /** Their order decides something in this cup: who goes through, or a place in the final. */
  matters: boolean
}

/**
 * Groups of players on the same score in one cup. In the pools the order inside a cup doesn't
 * matter (totals count, see `poolTies`); in a heat it matters across the line of who goes through;
 * in the final every place counts.
 */
export function scoreTies(race: Pick<Race, 'stage' | 'playerIds' | 'advance'>, scores: Scores, tiebreak: string[] = []): ScoreTie[] {
  const order = rankByScore(race.playerIds, scores, tiebreak)
  const ties: ScoreTie[] = []
  for (let i = 0; i < order.length; ) {
    let j = i + 1
    while (j < order.length && scores[order[j]] === scores[order[i]]) j++
    if (j - i > 1) {
      const matters =
        race.stage === 'final' ? true
        : race.advance !== undefined ? i < race.advance && j > race.advance
        : false
      ties.push({ playerIds: order.slice(i, j), rank: i, matters })
    }
    i = j
  }
  return ties
}

/**
 * Place to show for a player in a cup. Equal scores share a place, unless their order decided
 * something (see `scoreTies`): then the decided order shows.
 */
export function sharedPlace(race: Pick<Race, 'stage' | 'playerIds' | 'advance' | 'result' | 'scores'>, playerId: string): number {
  const { scores, result } = race
  if (!scores || !result) return 0
  const decided = scoreTies(race, scores, result).some(tie => tie.matters && tie.playerIds.includes(playerId))
  return decided ? result.indexOf(playerId) + 1 : 1 + result.filter(id => scores[id] > scores[playerId]).length
}

// ── Plan: which stages a tournament of this size has ────────────────────────

export interface Plan {
  poolSizes: number[]
  /** Players in the first knockout round: 8 (semi-finals) or 4 (straight to the final). */
  knockoutSize: number
  /** Pool winners. */
  direct: number
  /** Knockout spots left for the last chance. */
  lastChanceSpots: number
  /** Players in the last chance (numbers 2 and 3 of every pool). */
  lastChancePlayers: number
  /** Heat sizes of the last chance. */
  lastChanceHeats: number[]
  /** Per heat: how many players go through. */
  lastChanceAdvance: number[]
  stages: Stage[]
}

export function poolSizesFor(playerCount: number): number[] {
  if (playerCount <= MAX_PER_RACE) return []
  const pools = Math.ceil(playerCount / MAX_PER_RACE)
  return Array.from({ length: pools }, (_, i) => Math.floor(playerCount / pools) + (i < playerCount % pools ? 1 : 0))
}

export function planFor(poolSizes: number[]): Plan {
  const playerCount = poolSizes.reduce((a, b) => a + b, 0)

  // Four players or fewer: one race decides it.
  if (poolSizes.length === 0) {
    return {
      poolSizes, knockoutSize: playerCount, direct: playerCount,
      lastChanceSpots: 0, lastChancePlayers: 0, lastChanceHeats: [], lastChanceAdvance: [],
      stages: ['final'],
    }
  }

  const knockoutSize = playerCount >= 13 ? 8 : 4
  const direct = poolSizes.length
  const lastChancePlayers = poolSizes.reduce((sum, size) => sum + Math.min(size - 1, 2), 0)
  const lastChanceSpots = Math.max(0, knockoutSize - direct)
  const knockout: Stage[] = knockoutSize === 8 ? ['semi-final', 'final'] : ['final']

  if (lastChanceSpots === 0 || lastChanceSpots >= lastChancePlayers) {
    // No last chance needed (or everyone left goes through anyway).
    return {
      poolSizes, knockoutSize, direct,
      lastChanceSpots: 0, lastChancePlayers: 0, lastChanceHeats: [], lastChanceAdvance: [],
      stages: ['pools', ...knockout],
    }
  }

  const heatCount = Math.ceil(lastChancePlayers / MAX_PER_RACE)
  const lastChanceHeats = snake(Array.from({ length: lastChancePlayers }, (_, i) => i), heatCount).map(h => h.length)

  if (lastChanceSpots < heatCount) {
    // Fewer spots than heats: heat winners race a last-chance final.
    return {
      poolSizes, knockoutSize, direct, lastChanceSpots, lastChancePlayers, lastChanceHeats,
      lastChanceAdvance: lastChanceHeats.map(() => 1),
      stages: ['pools', 'last-chance', 'last-chance-final', ...knockout],
    }
  }

  // Spread the spots over the heats; bigger heats get the remainder first.
  const base = Math.floor(lastChanceSpots / heatCount)
  let rest = lastChanceSpots - base * heatCount
  const lastChanceAdvance = lastChanceHeats.map(() => base)
  lastChanceHeats
    .map((size, i) => ({ size, i }))
    .sort((a, b) => b.size - a.size)
    .forEach(({ i }) => { if (rest > 0) { lastChanceAdvance[i]++; rest-- } })

  return {
    poolSizes, knockoutSize, direct, lastChanceSpots, lastChancePlayers, lastChanceHeats, lastChanceAdvance,
    stages: ['pools', 'last-chance', ...knockout],
  }
}

export function planOf(t: Tournament): Plan {
  return planFor(t.pools.map(p => p.playerIds.length))
}

/** The plan as it will be: the drawn pools if there are any, otherwise the default draw. */
export function previewPlan(t: Tournament): Plan {
  if (t.status !== 'setup') return planOf(t)
  return planFor(t.pools.length ? t.pools.map(p => p.playerIds.length) : poolSizesFor(t.players.length))
}

// ── Pools ───────────────────────────────────────────────────────────────

export function drawPools(players: Player[], random: () => number = Math.random): Pool[] {
  const sizes = poolSizesFor(players.length)
  if (sizes.length === 0) return []
  const groups = snake(shuffle(players.map(p => p.id), random), sizes.length)
  return groups.map((playerIds, i) => ({ id: makeId(), name: POOL_NAMES[i], playerIds }))
}

export interface StandingRow {
  playerId: string
  /** Cup scores added up. */
  points: number
  cupsPlayed: number
}

const isTied = (a: StandingRow, b: StandingRow) => a.points === b.points

/**
 * Pool standings: total cup score, then the organiser's decision for players that are level
 * (see `poolTies`), then pool order.
 */
export function poolStandings(t: Tournament, poolId: string): StandingRow[] {
  const pool = t.pools.find(p => p.id === poolId)
  if (!pool) return []
  const rows = new Map<string, StandingRow>(
    pool.playerIds.map(id => [id, { playerId: id, points: 0, cupsPlayed: 0 }]),
  )
  for (const race of t.races) {
    if (race.poolId !== poolId || !race.scores) continue
    for (const [id, score] of Object.entries(race.scores)) {
      const row = rows.get(id)
      if (!row) continue
      row.points += score
      row.cupsPlayed++
    }
  }
  const order = pool.playerIds
  const decided = pool.tiebreak ?? []
  return [...rows.values()].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points
    const da = decided.indexOf(a.playerId)
    const db = decided.indexOf(b.playerId)
    if (da >= 0 && db >= 0) return da - db
    return order.indexOf(a.playerId) - order.indexOf(b.playerId)
  })
}

export interface Tie {
  poolId: string
  /** Level players, in their current order. */
  playerIds: string[]
  /** Rank (0-based) of the first of them. */
  rank: number
  /** The organiser has put them in order. */
  decided: boolean
  /** The order decides something: who goes through, who goes to the last chance, who is out. */
  matters: boolean
}

/** Groups of players on the same total score, after at least one cup. */
export function poolTies(t: Tournament, poolId: string): Tie[] {
  const pool = t.pools.find(p => p.id === poolId)
  const rows = poolStandings(t, poolId)
  if (!pool || rows.every(r => r.cupsPlayed === 0)) return []
  const plan = planOf(t)
  const ties: Tie[] = []
  for (let i = 0; i < rows.length; ) {
    let j = i + 1
    while (j < rows.length && isTied(rows[i], rows[j])) j++
    if (j - i > 1) {
      const playerIds = rows.slice(i, j).map(r => r.playerId)
      const zones = new Set(Array.from({ length: j - i }, (_, k) => poolZone(plan, i + k)))
      ties.push({
        poolId,
        playerIds,
        rank: i,
        decided: playerIds.every(id => pool.tiebreak?.includes(id)),
        matters: zones.size > 1,
      })
    }
    i = j
  }
  return ties
}

/** Ties that decide something and still need the organiser. */
export function openTies(t: Tournament): Tie[] {
  return t.pools.flatMap(p => poolTies(t, p.id)).filter(tie => tie.matters && !tie.decided)
}

/** Put level players in order. Only while the pools are being played. */
export function decideTie(t: Tournament, poolId: string, order: string[]): Tournament {
  if (t.status !== 'running' || t.stage !== 'pools') return t
  return {
    ...t,
    pools: t.pools.map(p =>
      p.id === poolId ? { ...p, tiebreak: [...(p.tiebreak ?? []).filter(id => !order.includes(id)), ...order] } : p,
    ),
  }
}

export type PoolZone = 'through' | 'last-chance' | 'out'

/** What a pool rank means for the next stage (rank is 0-based). */
export function poolZone(plan: Plan, rank: number): PoolZone {
  if (rank === 0) return 'through'
  if (rank > 2) return 'out'
  if (plan.stages.includes('last-chance')) return 'last-chance'
  // No last chance: either every candidate fits in the knockout, or there is no room left.
  return plan.knockoutSize > plan.direct ? 'through' : 'out'
}

function poolPoints(t: Tournament, playerId: string): number {
  const pool = t.pools.find(p => p.playerIds.includes(playerId))
  return pool ? poolStandings(t, pool.id).find(r => r.playerId === playerId)?.points ?? 0 : 0
}

/** Pool winners, best first. */
export function poolWinners(t: Tournament): string[] {
  return t.pools
    .map(p => poolStandings(t, p.id)[0]?.playerId)
    .filter((id): id is string => !!id)
    .sort((a, b) => poolPoints(t, b) - poolPoints(t, a))
}

/** Numbers 2 and 3 of every pool: all 2s first (best first), then all 3s. */
export function lastChanceCandidates(t: Tournament): string[] {
  const tiers: string[][] = [[], []]
  for (const pool of t.pools) {
    const standings = poolStandings(t, pool.id)
    standings.slice(1, 3).forEach((row, i) => tiers[i].push(row.playerId))
  }
  return tiers.flatMap(tier => tier.sort((a, b) => poolPoints(t, b) - poolPoints(t, a)))
}

// ── Races ───────────────────────────────────────────────────────────────

export function stageRaces(t: Tournament, stage: Stage): Race[] {
  return t.races.filter(r => r.stage === stage)
}

/** Players that went through from a race, in finishing order. */
export function advancers(race: Race): string[] {
  return race.result && race.advance ? race.result.slice(0, race.advance) : []
}

/** Players that came through a stage's races, ordered by finishing position, then by pool points. */
function stageAdvancers(t: Tournament, stage: Stage): string[] {
  const rows = stageRaces(t, stage).flatMap(race => advancers(race).map((id, pos) => ({ id, pos })))
  return rows
    .sort((a, b) => a.pos - b.pos || poolPoints(t, b.id) - poolPoints(t, a.id))
    .map(r => r.id)
}

function race(stage: Stage, number: number, playerIds: string[], extra: Partial<Race> = {}): Race {
  return { id: makeId(), stage, number, playerIds, result: null, scores: null, switchNo: null, ...extra }
}

/** Everyone who qualified for the knockout, best seed first. */
export function knockoutQualifiers(t: Tournament): string[] {
  const plan = planOf(t)
  if (plan.stages[0] === 'final') return t.players.map(p => p.id)
  const direct = poolWinners(t)
  if (plan.stages.includes('last-chance-final')) return [...direct, ...stageAdvancers(t, 'last-chance-final')]
  if (plan.stages.includes('last-chance')) return [...direct, ...stageAdvancers(t, 'last-chance')]
  // No last chance: fill the knockout with the best remaining pool players.
  return [...direct, ...lastChanceCandidates(t)].slice(0, plan.knockoutSize)
}

export function generateStage(t: Tournament, stage: Stage): Race[] {
  const plan = planOf(t)
  switch (stage) {
    case 'pools': {
      const races: Race[] = []
      for (let n = 1; n <= t.settings.cupsPerPool; n++) {
        for (const pool of t.pools) races.push(race('pools', n, [...pool.playerIds], { poolId: pool.id }))
      }
      return races
    }
    case 'last-chance': {
      const heats = snake(lastChanceCandidates(t), plan.lastChanceHeats.length)
      return heats.map((ids, i) => race('last-chance', i + 1, ids, { advance: plan.lastChanceAdvance[i] }))
    }
    case 'last-chance-final':
      return [race('last-chance-final', 1, stageAdvancers(t, 'last-chance'), { advance: plan.lastChanceSpots })]
    case 'semi-final':
      return snake(knockoutQualifiers(t), 2).map((ids, i) => race('semi-final', i + 1, ids, { advance: 2 }))
    case 'final': {
      const ids = plan.stages.includes('semi-final') ? stageAdvancers(t, 'semi-final') : knockoutQualifiers(t)
      return [race('final', 1, ids)]
    }
  }
}

// ── Switches ────────────────────────────────────────────────────────────

/**
 * Put waiting races of the current stage on free Switches, in order.
 * A race waits while one of its players is still racing elsewhere. When there are fewer Switches
 * than before (one broke down), unplayed races on the Switches that are gone go back in the queue.
 */
export function assignSwitches(t: Tournament): Tournament {
  const races = t.races.map(r => (!r.result && r.switchNo !== null && r.switchNo > t.settings.switches ? { ...r, switchNo: null } : { ...r }))
  const live = races.filter(r => r.switchNo !== null && !r.result)
  const busySwitches = new Set(live.map(r => r.switchNo))
  const busyPlayers = new Set(live.flatMap(r => r.playerIds))

  for (let s = 1; s <= t.settings.switches; s++) {
    if (busySwitches.has(s)) continue
    const next = races.find(
      r => r.stage === t.stage && !r.result && r.switchNo === null && r.playerIds.every(id => !busyPlayers.has(id)),
    )
    if (!next) break
    next.switchNo = s
    next.playerIds.forEach(id => busyPlayers.add(id))
  }
  return { ...t, races }
}

// ── Lifecycle ───────────────────────────────────────────────────────────

/** Why the tournament can't start yet, or null when it can. */
export function startBlocker(t: Tournament): string | null {
  if (t.status !== 'setup') return 'Het toernooi is al begonnen.'
  const n = t.players.length
  if (n < 2) return 'Voeg minstens 2 spelers toe.'
  if (n > 32) return 'Maximaal 32 spelers.'
  if (n <= MAX_PER_RACE) return null
  if (t.pools.length === 0) return 'Loot eerst de pools.'
  if (t.pools.some(p => p.playerIds.length > MAX_PER_RACE)) return 'Een pool heeft meer dan 4 spelers.'
  if (t.pools.some(p => p.playerIds.length < 2)) return 'Elke pool heeft minstens 2 spelers nodig.'
  return null
}

export function canStart(t: Tournament): boolean {
  return startBlocker(t) === null
}

export function start(t: Tournament): Tournament {
  if (!canStart(t)) return t
  const pools = t.players.length <= MAX_PER_RACE ? [] : t.pools
  const first = planFor(pools.map(p => p.playerIds.length)).stages[0]
  const next: Tournament = { ...t, pools, status: 'running', stage: first, races: [] }
  return assignSwitches({ ...next, races: generateStage(next, first) })
}

/**
 * Enter a cup of the current stage: every player's score. `tiebreak` orders players on the same
 * score (see `scoreTies`); leave it out when there are none.
 */
export function submitResult(t: Tournament, raceId: string, scores: Scores, tiebreak: string[] = []): Tournament {
  const target = t.races.find(r => r.id === raceId)
  if (!target || target.stage !== t.stage || !hasAllScores(target, scores)) return t
  return assignSwitches(withResult(t, raceId, scores, tiebreak))
}

/** Clear a result of the current stage, so it can be entered again. */
export function clearResult(t: Tournament, raceId: string): Tournament {
  const target = t.races.find(r => r.id === raceId)
  if (!target || target.stage !== t.stage) return t
  return { ...t, races: t.races.map(r => (r.id === raceId ? { ...r, result: null, scores: null } : r)) }
}

export function isStageComplete(t: Tournament): boolean {
  const races = t.stage ? stageRaces(t, t.stage) : []
  return races.length > 0 && races.every(r => r.result)
}

export function nextStage(t: Tournament): Stage | null {
  if (!t.stage) return null
  const stages = planOf(t).stages
  return stages[stages.indexOf(t.stage) + 1] ?? null
}

export function previousStage(t: Tournament): Stage | null {
  if (!t.stage) return null
  const stages = planOf(t).stages
  return stages[stages.indexOf(t.stage) - 1] ?? null
}

/** Why the current stage can't be closed yet, or null. */
export function advanceBlocker(t: Tournament): string | null {
  if (!isStageComplete(t)) return null
  const ties = t.stage === 'pools' ? openTies(t) : []
  if (ties.length === 0) return null
  const pools = [...new Set(ties.map(tie => t.pools.find(p => p.id === tie.poolId)?.name))].join(', ')
  return `Gelijke stand in pool ${pools}: beslis eerst wie hoger eindigt.`
}

/** Finish the current stage: start the next one, or end the tournament after the final. */
export function advance(t: Tournament): Tournament {
  if (!isStageComplete(t) || advanceBlocker(t)) return t
  const next = nextStage(t)
  if (!next) return { ...t, status: 'done' }
  const moved: Tournament = { ...t, stage: next }
  return assignSwitches({ ...moved, races: [...t.races, ...generateStage(moved, next)] })
}

/** Undo the last step. Races of the current stage are removed, results included: see `goBackImpact`. */
export function canGoBack(t: Tournament): boolean {
  return t.status === 'done' || (t.status === 'running' && !!t.stage)
}

/** How many raced results going back throws away. */
export function goBackImpact(t: Tournament): number {
  if (t.status !== 'running' || !t.stage) return 0
  return stageRaces(t, t.stage).filter(r => r.result).length
}

export function goBack(t: Tournament): Tournament {
  if (!canGoBack(t)) return t
  if (t.status === 'done') return { ...t, status: 'running' }
  const prev = previousStage(t)
  const races = t.races.filter(r => r.stage !== t.stage)
  if (!prev) return { ...t, status: 'setup', stage: null, races: [] }
  return { ...t, stage: prev, races }
}

// ── Correcting results of earlier stages ──────────────────────────────────

export interface Impact {
  /** First stage whose line-up changes; it and everything after it is drawn again. */
  fromStage: Stage
  /** Raced results that are thrown away. */
  lostRaces: number
  /** Players who now make it into `fromStage`, and players who no longer do. */
  joined: string[]
  left: string[]
}

const sameSet = (a: string[], b: string[]) => a.length === b.length && a.every(id => b.includes(id))

function withResult(t: Tournament, raceId: string, scores: Scores, tiebreak: string[] = []): Tournament {
  return {
    ...t,
    races: t.races.map(r => {
      if (r.id !== raceId) return r
      const own = Object.fromEntries(r.playerIds.map(id => [id, scores[id]]))
      return { ...r, scores: own, result: rankByScore(r.playerIds, own, tiebreak) }
    }),
  }
}

/**
 * What changes further on if cup `raceId` gets these scores.
 * Null when every later stage that has started keeps the same players. When the same players go
 * through but the seeding would differ, the existing heats stay: races already run are never thrown
 * away for a reshuffle alone.
 */
export function correctionImpact(t: Tournament, raceId: string, scores: Scores, tiebreak: string[] = []): Impact | null {
  const target = t.races.find(r => r.id === raceId)
  if (!target || !t.stage || !hasAllScores(target, scores)) return null
  const stages = planOf(t).stages
  const current = t.status === 'done' ? stages.length - 1 : stages.indexOf(t.stage)
  const next = withResult(t, raceId, scores, tiebreak)

  for (const stage of stages.slice(stages.indexOf(target.stage) + 1, current + 1)) {
    const existing = stageRaces(t, stage)
    const expected = generateStage(next, stage)
    if (sameSet(existing.flatMap(r => r.playerIds), expected.flatMap(r => r.playerIds))) continue
    const from = stages.indexOf(stage)
    const before = new Set(existing.flatMap(r => r.playerIds))
    const after = new Set(expected.flatMap(r => r.playerIds))
    return {
      fromStage: stage,
      lostRaces: t.races.filter(r => r.result && stages.indexOf(r.stage) >= from).length,
      joined: [...after].filter(id => !before.has(id)),
      left: [...before].filter(id => !after.has(id)),
    }
  }
  return null
}

/**
 * Enter or correct a result in any stage that has started. When the correction changes who goes
 * through, the stages after it are drawn again from the first one that changes.
 */
export function correctResult(t: Tournament, raceId: string, scores: Scores, tiebreak: string[] = []): Tournament {
  const target = t.races.find(r => r.id === raceId)
  if (!target || !hasAllScores(target, scores)) return t
  if (target.stage === t.stage && t.status === 'running') return submitResult(t, raceId, scores, tiebreak)

  const impact = correctionImpact(t, raceId, scores, tiebreak)
  const next = withResult(t, raceId, scores, tiebreak)
  if (!impact) return next

  const stages = planOf(t).stages
  const from = stages.indexOf(impact.fromStage)
  const kept = next.races.filter(r => stages.indexOf(r.stage) < from)
  const moved: Tournament = { ...next, status: 'running', stage: impact.fromStage, races: kept }
  return assignSwitches({ ...moved, races: [...kept, ...generateStage(moved, impact.fromStage)] })
}

/** Final standings: finishing order of the final. */
export function podium(t: Tournament): string[] {
  return stageRaces(t, 'final')[0]?.result ?? []
}

export function emptyTournament(name: string): Tournament {
  return {
    id: makeId(),
    name,
    createdAt: new Date().toISOString(),
    status: 'setup',
    settings: { switches: 1, cupsPerPool: 1 },
    players: [],
    pools: [],
    races: [],
    stage: null,
  }
}

/** Points per place in the old format (version 2: single races), used to turn its results into scores. */
const OLD_RACE_POINTS = [15, 12, 10, 8]

/**
 * Bring a tournament saved by version 2 (single races, `racesPerPool`) to cups. Every old race
 * becomes a cup whose scores are the points of its places, so standings stay the same.
 */
export function upgradeTournament(t: Tournament): Tournament {
  const old = t.settings as Tournament['settings'] & { racesPerPool?: number }
  const { racesPerPool, ...settings } = old
  return {
    ...t,
    settings: { ...settings, cupsPerPool: settings.cupsPerPool ?? racesPerPool ?? 1 },
    races: t.races.map(r => {
      if (r.scores !== undefined) return r
      const scores = r.result ? Object.fromEntries(r.result.map((id, i) => [id, OLD_RACE_POINTS[i] ?? 0])) : null
      return { ...r, scores }
    }),
  }
}
