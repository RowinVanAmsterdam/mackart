/**
 * Mario Kart 8 Deluxe roster, grouped by weight class as on the character select screen,
 * plus the Booster Course Pass characters. The Mii is left out: it has no fixed look.
 *
 * Images live in public/characters/<id>.png: the 128×128 select-screen icons from the Super Mario Wiki
 * (Nintendo artwork, for internal use only). Missing images fall back to the player's initials.
 * See public/characters/README.md.
 */
export interface Character {
  id: string
  name: string
  /** Background tint for the avatar circle. */
  color: string
  /** Our own characters: a photo, shown edge to edge instead of as a game icon. */
  custom?: boolean
  /** Has a full-body cutout at public/characters/<id>-full.png (transparent background). */
  full?: boolean
  /** Specials: the company this character comes from, e.g. 'WWF'. */
  origin?: string
  /** Specials: always available, in every tournament. */
  legend?: boolean
}

export const CHARACTERS: Character[] = [
  // Macaw specials
  { id: 'denky-kong', name: 'Denky Kong', color: '#8d4a2b', custom: true, full: true, origin: 'WWF' },
  { id: 'princess-pemile', name: 'Princess Pémile', color: '#f4a6c8', custom: true, full: true, origin: 'Macaw' },
  // Mario Kart 8 Deluxe
  { id: 'mario', name: 'Mario', color: '#e52521' },
  { id: 'luigi', name: 'Luigi', color: '#43b047' },
  { id: 'peach', name: 'Peach', color: '#f4a6c8' },
  { id: 'daisy', name: 'Daisy', color: '#f7a531' },
  { id: 'rosalina', name: 'Rosalina', color: '#6fc6e8' },
  { id: 'tanooki-mario', name: 'Tanooki Mario', color: '#b5763c' },
  { id: 'cat-peach', name: 'Cat Peach', color: '#f6c445' },
  { id: 'yoshi', name: 'Yoshi', color: '#6cc24a' },
  { id: 'toad', name: 'Toad', color: '#2f6fd6' },
  { id: 'koopa-troopa', name: 'Koopa Troopa', color: '#4caf50' },
  { id: 'shy-guy', name: 'Shy Guy', color: '#d32f2f' },
  { id: 'lakitu', name: 'Lakitu', color: '#f4d03f' },
  { id: 'toadette', name: 'Toadette', color: '#e84393' },
  { id: 'king-boo', name: 'King Boo', color: '#b39ddb' },
  { id: 'baby-mario', name: 'Baby Mario', color: '#ef5350' },
  { id: 'baby-luigi', name: 'Baby Luigi', color: '#66bb6a' },
  { id: 'baby-peach', name: 'Baby Peach', color: '#f8bbd0' },
  { id: 'baby-daisy', name: 'Baby Daisy', color: '#ffb74d' },
  { id: 'baby-rosalina', name: 'Baby Rosalina', color: '#81d4fa' },
  { id: 'metal-mario', name: 'Metal Mario', color: '#8e9aa6' },
  { id: 'pink-gold-peach', name: 'Pink Gold Peach', color: '#e8a0a8' },
  { id: 'gold-mario', name: 'Gold Mario', color: '#d4a017' },
  { id: 'wario', name: 'Wario', color: '#f2c200' },
  { id: 'waluigi', name: 'Waluigi', color: '#7b1fa2' },
  { id: 'donkey-kong', name: 'Donkey Kong', color: '#8d5524' },
  { id: 'bowser', name: 'Bowser', color: '#f57c00' },
  { id: 'dry-bones', name: 'Dry Bones', color: '#b0aea6' },
  { id: 'bowser-jr', name: 'Bowser Jr.', color: '#ff8f00' },
  { id: 'dry-bowser', name: 'Dry Bowser', color: '#78716c' },
  { id: 'lemmy', name: 'Lemmy', color: '#fdd835' },
  { id: 'larry', name: 'Larry', color: '#42a5f5' },
  { id: 'wendy', name: 'Wendy', color: '#ec407a' },
  { id: 'ludwig', name: 'Ludwig', color: '#3949ab' },
  { id: 'iggy', name: 'Iggy', color: '#7cb342' },
  { id: 'roy', name: 'Roy', color: '#d81b60' },
  { id: 'morton', name: 'Morton', color: '#6d4c41' },
  { id: 'inkling-girl', name: 'Inkling Girl', color: '#ff6f00' },
  { id: 'inkling-boy', name: 'Inkling Boy', color: '#00acc1' },
  { id: 'link', name: 'Link', color: '#2e7d32' },
  { id: 'villager-boy', name: 'Villager (jongen)', color: '#8bc34a' },
  { id: 'villager-girl', name: 'Villager (meisje)', color: '#f06292' },
  { id: 'isabelle', name: 'Isabelle', color: '#fbc02d' },
  // Booster Course Pass
  { id: 'birdo', name: 'Birdo', color: '#f48fb1' },
  { id: 'petey-piranha', name: 'Petey Piranha', color: '#388e3c' },
  { id: 'wiggler', name: 'Wiggler', color: '#ffb300' },
  { id: 'kamek', name: 'Kamek', color: '#1e88e5' },
  { id: 'diddy-kong', name: 'Diddy Kong', color: '#c62828' },
  { id: 'funky-kong', name: 'Funky Kong', color: '#795548' },
  { id: 'pauline', name: 'Pauline', color: '#b71c1c' },
  { id: 'peachette', name: 'Peachette', color: '#f8a5c2' },
]

export function characterById(id?: string): Character | undefined {
  return id ? CHARACTERS.find(c => c.id === id) : undefined
}

export function characterImage(id: string): string {
  return `/characters/${id}.png`
}

export function characterFullImage(id?: string): string | null {
  const c = characterById(id)
  return c?.full ? `/characters/${c.id}-full.png` : null
}

/** Our home company: its specials are on by default everywhere. */
export const HOME_COMPANY = 'Macaw'

const same = (a?: string, b?: string) => !!a && !!b && a.trim().toLowerCase() === b.trim().toLowerCase()

/**
 * Default for a special when nobody has chosen: on for legends, for our own company, and for
 * companies that have a player in this tournament. Everything else stays hidden, so a client
 * never sees someone else's in-joke unless the organiser turns it on.
 */
export function specialDefault(c: Character, companies: (string | undefined)[]): boolean {
  if (!c.custom) return true
  if (c.legend || same(c.origin, HOME_COMPANY)) return true
  return companies.some(company => same(company, c.origin))
}

export function isSpecialVisible(
  c: Character,
  t: { players: { company?: string }[]; settings: { specials?: Record<string, boolean> } },
): boolean {
  if (!c.custom) return true
  return t.settings.specials?.[c.id] ?? specialDefault(c, t.players.map(p => p.company))
}

export const SPECIALS = CHARACTERS.filter(c => c.custom)

export interface SpecialGroup {
  /** Company name as written on the specials ('Overig' for specials without one). */
  company: string
  specials: Character[]
  isHome: boolean
  /** Someone from this company plays in the tournament. */
  playing: boolean
}

/**
 * Specials per company: our own first, then companies that play in this tournament, then the rest
 * alphabetically. Names inside a group stay in list order.
 */
export function specialGroups(players: { company?: string }[]): SpecialGroup[] {
  const groups = new Map<string, SpecialGroup>()
  for (const c of SPECIALS) {
    const company = c.origin?.trim() || 'Overig'
    const key = company.toLowerCase()
    if (!groups.has(key)) {
      groups.set(key, {
        company,
        specials: [],
        isHome: same(company, HOME_COMPANY),
        playing: players.some(p => same(p.company, company)),
      })
    }
    groups.get(key)!.specials.push(c)
  }
  const rank = (g: SpecialGroup) => (g.isHome ? 0 : g.playing ? 1 : 2)
  return [...groups.values()].sort((a, b) => rank(a) - rank(b) || a.company.localeCompare(b.company, 'nl'))
}
