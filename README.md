# GUSTWARD — Ride the Gust, Spare the Cargo, Beat the Dusk: 24 sorties · 18 routes · 96 stamps

[![make.fun · best-flight-game-20261219-1200](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/xiaorong24sm/makefun-gustward/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/xiaorong24sm/makefun-gustward/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)

You are the dusk mail pilot of a coral-winged glider over a warm archipelago.
Every sortie is the same bargain, priced on screen: thread the golden rings,
deliver the cargo to the island strip, and land before the sun touches the sea.

## The bargain, with price tags

- **Gust columns** spiral up from the warm sea. Ride one and the tag tells the
  truth both ways: `+38 KM/H` and `+64 M` of climb — and `CARGO -12%` as
  turbulence shakes the crate bolted under your wing. Fragile cargo (glass
  eels, a three-tier wedding cake) pays far more and breaks far faster, so the
  fastest line is rarely the profitable one.
- **Golden rings** pay `+250` each and steady the crate for a few seconds.
  Miss one and the route stays open — you simply land poorer.
- **The storm front** blocks the middle of most routes. Two chips, one choice:
  `PUSH THROUGH +400` (cargo −20%, saves 45 seconds of dusk) or
  `DIVERT TO VALLEY — SAFE` (cargo untouched, +45 seconds burned). There is no
  third option and no free one.
- **Dusk is the clock.** The sun visibly sinks; the last 30 seconds tint the
  whole sky coral. Land after dark and the delivery does not count.

## Win, loss, and the ledger

Deliver with cargo intact before dusk and the settlement ledger itemises the
flight: base pay, ring bonuses, gust bonuses, cargo condition percentage,
dusk margin, minus damage. Lose — cargo at 0%, dusk fallen, or a sea crash —
and the ledger still prints, naming the turning point
("The third gust cost 31% cargo") so the next attempt starts smarter.

## Content

- **24 sorties** in three acts: Harbor Runs (1–8), Volcano Crossings (9–16),
  The Long Dusk (17–24), each with its own route, ring count, wind, cargo,
  par time and reward.
- **18 routes / islands**: Gull Harbor, Kestrel Key, the Cinder Caldera,
  Lighthouse Teeth, Windmill Flats, and thirteen more, shown on the atlas.
- **12 cargo types** with fragility ratings, from iron rivets to glass eels.
- **96 delivery stamps**: four per sortie — Clean, Fast, Gentle, Dusk.
- **6 glider upgrades** between sorties: sturdier crate, bigger wing, bow
  lantern, silk rigging, brass compass, spare propeller.

## Controls

| Input | Action |
| --- | --- |
| Arrow keys / WASD | Pitch and roll (climb, dive, bank left/right) |
| Shift | Dive-boost (trade altitude for speed) |
| Space | Brake-flare (trade speed for a gentle touchdown) |
| Mouse move | Optional steering toward the pointer |
| M | Mute / unmute procedural audio |
| Esc | Back to the atlas / menu |
| Enter | Confirm / next sortie |

## Screenshot states

Deterministic frozen scenes render immediately, no interaction needed:

- `?shot=cover` — the critical moment: banking toward a golden ring, gust
  column with price tags, storm-front choice chips, full HUD.
- `?shot=play` — mid-sortie over the volcano crossing.
- `?shot=atlas` — route map with 18 islands, sortie list, stamp progress.
- `?shot=settlement` — DELIVERED ledger with line items and stamp unlocks.
- `?shot=loss` — cargo wrecked ledger with the turning-point line.

All art and audio are procedural (canvas vector drawing and WebAudio);
there are no external assets.
