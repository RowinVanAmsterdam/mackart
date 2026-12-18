// Stress test: random corrections in random earlier races, for every tournament size.
// After every step the tournament must still be consistent, and it must still be playable to the end.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  advance, correctResult, decideTie, openTies, drawPools, emptyTournament, generateStage, goBack, planOf, shuffle, stageRaces, start, submitResult,
} from './tournament.ts'
import type { Tournament } from './types.ts'

function seeded(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296
    return seed / 4294967296
  }
}

function tournament(n: number, switches: number, random: () => number): Tournament {
  const t = emptyTournament('Fuzz')
  t.settings.switches = switches
  t.settings.cupsPerPool = 1 + Math.floor(random() * 3)
  t.players = Array.from({ length: n }, (_, i) => ({ id: `p${i + 1}`, name: `P${i + 1}` }))
  t.pools = drawPools(t.players, random)
  return start(t)
}

const sameSet = (a: string[], b: string[]) => a.length === b.length && a.every(x => b.includes(x))

function check(t: Tournament, where: string) {
  if (t.status === 'setup') return
  const stages = planOf(t).stages
  const current = stages.indexOf(t.stage!)
  assert.ok(current >= 0, `${where}: unknown stage ${t.stage}`)
  for (const r of t.races) {
    assert.ok(stages.indexOf(r.stage) <= current, `${where}: race of a future stage ${r.stage}`)
    assert.ok(r.playerIds.length >= 1 && r.playerIds.length <= 4, `${where}: race of ${r.playerIds.length}`)
    assert.equal(new Set(r.playerIds).size, r.playerIds.length, `${where}: duplicate player`)
    if (r.result) assert.ok(sameSet(r.result, r.playerIds), `${where}: result does not match players`)
    assert.equal(!r.result, !r.scores, `${where}: result without scores or the other way round`)
    if (r.result && r.scores) {
      const s = r.scores
      r.result.forEach((id, i) => assert.ok(i === 0 || s[r.result![i - 1]] >= s[id], `${where}: order does not follow the scores`))
    }
  }
  // Earlier stages are complete, and every started stage holds exactly the players its predecessors
  // send through (the split over heats may differ from a fresh draw: kept after a correction).
  stages.slice(0, current).forEach(s => assert.ok(stageRaces(t, s).every(r => r.result), `${where}: ${s} incomplete`))
  for (const s of stages.slice(1, current + 1)) {
    const existing = stageRaces(t, s)
    const expected = generateStage(t, s)
    assert.equal(existing.length, expected.length, `${where}: ${s} race count`)
    assert.ok(sameSet(existing.flatMap(r => r.playerIds), expected.flatMap(r => r.playerIds)), `${where}: ${s} has the wrong players`)
    existing.forEach(r => assert.ok(r.advance === undefined || r.advance < r.playerIds.length, `${where}: ${s} advance`))
  }
  // A player is never on two Switches at once, and no Switch has two races.
  const live = t.races.filter(r => r.switchNo !== null && !r.result)
  assert.equal(new Set(live.map(r => r.switchNo)).size, live.length, `${where}: two races on one Switch`)
  const busy = live.flatMap(r => r.playerIds)
  assert.equal(new Set(busy).size, busy.length, `${where}: player on two Switches`)
}

/** Random cup scores from a small set, so equal scores happen often. */
function randomScores(playerIds: string[], random: () => number) {
  return Object.fromEntries(playerIds.map(id => [id, 20 + 10 * Math.floor(random() * 5)]))
}

function step(t: Tournament, random: () => number): Tournament {
  const live = t.races.find(r => r.stage === t.stage && !r.result && r.switchNo !== null)
  if (live) return submitResult(t, live.id, randomScores(live.playerIds, random), shuffle(live.playerIds, random))
  for (const tie of openTies(t)) t = decideTie(t, tie.poolId, shuffle(tie.playerIds, random))
  return advance(t)
}

for (let n = 2; n <= 32; n++) {
  test(`random corrections keep a ${n}-player tournament consistent`, () => {
    for (let run = 0; run < 12; run++) {
      const random = seeded(n * 1000 + run)
      let t = tournament(n, 1 + Math.floor(random() * 4), random)
      let corrections = 0
      for (let i = 0; i < 800 && t.status !== 'done'; i++) {
        const roll = random()
        const played = t.races.filter(r => r.result)
        if (roll < 0.15 && played.length > 0) {
          const race = played[Math.floor(random() * played.length)]
          t = correctResult(t, race.id, randomScores(race.playerIds, random), shuffle(race.playerIds, random))
          corrections++
        } else if (roll < 0.17) {
          t = goBack(t)
          if (t.status === 'setup') t = start(t)
        } else {
          t = step(t, random)
        }
        check(t, `n=${n} run=${run} step=${i}`)
      }
      // Whatever happened, the tournament can still be finished.
      for (let i = 0; i < 800 && t.status !== 'done'; i++) t = step(t, random)
      assert.equal(t.status, 'done', `n=${n} run=${run}: could not finish after ${corrections} corrections`)
      check(t, `n=${n} run=${run} end`)
    }
  })
}
