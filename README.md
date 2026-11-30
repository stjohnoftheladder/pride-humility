# Pride & Humility — a pilgrimage

**Play it live:** https://pride-humility.pages.dev
**Source:** https://github.com/stjohnoftheladder/pride-humility

An Undertale-style **pride vs. humility** prototype rooted in Eastern Orthodox
teaching, built as a **hybrid**: 3D first-person pilgrimage exploration
(three.js) with turn-based **2D battle screens** (heart-in-the-box dodging,
FIGHT / ALMS / WAIT→MERCY).

Built on the wizard-castle pipeline: retro 640×360 pixelated renderer,
pink-chroma-keyed spritesheets, procedural PBR textures, WebAudio synthesis —
restyled with the **byzantine "Byzantine Parchment Pixel" palette**
(gold `#f3d276` on near-black warm brown `#120d07`, candle light, pixel fonts
from `byzantine/public/assets/fonts/`).

## Run it

```bash
npm install
npm run dev        # -> http://localhost:5173
```

Build + preview (static-host ready):

```bash
npm run build && npm run preview
```

Test suite (builds, serves, plays both journeys with keyboard-only input):

```bash
npm test
```

Deploy (Cloudflare Pages), gated on the suite. **For now the `dev` branch is
what publishes**: pushing it runs the tests and then deploys to
https://pride-humility.pages.dev, built with `VITE_DEBUG_DEFAULT=1` so the dev
tools are on without needing `?debug`. When this is ready for players, point
`on.push.branches` at `main` in `.github/workflows/ci.yml` and drop the
`VITE_DEBUG_DEFAULT` line.

```bash
npm run build && npx wrangler pages deploy dist --project-name pride-humility --branch main
```

## The game

The main game is **one morning in Constantinople**: carry the bread, choose
what to do along the road, and reach Hagia Sophia before the service bell (see
MORNING.md and LOCATION-EXPERIENCES.md). The arrival card closes with a line
shaped by the morning's grace and pride.

### Test area: the old monastery (`?monastery`)

The first version of the game lives on as a separate, clearly marked test area,
reached with `?monastery` or, with `?debug` in the address, through the signed
passage in the city's gate court (players do not see that sign). It is built from the same grid code without any of the city, roofed and
torch-lit as it began, and keeps its own save. Everything below in this section
happens there.

You are a pilgrim at a monastery gate. Three thresholds stand between you and
the Ladder — **the Tempter** (greed), **the Wounded Brother** (anger), and
**the Demon of Pride** (the last rung). Each encounter asks the same question
*by whose strength do you climb?* — and answers it through play:

| Action | Effect | Theology |
|---|---|---|
| **FIGHT** | a clean strike restores 1 HP and shortens the next assault, but raises **PRIDE** and strengthens the final adversary | violence offers immediate relief while feeding the passion (Climacus, Ladder 23) |
| **PRAY** | hold `Space` while dodging to sustain prayer, raise the shield, and open the heart to mercy | the prayer of the heart as defense and costly stillness |
| **ALMS** | share one provision (heal) | almsgiving loosens possessions (Ladder 17) |
| **WAIT** | endure another assault without striking | patience creates room for mercy |
| **MERCY** | Spare once conditions are met — the enemy is released, GRACE rises | forbearance; the Publican & the Pharisee |

Your **pride** makes the world colder and redder — and makes the final boss
stronger. Your **grace** makes the gate glow. The **chapel confession**
restores HP and supplies, but its grace gift is received once rather than
farmed; falling in battle is a fall, not an end — *repent and rise*.
Three endings await: THE LADDER IS NOT CLIMBED · A PARTLY-WASHED PILGRIM ·
THE EMPTY SUMMIT.

Off the road, **the Hippodrome** holds a diversion: take the Greens' reins
and race the Blues, Reds and Whites for seven laps round the spina, while the
dolphins of the lap counter tip one by one. On the fifth lap the Blue chariot
is wrecked at the turning post. Race on and you may win the wreath (+pride);
stop to help its driver and the race goes on without you (+grace). The meters
move for the first race only.

See **THEOLOGY.md** for the full mechanic→source mapping.

## Direct links

- `?sophia` goes straight into Hagia Sophia for the next homily; `?sophia=poverty`
  (or any homily name) picks one.
- `?hippodrome` goes straight to the starting line in the Greens' chariot.
- `?monastery` opens the old monastery test area (the three thresholds, the
  elder, the confession altar and the Ladder).

Both take effect after BEGIN on the title screen.

## Controls

On a first visit, Anna teaches walking and looking in the gate court, one
step at a time. Theodora then receives the bread nearby, shares it with two
workers, and invites you to a quiet moment of prayer. The service clock waits
until you choose **Explore the city** after this short favor. **Help**
(`H` while exploring) can replay the welcome and offers an optional desktop
click-to-walk prototype for nearby open ground. Hold and drag to look in that
mode. Keyboard movement cancels a click destination; walls still block walking.

| Context | Input |
|---|---|
| Explore | `WASD` move · Mouse look (pointer lock, drag-look fallback) · walk up to vendors and activity signs to begin · `Shift` run · `E` / `F` optional interaction · `M` map · `I` inventory · click Fellowship to meet others |
| Dev (`?debug`) | `1`–`9`, `Shift+1`–`Shift+4` toggle additions · `PageDown`/`PageUp` travel to the next/previous stop |
| Landmarks | `WASD` walk · `E` act / ask · `Space` the timed work · `1` the humble answer · `2` the proud one (or press it on the choice card) · `R` retry · `Q`/`Esc` leave |
| Chariot race | `W` drive on · `S` rein in · `A`/`D` steer · `Shift` lash · `E` help the fallen driver · `Q` step down |
| Battle dodge | `WASD` move the heart · hold `Space` to pray |
| Battle choices | `WASD` choose · `Enter`/`Space` act · `X` back |
| Global | `Esc` pause · `♪ sound` mute (top right) |

## Features a dev can switch off

Press `I` to view your satchel, or press it near a citizen to inspect their
belongings alongside yours. Market conversations also offer **Inspect belongings**.
`I` or `Escape` returns to play. Reading inventories pauses the morning clock.
Provisions, gold, swift shoes, and delivery parcels persist in the shared owner
inventory registry. Parcels move from the sender to you and then the recipient.
NPC goods are inspectable; this does not add purchases or taking items.

`src/inventory.js` provides validated quantities, transfers, and JSON saves for
stable owner IDs (`player:local`, `npc:<id>`). Multiplayer shares presence only;
inventories and story progress remain local. Player-to-player item trading is
not enabled.

## Multiplayer and Daily conversations

Click **Fellowship**, enter your display name and a gathering name, and
choose **Join gathering**. Players in the same gathering appear as named 3D
pilgrims. **Copy gathering link** lets a friend open the same gathering; they
still choose to join. The default is `pilgrim-way`. Gathering names group players,
but are not passwords or authenticated private rooms.

When you are within eight paces, wave or invite a player to audio/video. They can
accept or decline; after acceptance, both people choose **Join conversation** to
open Daily's setup with camera and microphone off. The server starts a 90-second
timer once both have joined. Either player can end the call. The morning clock
rests while the fellowship panel is open. A block lasts for the current
connection; reconnecting creates a new guest identity. There are no accounts,
shared quests, shared race physics, or inventory trades in this first version.

The invitation/consent flow follows the local Phaser 4/Fellowship Go edition.
This version has its own Worker and gathering namespace, keeping the two games
separate. See [MULTIPLAYER.md](MULTIPLAYER.md) for setup, tests, and deployment.

Work-in-progress additions are listed behind flags in `src/config.js`:

```js
export const FEATURES = {
  harbour: true,                                   // the Port of Theodosius
  augustaion: true, milion: true, chalke: true,     // the monumental quarter
  zeuxippus: true, cistern: true, hagiaEirene: true,
  aqueduct: true, pantokrator: true, forumConstantine: true,
  stoudios: true, hippodrome: true, mosaicPeristyle: true,
};
```

Set one to `false` and reload. The flag is read while the map is built, so it
decides what is carved into the grid, what geometry is built and what blocks the
pilgrim.

**The port** stands at the foot of the road, past the chapel, in the rows the
long map otherwise leaves empty: the wing at the size it was drawn, wall to the
north, quay, then open sea to the map's edge.

**The quarter** is what actually stood around Hagia Sophia, raised at the
pilgrimage's climax: the `augustaion` (the marble forecourt, carved out of the
wall just before the chapel), the `milion` (mile zero, a tetrapylon you walk
through), the `chalke` (the palace gate, shut, with the icon of Christ above it),
`zeuxippus` (the baths' peristyle and their statues), the `cistern` (a sunken
court of columns standing in water) and `hagiaEirene` (the other great church, a
second dome on the band beside Hagia Sophia's).

**Along the road**, six more courts alternate west and east between rows 24
and 91. They are procedural interpretations of [Byzantium 1200](https://www.byzantium1200.com/contents.html),
not a geographically exact city plan. Each site's data includes its reference URL.

| Key | Site | Side |
| --- | --- | --- |
| `8` | Aqueduct of Valens | West |
| `9` | Pantokrator Monastery | East |
| `Shift+1` | Forum of Constantine | West |
| `Shift+2` | Saint John of Stoudios | East |
| `Shift+3` | Hippodrome | West |
| `Shift+4` | Mosaic Peristyle | East |

The original `1`–`7` mappings are unchanged. All six use the same visibility,
collision and minimap switches as the existing sites. Their cards appear at
the road edge, and each has a north–south travel stop facing its frontage.
The peristyle shows an earlier form; its card explains its later alterations.

**Walk up to any of them** and a card appears at the bottom left: the name, what
it was, and the line that says how a dev switches it off — the number key while
`?debug` is on, or the flag to set in `src/config.js`. Hagia Sophia itself is
fixed scenery rather than an addition, but it is signed in the world, named on
the map, and in the same card, so the landmark the road climbs toward can always
be found.

In `?debug`, `PageDown` and `PageUp` travel instantly to the next or previous
stop of the walk — the Gate Court, the Bottom Spine, the Pilgrim Way, the Ladder
Chamber, Hagia Sophia, the Chapel, the Port — naming where you land.

The mini-map (`M`) shows the whole city as a strip and follows those flags:
a switched-off addition empties out of it. The strip is turned half about, so the
destination is at the top and walking south moves you up it — turning rather
than mirroring keeps your left hand on the map's left, which is what you need
when you pick a side at the spine. The port is named on its band, Hagia Sophia is
named beside its dome, and each monument of the quarter gets a ring; the same
names stand over them in the world.

## Asset pipeline

Same convention as wizard-castle — `public/assets/` (served at `/assets/`):

- `tools/gen-sprites.js` → `public/assets/sprites/*.png`: 1 row × N frames,
  64×64 cells, sprite centred, pure pink `#FF00FF` key background (validator
  rejects any pink in the art). Actors: `heart`, `tempter`, `brother`
  (incl. `forgiven`), `pride`, `elder`, `torch`, `banner`, `shard`,
  `prayer_shield`, `beam`, `explosion`, `puff`, `shadow`.
- `tools/gen-textures.js` → `public/assets/textures/*`: albedo/normal/
  roughness/metalness/AO sets for `stone_wall`, `stone_floor`, `wood_floor`,
  `gold`, `icon`, `brick`, `wax_emissive` (byzantine palette).
- Frame counts come from `public/assets/sprites/manifest.json`.

**Drop in your own art:** replace any `public/assets/sprites/*.png` keeping
the layout convention (or update `manifest.json`), and it just works — see
`HANDOFF.md` for the exact slots.

## Project layout

```
index.html             byzantine-styled HUD + battle UI + screens
src/
  main.js              boot, states (explore/battle/race/fall/confess/ending), triggers
  config.js            pilgrimage map + palette + constants + FEATURES flags
  city.js              wall-band dressing: the nobleman's house, Hagia Sophia, roof cells
  level.js             geometry, physical lights, passion-specific room storytelling
  roadSites.js         the six roadside landmarks (aqueduct to Hippodrome)
  minimap.js           whole-city HUD mini-map strip (M)
  textures.js          PBR material loader
  SpriteSystem.js      chroma-key billboard shader + animation (shared)
  player.js            pilgrim exploration controller (no combat)
  race.js              the chariot race in the Hippodrome (track, rivals, crowd, results)
  branch.js            persisted pride/grace state + endings disposition
  encounters.js        the three thresholds (dialogue, patterns, outcomes)
  battle/battle.js     Undertale-style battle (box, heart, menu, shield)
  battle/patterns.js   bullet patterns (scaled by your pride)
  audio.js             WebAudio synth + chapel ambience
  hud.js               DOM HUD
tools/                 asset generators (shared pipeline)
tests/run.mjs          Playwright: both full journeys + endings + HUD/map + feature flags
vite.config.js         Vite 8/Rolldown split for the cacheable Three.js chunk
.github/workflows/     ci.yml: Playwright suite, then Pages deploy (gated on it)
THEOLOGY.md            mechanic → Orthodox source mapping
HANDOFF.md             designer handoff (Corey)
```
