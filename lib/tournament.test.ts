// Run with: npm test  (node --test, Node 22.6+ strips the types)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  advance, assignSwitches, canGoBack, decideTie, openTies, correctResult as correctScores, correctionImpact as scoresImpact, drawPools, emptyTournament,
  goBack, goBackImpact, isStageComplete, planFor, podium, poolSizesFor, rankByScore, scoreTies, sharedPlace, upgradeTournament,
  advanceBlocker, nextStage, poolStandings, poolTies, shuffle, snake, start, startBlocker, submitResult as submitScores, type Scores,
} from './tournament.ts'
import type { Tournament } from './types.ts'

/** Cup scores that put players in this order: 60, 50, 40, 30. */
function scoresOf(order: string[]): Scores {
  return Object.fromEntries(order.map((id, i) => [id, 60 - 10 * i]))
}
// Most tests think in finishing order; these turn an order into cup scores.
const submitResult = (t: Tournament, raceId: string, order: string[]) => submitScores(t, raceId, scoresOf(order))
const correctResult = (t: Tournament, raceId: string, order: string[]) => correctScores(t, raceId, scoresOf(order))
const correctionImpact = (t: Tournament, raceId: string, order: string[]) => scoresImpact(t, raceId, scoresOf(order))

function seeded(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296
    return seed / 4294967296
  }
}

function withPlayers(n: number, switches = 4): Tournament {
  const t = emptyTournament('Test')
  t.settings.switches = switches
  t.players = Array.from({ length: n }, (_, i) => ({ id: `p${i + 1}`, name: `Speler ${i + 1}` }))
  t.pools = drawPools(t.players, seeded(n))
  return t
}

/** What an organiser does at a tie: decide it (here: keep the current order). */
function decideOpenTies(t: Tournament): Tournament {
  for (const tie of openTies(t)) t = decideTie(t, tie.poolId, tie.playerIds)
  return t
}

/** Race every live race with a random finishing order until the tournament is done. */
function playOut(t: Tournament, random: () => number) {
  let guard = 0
  while (t.status === 'running' && guard++ < 500) {
    const live = t.races.find(r => r.stage === t.stage && !r.result && r.switchNo !== null)
    if (live) {
      t = submitResult(t, live.id, shuffle(live.playerIds, random))
      continue
    }
    assert.ok(isStageComplete(t), `stage ${t.stage} stuck with no race on a Switch`)
    t = advance(decideOpenTies(t))
  }
  return t
}

test('snake deals seeds 1,4,5,8 and 2,3,6,7 over two groups', () => {
  assert.deepEqual(snake([1, 2, 3, 4, 5, 6, 7, 8], 2), [[1, 4, 5, 8], [2, 3, 6, 7]])
})

test('pool sizes stay at 3–4 players (or 2 for tiny groups)', () => {
  assert.deepEqual(poolSizesFor(20), [4, 4, 4, 4, 4])
  assert.deepEqual(poolSizesFor(18), [4, 4, 4, 3, 3])
  assert.deepEqual(poolSizesFor(4), [])
  for (let n = 5; n <= 32; n++) {
    for (const size of poolSizesFor(n)) assert.ok(size >= 2 && size <= 4, `n=${n}`)
  }
})

test('20 players: 5 direct, 3 last-chance heats with 1 spot each, semis and final', () => {
  const plan = planFor(poolSizesFor(20))
  assert.equal(plan.direct, 5)
  assert.deepEqual([...plan.lastChanceHeats].sort().reverse(), [4, 3, 3])
  assert.deepEqual(plan.lastChanceAdvance, [1, 1, 1])
  assert.deepEqual(plan.stages, ['pools', 'last-chance', 'semi-final', 'final'])
})

test('24 players need a last-chance final', () => {
  const plan = planFor(poolSizesFor(24))
  assert.deepEqual(plan.stages, ['pools', 'last-chance', 'last-chance-final', 'semi-final', 'final'])
  assert.equal(plan.lastChanceSpots, 2)
})

test('every heat sends fewer players through than it holds', () => {
  for (let n = 5; n <= 32; n++) {
    const plan = planFor(poolSizesFor(n))
    plan.lastChanceHeats.forEach((size, i) => assert.ok(plan.lastChanceAdvance[i] < size, `n=${n}`))
  }
})

for (let n = 2; n <= 32; n++) {
  test(`full tournament with ${n} players finishes with valid races`, () => {
    const random = seeded(n * 7)
    for (const switches of [1, 3]) {
      const t = playOut(start(withPlayers(n, switches)), random)
      assert.equal(t.status, 'done')
      for (const r of t.races) {
        assert.ok(r.playerIds.length >= 1 && r.playerIds.length <= 4, `race of ${r.playerIds.length} in ${r.stage}`)
        assert.equal(new Set(r.playerIds).size, r.playerIds.length)
      }
      const final = t.races.filter(r => r.stage === 'final')
      assert.equal(final.length, 1)
      assert.equal(final[0].playerIds.length, Math.min(n, 4))
      assert.equal(podium(t).length, Math.min(n, 4))
      const semis = t.races.filter(r => r.stage === 'semi-final')
      if (semis.length) assert.equal(new Set(semis.flatMap(r => r.playerIds)).size, 8)
    }
  })
}

test('a player is never on two Switches at once', () => {
  let t = start({ ...withPlayers(20, 8), settings: { switches: 8, cupsPerPool: 2 } })
  const live = t.races.filter(r => r.switchNo !== null && !r.result)
  const ids = live.flatMap(r => r.playerIds)
  assert.equal(new Set(ids).size, ids.length)
  // 5 pools, and each pool's second cup must wait for its first: 5 cups live, not 8.
  assert.equal(live.length, 5)
  t = submitResult(t, live[0].id, live[0].playerIds)
  const next = t.races.find(r => r.switchNo === live[0].switchNo && !r.result)
  assert.equal(next?.poolId, live[0].poolId)
})

test('pool standings: cup scores add up', () => {
  let t = start({ ...withPlayers(8, 2), settings: { switches: 2, cupsPerPool: 2 } })
  const pool = t.pools[0]
  const races = t.races.filter(r => r.poolId === pool.id)
  const [a, b, c, d] = pool.playerIds
  t = submitScores(t, races[0].id, { [a]: 60, [b]: 41, [c]: 40, [d]: 20 })
  t = submitScores(t, races[1].id, { [a]: 20, [b]: 45, [c]: 52, [d]: 33 })
  // a 80, b 86, c 92, d 53
  assert.deepEqual(poolStandings(t, pool.id).map(r => [r.playerId, r.points]), [[c, 92], [b, 86], [a, 80], [d, 53]])
})

test('scores give the order; equal scores keep the tiebreak, then race order', () => {
  assert.deepEqual(rankByScore(['a', 'b', 'c', 'd'], { a: 30, b: 48, c: 60, d: 48 }), ['c', 'b', 'd', 'a'])
  assert.deepEqual(rankByScore(['a', 'b', 'c', 'd'], { a: 30, b: 48, c: 60, d: 48 }, ['d', 'b']), ['c', 'd', 'b', 'a'])
})

test('a cup only refuses scores that are missing or impossible', () => {
  const t = start(withPlayers(3))
  const race = t.races[0]
  const [a, b, c] = race.playerIds
  assert.equal(submitScores(t, race.id, { [a]: 60, [b]: 40 }), t)
  assert.equal(submitScores(t, race.id, { [a]: 61, [b]: 40, [c]: 30 }), t)
  assert.equal(submitScores(t, race.id, { [a]: 12.5, [b]: 40, [c]: 30 }), t)
  const done = submitScores(t, race.id, { [a]: 0, [b]: 60, [c]: 33 })
  assert.deepEqual(done.races[0].result, [b, c, a])
  assert.deepEqual(done.races[0].scores, { [a]: 0, [b]: 60, [c]: 33 })
})

test('an equal score only needs a decision where it matters', () => {
  const heat = { stage: 'last-chance' as const, playerIds: ['a', 'b', 'c', 'd'], advance: 1 }
  // Tied for 1st: matters (one goes through). Tied for 3rd: doesn't.
  assert.deepEqual(scoreTies(heat, { a: 50, b: 50, c: 20, d: 20 }).map(x => x.matters), [true, false])
  // In a pool cup the totals count, not the order inside the cup.
  assert.deepEqual(scoreTies({ ...heat, stage: 'pools', advance: undefined }, { a: 50, b: 50, c: 20, d: 20 }).map(x => x.matters), [false, false])
  // In the final every place counts.
  assert.deepEqual(scoreTies({ ...heat, stage: 'final', advance: undefined }, { a: 50, b: 40, c: 20, d: 20 }).map(x => x.matters), [true])
})

test('equal scores share a place on screen, unless their order decided something', () => {
  const cup = { stage: 'pools' as const, playerIds: ['a', 'b', 'c', 'd'], result: ['c', 'b', 'd', 'a'], scores: { a: 30, b: 48, c: 60, d: 48 } }
  assert.deepEqual(cup.result.map(id => sharedPlace(cup, id)), [1, 2, 2, 4])
  const final = { ...cup, stage: 'final' as const }
  assert.deepEqual(final.result.map(id => sharedPlace(final, id)), [1, 2, 3, 4])
})

test('an old tournament of single races is upgraded to cups with the same standings', () => {
  let t = start({ ...withPlayers(8, 2), settings: { switches: 2, cupsPerPool: 2 } })
  const pool = t.pools[0]
  const [a, b, c, d] = pool.playerIds
  const races = t.races.filter(r => r.poolId === pool.id)
  const old = {
    ...t,
    settings: { switches: 2, racesPerPool: 2 },
    races: t.races.map(r => {
      const { scores: _scores, ...rest } = r
      return r.id === races[0].id ? { ...rest, result: [a, b, c, d] } : r.id === races[1].id ? { ...rest, result: [b, a, d, c] } : rest
    }),
  } as unknown as Tournament
  const up = upgradeTournament(old)
  assert.equal(up.settings.cupsPerPool, 2)
  assert.ok(!('racesPerPool' in up.settings))
  assert.deepEqual(up.races.find(r => r.id === races[0].id)!.scores, { [a]: 15, [b]: 12, [c]: 10, [d]: 8 })
  assert.equal(up.races.find(r => r.id === races[2]?.id)?.scores ?? null, null)
  assert.deepEqual(poolStandings(up, pool.id).map(r => r.points), [27, 27, 18, 18])
})

test('going back removes an unplayed stage', () => {
  let t = start(withPlayers(20))
  t = playOut(t, seeded(1))
  assert.equal(t.status, 'done')
  t = goBack(t)
  assert.equal(t.status, 'running')
  assert.equal(t.stage, 'final')
})

test('start blocker explains what is missing', () => {
  const t = emptyTournament('Test')
  assert.equal(startBlocker(t), 'Voeg minstens 2 spelers toe.')
  const eight = withPlayers(8)
  assert.equal(startBlocker({ ...eight, pools: [] }), 'Loot eerst de pools.')
  assert.equal(startBlocker(eight), null)
  const crowded = { ...eight, pools: [{ ...eight.pools[0], playerIds: eight.players.slice(0, 5).map(p => p.id) }, eight.pools[1]] }
  assert.equal(startBlocker(crowded), 'Een pool heeft meer dan 4 spelers.')
})

/** Play until the tournament reaches `stage` (with that stage's races not raced yet). */
function playUntil(t: Tournament, stage: string, random: () => number) {
  let guard = 0
  while (t.stage !== stage && t.status === 'running' && guard++ < 500) {
    const live = t.races.find(r => r.stage === t.stage && !r.result && r.switchNo !== null)
    t = live ? submitResult(t, live.id, shuffle(live.playerIds, random)) : advance(decideOpenTies(t))
  }
  return t
}

test('a correction that changes nothing further on keeps the later stages', () => {
  let t = playUntil(start(withPlayers(20, 4)), 'semi-final', seeded(3))
  const heat = t.races.find(r => r.stage === 'last-chance')!
  const [winner, a, b, ...rest] = heat.result!
  const order = [winner, b, a, ...rest] // swap 2nd and 3rd: only the winner goes through
  assert.equal(correctionImpact(t, heat.id, order), null)
  const semis = t.races.filter(r => r.stage === 'semi-final').map(r => r.id)
  t = correctResult(t, heat.id, order)
  assert.deepEqual(t.races.find(r => r.id === heat.id)!.result, order)
  assert.deepEqual(t.races.filter(r => r.stage === 'semi-final').map(r => r.id), semis)
  assert.equal(t.stage, 'semi-final')
})

test('a correction that changes who goes through redraws from the first stage that changes', () => {
  let t = playUntil(start(withPlayers(20, 4)), 'semi-final', seeded(4))
  t = submitResult(t, t.races.find(r => r.stage === 'semi-final' && r.switchNo !== null)!.id, t.races.find(r => r.stage === 'semi-final' && r.switchNo !== null)!.playerIds)
  const heat = t.races.find(r => r.stage === 'last-chance')!
  const order = [...heat.result!].reverse() // last becomes the winner
  const impact = correctionImpact(t, heat.id, order)!
  assert.equal(impact.fromStage, 'semi-final')
  assert.equal(impact.lostRaces, 1)
  assert.deepEqual(impact.joined, [order[0]])
  assert.deepEqual(impact.left, [heat.result![0]])
  t = correctResult(t, heat.id, order)
  assert.equal(t.stage, 'semi-final')
  const semiPlayers = t.races.filter(r => r.stage === 'semi-final').flatMap(r => r.playerIds)
  assert.ok(semiPlayers.includes(order[0]))
  assert.ok(!semiPlayers.includes(heat.result![0]))
  assert.ok(t.races.filter(r => r.stage === 'semi-final').every(r => !r.result))
})

test('a new pool winner sends the tournament back to the last chance', () => {
  let t = playUntil(start(withPlayers(20, 4)), 'semi-final', seeded(5))
  const pool = t.pools[0]
  const loser = poolStandings(t, pool.id).at(-1)!.playerId
  // Make the last player of pool A win every race of the pool.
  for (const race of t.races.filter(r => r.poolId === pool.id)) {
    t = correctResult(t, race.id, [loser, ...race.result!.filter(id => id !== loser)])
  }
  assert.equal(t.stage, 'last-chance')
  assert.equal(poolStandings(t, pool.id)[0].playerId, loser)
  assert.ok(!t.races.some(r => r.stage === 'semi-final'))
  assert.ok(t.races.filter(r => r.stage === 'last-chance').every(r => !r.result && !r.playerIds.includes(loser)))
})

test('going back is allowed after racing and reports what is lost', () => {
  let t = start(withPlayers(8, 2))
  const live = t.races.find(r => r.switchNo !== null)!
  t = submitResult(t, live.id, live.playerIds)
  assert.ok(canGoBack(t))
  assert.equal(goBackImpact(t), 1)
  t = goBack(t)
  assert.equal(t.status, 'setup')
  assert.equal(t.races.length, 0)
})

test('a tie that decides something blocks the pools until it is decided', () => {
  let t = start({ ...withPlayers(8, 2), settings: { switches: 2, cupsPerPool: 2 } })
  const pool = t.pools[0]
  const [a, b, c, d] = pool.playerIds
  const races = t.races.filter(r => r.poolId === pool.id)
  t = submitResult(t, races[0].id, [a, b, c, d])
  t = submitResult(t, races[1].id, [b, a, d, c]) // a and b: 110 points each, c and d: 70 each
  const other = t.races.filter(r => r.poolId === t.pools[1].id)
  t = submitResult(t, other[0].id, other[0].playerIds)
  t = submitResult(t, other[1].id, other[1].playerIds)
  const ties = poolTies(t, pool.id)
  assert.equal(ties.length, 2) // a=b for 1st, c=d for 3rd
  assert.equal(ties[0].matters, true) // the winner goes through directly
  assert.ok(advanceBlocker(t)?.includes('pool A'))
  assert.equal(advance(t).stage, 'pools')
  t = decideTie(t, pool.id, [b, a])
  assert.deepEqual(poolStandings(t, pool.id).slice(0, 2).map(r => r.playerId), [b, a])
  // 3rd and 4th: with 8 players both go to the last chance? Only if the tie matters it blocks.
  t = decideOpenTies(t)
  assert.equal(advanceBlocker(t), null)
  assert.equal(advance(t).stage, nextStage(t))
})

test('fewer Switches: an unplayed cup on a Switch that is gone goes back in the queue', () => {
  let t = start({ ...withPlayers(12, 1), settings: { switches: 2, cupsPerPool: 1 } })
  const [first, second, third] = t.races
  assert.deepEqual([first.switchNo, second.switchNo, third.switchNo], [1, 2, null])
  t = assignSwitches({ ...t, settings: { ...t.settings, switches: 1 } })
  assert.deepEqual(t.races.map(r => r.switchNo), [1, null, null])
  // Once Switch 1 is free, the next cup in line goes on it.
  t = submitResult(t, first.id, first.playerIds)
  assert.deepEqual(t.races.map(r => r.switchNo), [1, 1, null])
})

test('fewer Switches leaves played cups alone', () => {
  let t = start({ ...withPlayers(12, 1), settings: { switches: 3, cupsPerPool: 1 } })
  t = submitResult(t, t.races[2].id, t.races[2].playerIds)
  t = assignSwitches({ ...t, settings: { ...t.settings, switches: 1 } })
  assert.deepEqual(t.races.map(r => r.switchNo), [1, null, 3])
})
