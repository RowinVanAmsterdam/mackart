# Character-afbeeldingen

De select-iconen uit Mario Kart 8 Deluxe (128×128 PNG), één per character, genoemd naar het id uit
`lib/characters.ts`: `mario.png`, `baby-peach.png`, `bowser-jr.png`, …

- Bron: Super Mario Wiki, pagina "Mario Kart 8 Deluxe", sectie Characters (bijv. `MK8_Mario_Icon.png`).
- Gekozen varianten: Link in de klassieke uitvoering (`MK8_Link_Icon.png`), Birdo, Yoshi, Shy Guy en de
  Inklings in hun standaardkleur.
- Dit is artwork van Nintendo, alleen voor intern gebruik. Deze repo is daarom niet openbaar.
- Ontbreekt een afbeelding, dan toont de app de initialen van de speler in de kleur van het character.

## Specials (eigen characters)

Eigen characters staan bovenaan `CHARACTERS` in `lib/characters.ts` met `custom: true`. Per special:

- `<id>.png`: vierkant hoofd (256×256), voor de ronde avatar.
- `<id>-full.png` (optioneel, `full: true`): het hele figuur met transparante achtergrond, voor de kiezer,
  het bewerkscherm en het podium.
- `origin`: het bedrijf waar de special vandaan komt. Zichtbaar in een toernooi als iemand van dat bedrijf
  meedoet, of als het Macaw is. Met `legend: true` altijd zichtbaar. Per toernooi aan of uit te zetten
  onder "Specials" in de opzet.
