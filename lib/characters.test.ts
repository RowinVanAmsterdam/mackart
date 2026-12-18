import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CHARACTERS, isSpecialVisible, specialGroups, type Character } from './characters.ts'

const denky = CHARACTERS.find(c => c.id === 'denky-kong')!
const pemile = CHARACTERS.find(c => c.id === 'princess-pemile')!
const mario = CHARACTERS.find(c => c.id === 'mario')!
const t = (companies: (string | undefined)[], specials?: Record<string, boolean>) => ({
  players: companies.map(company => ({ company })),
  settings: { specials },
})

test('game characters are always visible', () => {
  assert.equal(isSpecialVisible(mario, t([])), true)
})

test('a client special only shows when someone from that client plays', () => {
  assert.equal(isSpecialVisible(denky, t(['Macaw', 'Klant BV'])), false)
  assert.equal(isSpecialVisible(denky, t(['Macaw', ' wwf '])), true)
})

test('home company specials show everywhere', () => {
  assert.equal(isSpecialVisible(pemile, t([])), true)
})

test('a manual choice wins over the default', () => {
  assert.equal(isSpecialVisible(denky, t([], { 'denky-kong': true })), true)
  assert.equal(isSpecialVisible(pemile, t([], { 'princess-pemile': false })), false)
})

test('legends show everywhere', () => {
  const legend: Character = { ...denky, legend: true }
  assert.equal(isSpecialVisible(legend, t(['Klant BV'])), true)
})

test('specials are grouped per company: home first, then companies that play', () => {
  const groups = specialGroups([{ company: 'wwf' }])
  assert.deepEqual(groups.map(g => [g.company, g.isHome, g.playing]), [['Macaw', true, false], ['WWF', false, true]])
  assert.deepEqual(specialGroups([]).map(g => g.company), ['Macaw', 'WWF'])
})
