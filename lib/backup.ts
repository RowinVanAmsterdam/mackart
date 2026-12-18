import { upgradeTournament } from './tournament.ts'
import type { Tournament } from './types'

/**
 * Back-up file: every tournament in this browser as one JSON file, so a cleared browser or another
 * laptop doesn't lose a tournament. Restoring merges by id: same id overwrites, others are added.
 */
const APP = 'mackart'
const VERSION = 3
/** Older versions this app can still read. */
const UPGRADABLE = [2]

export interface Backup {
  app: typeof APP
  version: number
  exportedAt: string
  tournaments: Record<string, Tournament>
}

export function makeBackup(tournaments: Record<string, Tournament>, now = new Date()): string {
  const backup: Backup = { app: APP, version: VERSION, exportedAt: now.toISOString(), tournaments }
  return JSON.stringify(backup, null, 2)
}

export function backupFileName(now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `mackart-backup-${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}.json`
}

const isObject = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x)

function isTournament(x: unknown): x is Tournament {
  return (
    isObject(x) &&
    typeof x.id === 'string' &&
    typeof x.name === 'string' &&
    ['setup', 'running', 'done'].includes(x.status as string) &&
    isObject(x.settings) &&
    Array.isArray(x.players) &&
    Array.isArray(x.pools) &&
    Array.isArray(x.races)
  )
}

/** Read a back-up file. Throws an Error with a message for the organiser when it isn't one. */
export function readBackup(text: string): Tournament[] {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    throw new Error('Dit is geen geldig back-upbestand (geen JSON).')
  }
  if (!isObject(data) || data.app !== APP) throw new Error('Dit is geen back-up van Mackart.')
  const version = data.version as number
  if (version !== VERSION && !UPGRADABLE.includes(version)) throw new Error(`Deze back-up is van een andere versie (${String(data.version)}) en kan niet worden teruggezet.`)
  if (!isObject(data.tournaments)) throw new Error('De back-up bevat geen toernooien.')
  const list = Object.values(data.tournaments)
  const bad = list.filter(x => !isTournament(x)).length
  if (bad > 0) throw new Error(`De back-up is beschadigd: ${bad} ${bad === 1 ? 'toernooi klopt' : 'toernooien kloppen'} niet.`)
  return version === VERSION ? (list as Tournament[]) : (list as Tournament[]).map(upgradeTournament)
}
