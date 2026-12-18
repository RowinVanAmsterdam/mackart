import type { Player } from './types'

type NewPlayer = Omit<Player, 'id'>

/**
 * Turn typed or pasted text into players.
 * - One player per line. Columns split on tabs (pasted from Excel) or semicolons:
 *   `Naam; Bedrijf; Afdeling`.
 * - A single line with commas and no other columns is a list of names: `Anna, Bram, Chloë`.
 * - Missing company or department fall back to the defaults (what's filled in on the form).
 */
export function parsePlayers(text: string, defaults: { company?: string; department?: string } = {}): NewPlayer[] {
  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean)
  const rows = lines.length === 1 && !/[\t;]/.test(lines[0]) && lines[0].includes(',')
    ? lines[0].split(',').map(name => [name])
    : lines.map(line => line.split(/\t|;/))

  return rows
    .map(([name = '', company, department]) => ({
      name: name.trim(),
      company: company?.trim() || defaults.company?.trim() || undefined,
      department: department?.trim() || defaults.department?.trim() || undefined,
    }))
    .filter(p => p.name)
}
