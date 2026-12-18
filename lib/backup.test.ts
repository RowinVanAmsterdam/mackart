import { test } from 'node:test'
import assert from 'node:assert/strict'
import { backupFileName, makeBackup, readBackup } from './backup.ts'
import { emptyTournament } from './tournament.ts'

test('a back-up reads back the same tournaments', () => {
  const a = emptyTournament('A')
  const b = emptyTournament('B')
  const restored = readBackup(makeBackup({ [a.id]: a, [b.id]: b }))
  assert.deepEqual(restored, [a, b])
})

test('anything else is refused with a clear message', () => {
  assert.throws(() => readBackup('not json'), /geen geldig/)
  assert.throws(() => readBackup('{"app":"other"}'), /geen back-up van Mackart/)
  assert.throws(() => readBackup('{"app":"mackart","version":1,"tournaments":{}}'), /andere versie/)
  assert.throws(() => readBackup('{"app":"mackart","version":2,"tournaments":{"x":{"id":"x"}}}'), /beschadigd/)
})

test('file name carries date and time', () => {
  assert.equal(backupFileName(new Date(2026, 11, 3, 9, 5)), 'mackart-backup-2026-12-03-0905.json')
})

test('a back-up from before cups (version 2) is upgraded on restore', () => {
  const t = emptyTournament('Oud')
  const old = { ...t, settings: { switches: 2, racesPerPool: 3 } }
  const [restored] = readBackup(JSON.stringify({ app: 'mackart', version: 2, tournaments: { [t.id]: old } }))
  assert.deepEqual(restored.settings, { switches: 2, cupsPerPool: 3 })
})
