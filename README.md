# ORDER ECHO: every command fires again 2 turns later — cancel it for 9 HP or it kills your own flank — 36 battles, 16 classes, 80 skills, 60 combos, 12 bosses, 36 relics, 24 foes, 18 terrains

[![make.fun bounty](https://make.fun/badge/best-turn-based-tactics-game-20261214-1600.svg)](https://make.fun/competitions/best-turn-based-tactics-game-20261214-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261214-1600/Abkhas/tactics-orderecho-r12-entry/rank.svg)](https://make.fun/competitions/best-turn-based-tactics-game-20261214-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261214-1600/Abkhas/tactics-orderecho-r12-entry/reward.svg)](https://make.fun/competitions/best-turn-based-tactics-game-20261214-1600)

One law: **every command you give fires again exactly 2 turns later,
free, from wherever the unit then stands, aimed the same way.** Plan for
your own echo, cancel it for **9 HP**, redirect it with a relic charge —
or watch your own fireball land on your own flank for 18 HP. THE SECOND
VOICE and 11 other bosses each break that law a different way (its echoes
fire twice).

Every decision is priced on the sheet before you confirm:

- **Echo queue meter** — pending echoes, next echo in N turns, exact
  friendly-fire HP due; ghost previews on the board, blue safe, red
  friendly-fire, beside the turn-order strip.
- **Deterministic exact forecast** — exact damage now and exact damage
  in 2 turns, itemised (base, elevation, flank, echo amplification,
  wet steam/conduct, cover, combo), KILL or HP-after. No hidden RNG,
  no hit%.
- **Terrain prices the echo** — the tile a unit stands on in 2 turns
  decides what it pays: Forest/Ruins full cover halves an echo (9, not
  18), wet Shallows steam/conduct +4 (22), a Hush tile fizzles it to 0,
  Bell Stone rings +3 (21), open ground takes the full 18. Tide skills
  push foes onto repricing tiles; the log explains every number.
- **Numbered priced options** — 1 let it fire (kill 2, lose 18 HP),
  2 cancel the echo (pay 9 HP), 3 redirect it (1 relic charge), with
  A/B outcome maths both ways.
- **Telegraphed enemy and boss intents** with exact damage, and a log
  that explains every number, including why the echo hit.
- **Raised-block diorama board, decluttered** — tile height is the
  terrain price: high ground stands tall (+2), shallows sink (steam
  +4), hush lies flat (echo 0), bell stone rings (+3); chunky figures
  stand on block tops and nothing floats over the grid. Every price
  lives off-tile: terrain prices in the resolution-ledger strip under
  the board, damage/echo prices as chips beside each nameplate,
  forecast maths and a WHY ribbon in the side panel — two outline
  colours on the board (gold aim/heroes, red foes/danger).
- **PLAN-why + UNDO** — the sheet states why the echo lands where it
  does (PLAN: echo T+2 on Joss 24→6) and undo (U) is free before
  you confirm an order; nothing is locked until Enter.
- **Blind pressing is negative-EV** — spamming area skills echoes onto
  your own squad at full strength plus echo amplification, and loses.

16 classes × 5 skills = 80 priced skills (every one echoes), 60 named
status combos as formulas, 12 bosses, 36 relics drafted 1-of-3 between
battles, 24 foe kinds, 18 terrains with real move/cover/echo effects,
and a 36-battle campaign across 6 regions that ends at THE LAST WORD.
Wounds and permadeath persist; the run can be lost — often to yourself.

## Play

Open `game/index.html` in desktop Chrome (static, offline, no network).
Click a hero, click a tile to aim or move, **Enter** gives the order,
**1/2/3** decide the worst pending echo, **E** ends the round, **Q**
cycles skill, **Tab** next hero, **C** codex, **M** campaign ledger,
**Esc** back to battle.

MIT licensed. Built for the make.fun turn-based tactics bounty above.
