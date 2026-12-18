import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parsePlayers } from './players.ts'

test('one name', () => {
  assert.deepEqual(parsePlayers(' Anna '), [{ name: 'Anna', company: undefined, department: undefined }])
})

test('comma separated names on one line', () => {
  assert.deepEqual(parsePlayers('Anna, Bram,Chloë').map(p => p.name), ['Anna', 'Bram', 'Chloë'])
})

test('pasted from Excel: name, company, department per line', () => {
  assert.deepEqual(parsePlayers('Anna\tMacaw\tData\nBram\tKlant BV\n'), [
    { name: 'Anna', company: 'Macaw', department: 'Data' },
    { name: 'Bram', company: 'Klant BV', department: undefined },
  ])
})

test('semicolons as columns, defaults fill the gaps', () => {
  assert.deepEqual(parsePlayers('Anna; ; Data\nBram', { company: 'Macaw', department: 'Cloud' }), [
    { name: 'Anna', company: 'Macaw', department: 'Data' },
    { name: 'Bram', company: 'Macaw', department: 'Cloud' },
  ])
})

test('a name with a comma on a multi-line paste stays one name', () => {
  assert.deepEqual(parsePlayers('Vries, Anna de\nBram').map(p => p.name), ['Vries, Anna de', 'Bram'])
})
