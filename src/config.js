// Game-wide constants, the pilgrimage map, and the byzantine palette.
// Layout, north to south: the gate court -> the main road running south -> the
// bottom spine, which opens west onto the Tempter's chamber and east onto the
// Brother's cell -> the Ladder chamber (Pride boss + Ladder gate) -> the chapel
// (confession + elder) at the foot of the road.
//
// REVIEW NOTE (map restructure): walking the road south from the court, the
// Ladder chamber turns off at y98 and the chapel is not reached until y108, so
// the Ladder gate can fire before the elder and the confession. In the older
// U-shaped map the chapel came first. Left as laid out here; swapping the two
// chambers is a separate call.

export const CELL = 3;            // world units per grid cell
export const WALL_H = 7;          // wall / ceiling height
export const VIEW_H = 1.62;       // eye height
export const PLAYER_R = 0.45;
export const GRAVITY = 24;
export const WALK_SPEED = 5.2;
export const RUN_SPEED = 8.4;
export const ACCEL = 60;
export const FRICTION = 12;

export const MAP_W = 34;
// The road runs the length of the city: the gate court sits at rows 2-6 and
// the chapel at the far south of the map.
export const MAP_H = 128;
// A walkable west forecourt joins the street to Hagia Sophia's actual doors.
export const HAGIA_ENTRANCE = { x:82.2, z:304.5, wallX:84, court:{x:20,y:99,w:8,h:5} };

// Byzantine Parchment Pixel palette (from byzantine/DESIGN-HANDOFF.md)
export const PALETTE = {
  bg: 0x120d07,
  surface: 0x1a140d,
  gold: 0xf3d276,
  goldDim: 0xc4a46c,
  text: 0xe8dcc8,
  accent: 0x8b6914,
  nightSky: 0x0a0812,
};

// Branch meters
export const PRIDE_MAX = 100;
export const GRACE_MAX = 100;
export const PLAYER_HP_MAX = 20;

// ---------------------------------------------------------------------------
// Feature flags — work in progress, shipped ON.
//
// A dev takes an addition out of the world by setting its flag to false here
// and reloading. The flag is read once, at map-build time, so it decides what is
// carved into the grid, what geometry is built and what blocks the pilgrim, all
// from this one place. The ?debug build also flips these live (see the feature
// keys in main.js) for walking the alternatives side by side; a live flip shows
// and hides the addition and stops it blocking, while the ground plan it
// claimed stays carved until the next reload.
export const FEATURES = {
  harbour: true,                        // the Port of Theodosius (see HARBOURS)
  // the monumental quarter around Hagia Sophia (see SITES)
  augustaion: true,
  milion: true,
  chalke: true,
  zeuxippus: true,
  cistern: true,
  hagiaEirene: true,
  aqueduct: true,
  pantokrator: true,
  forumConstantine: true,
  stoudios: true,
  hippodrome: true,
  mosaicPeristyle: true,
};
// The old monastery (the three thresholds, the chapel, the elder and the
// Ladder) is a test area of its own, reached with ?monastery. That world is
// built from the same grid code without any of the city's additions.
export const MONASTERY = typeof location !== 'undefined'
  && new URLSearchParams(location.search).has('monastery');
if (MONASTERY) for (const id of Object.keys(FEATURES)) FEATURES[id] = false;
// ?thisnight: the Rich Fool demo (Luke 12:20). The same city, but an elder
// warns that this night your soul is required of you; a candle replaces the
// service bells, and at midnight Fear of Death waits. A fresh day every visit.
export const THIS_NIGHT = !MONASTERY && typeof location !== 'undefined'
  && new URLSearchParams(location.search).has('thisnight');


// ---------------------------------------------------------------------------
// The Port of Theodosius — the harbour wing.
//
// Blueprint: `public/assets/design/port-theodosius-sketch.svg`, the sketch of the
// walled harbour — the seaward wall with its crenellated towers, a quay with
// bollards and grain cargo, lateen-rigged ships moored at the mole, and the
// great dome rising behind the wall. The sketch is an elevation, so it is read
// here as a plan: wall to the north, quay in front of it, sea to the south.
//
// The city's grain came ashore at this kind of quay (the Horrea Theodosiana
// stood by the harbour), which is why the walk is dressed with cargo rather
// than with an encounter — the wing carries atmosphere, not a threshold.
//
// Where a wing sits is entirely its own block: the sea wall band it claims, the
// quay, the sea, and which of the quay's ends the water wraps. level.js derives
// every mesh, collider and prop position from it (props by fraction of the
// quay's width), so a wing can be sited anywhere without touching the geometry
// code.
//
// Three candidate sites are built at once for now, so they can be walked and
// compared side by side rather than argued about on paper; each is behind its
// own flag. West and east hang off the bottom spine on either side of the road
// (the road becomes a causeway between their two seas); south sits at the foot
// of the road, in the rows the long map otherwise leaves empty below the chapel.
// Data first, then the two lists the rest of the code reads: what is BUILT
// (filtered by the flags) and what the HUD INDEX lists (everything, so a dev can
// see what is switched off).
const WING_DATA = [
  {
    id: 'harbour',
    label: 'THE PORT OF THEODOSIUS',        // wayfinding
    short: 'PORT',                          // the mini-map's short form
    quay: { x: 2, y: 116, w: 30, h: 5 },        // walkable waterfront -> cells x2..31
    wall: { x0: 0, x1: 33, y: 115 },            // the crenellated sea wall band
    gateX: 20,                                  // the stair drops from the chapel
    // The sea gate opens across the road's whole width (x15..19) plus the old
    // stair, so the Pilgrim Way runs straight down to the quay and, from far up
    // the road, frames the water and a ship at anchor.
    gate: { x0: 15, x1: 20 },
    stairY0: 114,
    sea: { x0: 0, x1: 33, y0: 121, y1: 127 },   // water to the map's edge
    wrap: { west: 2, east: 2 },                 // cells of water wrapping each quay end
    note: 'The city’s grain came ashore at quays like this one, under the towers of the sea wall, and the great state granaries, the Horrea Theodosiana, stood beside the harbor. Ships from Egypt unloaded here the bread that fed Constantinople.',
  },
];

// ---------------------------------------------------------------------------
// The monumental quarter around Hagia Sophia — what actually stood there, each
// an addition with its own flag. Same pattern as the wings: data plus a `kind`
// the level builder knows how to raise.
//
// In the map the church is a dome band at x28..32 y103, rising over the Ladder
// chamber, with the chapel (elder and altar) at x12..22 y108..113 and the road
// at x15..19. So the quarter sits at the pilgrimage's climax: the courts are
// carved out of the wall mass either side of the road, and the monuments stand
// in it, where the pilgrim arrives.
const SITE_DATA = [
  {
    id: 'augustaion',
    label: 'THE AUGUSTAION',
    short: 'AUGUSTAION',   // the mini-map's short form
    kind: 'court',
    area: { x: 20, y: 104, w: 13, h: 9 },       // broad forecourt south of Hagia Sophia
    note: 'The marble square in front of Hagia Sophia and the forecourt of the Great Palace: the ceremonial heart of the city, paved by Justinian, where emperors were acclaimed and where the Mese, the city’s great avenue, began.',
  },
  {
    id: 'milion',
    label: 'THE MILION',
    short: 'MILION',   // the mini-map's short form
    kind: 'tetrapylon',
    at: { x: 20, y: 105, w: 2, h: 2 },          // the square's road edge
    note: 'Mile zero of the empire: a domed monument of four arches from which every road distance in Byzantium was measured. Constantine raised it over an older milestone and set statues of himself, his mother Helena and the city’s Fortune around it, and Justinian’s clock stood beside it.',
  },
  {
    id: 'chalke',
    label: 'THE CHALKE',
    short: 'CHALKE',   // the mini-map's short form
    kind: 'gate',
    at: { x: 24, y: 108 },                      // the palace frontage, south of the square
    note: 'The Chalke, the Bronze House, was the great gate of the Great Palace, built by Anastasius and rebuilt by Justinian as a domed hall lined with marble and mosaic. Above its doors hung the icon of Christ Chalkites. Its removal by Leo III about 726 was the first public act of iconoclasm, and its restoration marked the end. The palace gate stays shut to pilgrims, but the icon still looks out over the square.',
  },
  {
    id: 'zeuxippus',
    label: 'THE BATHS OF ZEUXIPPUS',
    short: 'ZEUXIPPUS',   // the mini-map's short form
    kind: 'peristyle',
    area: { x: 2, y: 100, w: 13, h: 7 },        // west of the road, across from the square
    note: 'The Baths of Zeuxippus stood between the square and the Hippodrome. Founded under Septimius Severus and enlarged by Constantine, they were famed for some seventy bronze statues of gods, heroes, poets and statesmen, described in verse around the year 500. They burned in the Nika riot of 532, the same riot that destroyed the old Hagia Sophia and led Justinian to build the new one. Later the halls held a prison and a silk workshop.',
  },
  {
    id: 'cistern',
    label: 'THE BASILICA CISTERN',
    short: 'CISTERN',   // the mini-map's short form
    kind: 'cistern',
    area: { x: 2, y: 93, w: 12, h: 6 },         // west of the road, north of the baths
    water: { x: 3, y: 94, w: 10, h: 4 },        // the sunken water, leaving a dry rim
    neck: { x: 14, y: 96, w: 1, h: 2 },         // the passage in from the road
    note: 'The Basilica Cistern lay beneath the Basilica, the great hall of the law courts, the library and the university, and stored the city’s summer water. About 336 columns in twelve rows hold up its brick vault, and two carved Gorgon heads were reused as column bases among them.',
  },
  {
    id: 'hagiaEirene',
    label: 'HAGIA EIRENE',
    short: 'HAGIA EIRENE',   // the mini-map's short form
    kind: 'domeBand',
    band: { x: 28, y: 108, w: 5 },              // roofed choir hall off the square
    note: 'Hagia Eirene, the church of Holy Peace, was the city’s other great church, sharing an outer wall with Hagia Sophia and the patriarchate, and older than either. Justinian rebuilt both after the Nika fire, and Hagia Eirene still stands in Istanbul today.',
  },
];

// An interpretive route, not a reconstruction of the historical street plan.
const ROAD_SITES = [
  { id: 'aqueduct', label: 'THE AQUEDUCT OF VALENS', short: 'VALENS', kind: 'aqueduct',
    area: { x: 2, y: 48, w: 13, h: 8 },
    source: 'https://www.byzantium1200.com/aquaduct.html',
    note: 'The Aqueduct of Valens carried fresh water into the city across the valley between two of its hills. Finished in 368, it fed a great reservoir near the Forum of Theodosius, and its double tier of stone arches still strides across Istanbul today.' },
  { id: 'pantokrator', label: 'PANTOKRATOR MONASTERY', short: 'PANTOKRATOR', kind: 'monastery',
    area: { x: 20, y: 36, w: 12, h: 8 },
    source: 'https://www.byzantium1200.com/pantocra.html',
    note: 'The Monastery of Christ Pantokrator, the Almighty, was founded in the twelfth century by the emperor John II Komnenos and the empress Eirene. Its three joined churches held the tombs of the Komnenian emperors, and its monks ran a hospital for the sick of the city.' },
  { id: 'forumConstantine', label: 'THE FORUM OF CONSTANTINE', short: 'CONSTANTINE', kind: 'forum',
    area: { x: 2, y: 24, w: 13, h: 9 },
    source: 'https://www.byzantium1200.com/forum-c.html',
    note: 'Constantine’s round forum was ringed with porticoes and statues around a tall porphyry column that carried his statue. When the statue fell in 1106, Manuel I Komnenos crowned the column with a cross. The column still stands in Istanbul, scorched by fire, as Çemberlitaş.' },
  { id: 'stoudios', label: 'SAINT JOHN OF STOUDIOS', short: 'STOUDIOS', kind: 'basilica',
    area: { x: 20, y: 61, w: 12, h: 8 },
    source: 'https://www.byzantium1200.com/studion.html',
    note: 'Founded by the senator Stoudios in the fifth century, the monastery of Saint John the Baptist became the heart of Orthodox monastic life in the city. Under Saint Theodore the Studite its rule spread to Mount Athos and the Slavic lands. Its church was a long timber-roofed basilica with three aisles and galleries.' },
  { id: 'hippodrome', label: 'THE HIPPODROME', short: 'HIPPODROME', kind: 'hippodrome',
    area: { x: 2, y: 73, w: 13, h: 9 },
    source: 'https://www.byzantium1200.com/hipodrom.html',
    note: 'The city’s great racecourse, some 450 meters long, where up to 100,000 people cheered the Blue and Green chariot teams. Begun under Septimius Severus and enlarged by Constantine, it ran beside the Great Palace, and the emperor watched from the Kathisma, a lodge reached straight from the palace. The central spine was a museum of trophies: the Egyptian obelisk Theodosius raised in 390, the bronze Serpent Column cast after the Greek victory over Persia in 479 BC, and the Walled Obelisk sheathed in gilded bronze. Four gilded horses crowned the starting gates. Some 30,000 people died here in the Nika riot of 532. In 1204 the Crusaders melted its bronzes and carried the horses off to Venice.' },
  { id: 'mosaicPeristyle', label: 'THE MOSAIC PERISTYLE', short: 'PERISTYLE', kind: 'mosaicCourt',
    area: { x: 20, y: 84, w: 12, h: 8 },
    source: 'https://www.byzantium1200.com/mosaic.html',
    note: 'A colonnaded courtyard and apsed hall of the Great Palace, floored with lively mosaics of hunters, animals and scenes of country life. Later building covered the floors over, which is how they survived to be uncovered in the twentieth century.' },
].map((site) => ({ ...site,
  approach: { x: site.area.x < 15 ? 15.5 : 19.5, y: site.area.y + site.area.h / 2 },
}));
SITE_DATA.push(...ROAD_SITES);

export const HARBOURS = WING_DATA.filter((wing) => FEATURES[wing.id]);
export const SITES = SITE_DATA.filter((site) => FEATURES[site.id]);

/** Every addition a dev can switch off, in HUD index order — the port's three
 *  candidate sites first, then the monuments of the quarter — each carrying the
 *  explanation the index shows. */
export const ADDITIONS = [
  ...WING_DATA.map((w) => ({ id: w.id, label: w.label, note: w.note })),
  ...SITE_DATA.map((s) => ({ id: s.id, label: s.label, note: s.note })),
];

// ---------------------------------------------------------------------------
// Level builder
const F = '.';   // stone floor
const W = '#';   // wall
const SEA = 'W'; // open water (not walkable, rendered as sea)

function makeGrid(w, h, fill) {
  return Array.from({ length: h }, () => Array(w).fill(fill));
}

function carveRoom(g, x, y, w, h) {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) g[j][i] = F;
}

function carveRow(g, y, x0, x1) {
  for (let i = Math.min(x0, x1); i <= Math.max(x0, x1); i++) g[y][i] = F;
}

function carveCol(g, x, y0, y1) {
  for (let j = Math.min(y0, y1); j <= Math.max(y0, y1); j++) g[j][x] = F;
}

function buildLevelGrid() {
  const g = makeGrid(MAP_W, MAP_H, W);

  // --- rooms ---------------------------------------------------------------
  // The city keeps the gate court, the road and, at its foot, the square the
  // chapel stood on. The monastery test world keeps the old walk, compact:
  // court, road, the spine to the Tempter and the Brother, the Ladder chamber,
  // and the chapel just past it.
  const court    = { x: 2, y: 2, w: 10, h: 5 };            // gate court (open sky)
  const chapel   = { x: 12, y: MONASTERY ? 30 : MAP_H - 20, w: 11, h: 6 };
  const mainroad = { x: 15, y: 2, w: 5, h: chapel.y - 2 }; // the road from the court south to the chapel
  const tempter  = MONASTERY ? { x: 2, y: 14, w: 11, h: 5 } : null;           // encounter 1
  const brother  = MONASTERY ? { x: mainroad.x + mainroad.w + 1, y: 14, w: 10, h: 5 } : null; // encounter 2
  const ladder   = MONASTERY ? { x: 27, y: 22, w: 5, h: 5 } : null;          // encounter 3 + Ladder gate

  for (const r of [court, chapel, tempter, brother, ladder, mainroad]) if (r) carveRoom(g, r.x, r.y, r.w, r.h);

  // --- corridors ------------------------------------------------------------
  carveRow(g, 4, 12, 14);                                     // court -> the road
  if (MONASTERY) {
    carveRow(g, 13, 2, 30);                                   // spine: Tempter <- road -> Brother
    carveRow(g, ladder.y, mainroad.x + mainroad.w, ladder.x); // the road -> Ladder chamber
  }

  // --- the Port of Theodosius (every enabled wing) --------------------------
  // Each wing is carved from its own block: the quay walkable, the stair down
  // from the road through the sea gate to it, water filling the band beyond,
  // and any quay end flagged in `wrap` turned to water too — so a quay can read
  // as a mole standing out into the Marmara rather than as a walled pond.
  for (const wing of HARBOURS) {
    const { quay, wall, gate, stairY0, sea, wrap } = wing;
    carveRoom(g, quay.x, quay.y, quay.w, quay.h);
    for (let x = gate.x0; x <= gate.x1; x++) carveCol(g, x, stairY0, wall.y);   // the sea gate, open to the road
    for (let j = sea.y0; j <= sea.y1; j++) for (let i = sea.x0; i <= sea.x1; i++) g[j][i] = SEA;
    for (let j = quay.y; j < quay.y + quay.h; j++) {
      for (let i = 0; i < wrap.west; i++) g[j][i] = SEA;
      for (let i = 0; i < wrap.east; i++) g[j][MAP_W - 1 - i] = SEA;
    }
  }

  // --- the monumental quarter around Hagia Sophia ---------------------------
  // The courts are carved walkable out of the wall mass; the cistern keeps a dry
  // rim round its water and a neck through to the road. The monuments that stand
  // in the mass (the Milion, the Chalke, Hagia Eirene's dome) carve nothing.
  for (const site of SITES) {
    if (site.area) carveRoom(g, site.area.x, site.area.y, site.area.w, site.area.h);
    if (site.water) {
      for (let j = site.water.y; j < site.water.y + site.water.h; j++) {
        for (let i = site.water.x; i < site.water.x + site.water.w; i++) g[j][i] = SEA;
      }
    }
    if (site.neck) carveRoom(g, site.neck.x, site.neck.y, site.neck.w, site.neck.h);
  }
  if(!MONASTERY){const c=HAGIA_ENTRANCE.court;carveRoom(g,c.x,c.y,c.w,c.h);}

  // --- wood floors in chapel, brother's cell (monastery only) ---------------
  for (const [rx, ry, rw, rh] of MONASTERY ? [[chapel.x, chapel.y, chapel.w, chapel.h], [brother.x, brother.y, brother.w, brother.h]] : []) {
    for (let j = ry; j < ry + rh; j++) for (let i = rx; i < rx + rw; i++) if (g[j][i] === F) g[j][i] = '_';
  }

  const cells = new Map(); // 'i,j' -> tile
  const floorTiles = new Set(['.', '_']);
  const add = (x, y, t) => {
    if (x < 0 || y < 0 || x >= MAP_W || y >= MAP_H) return;
    if (!floorTiles.has(g[y][x])) return;
    g[y][x] = t;
    cells.set(`${x},${y}`, t);
  };

  // --- key spots (placed first so decor can't claim their cells) ------------------
  add(court.x + 2, court.y + 3, 'S');                          // pilgrim start
  if (MONASTERY) {
    add(chapel.x + 2, chapel.y + chapel.h / 2 - 1, 'E');       // elder (NPC)
    add(chapel.x + 5, chapel.y + 5, 'A');                      // confession altar
    add(tempter.x + 5, tempter.y + 1, 'K');                    // encounter 1 trigger (Tempter)
    add(brother.x + 4, brother.y + 1, 'B');                    // encounter 2 trigger (Brother)
    add(ladder.x + 2, ladder.y + 2, 'P');                      // encounter 3 trigger (Demon of Pride)
    add(ladder.x + 2, ladder.y + 4, 'L');                      // Ladder gate (goal)
  }

  // --- icons / columns -----------------------------------------------------------
  // decor codes
  const icon     = 'V';
  const pew      = 'w';
  const column   = 'c';
  const fountain = 'F';
  // (no candles — the street is open air in daylight)

  // columns
  add(18, 4, column);
  if (MONASTERY) add(28, 16, column);

  // court decor
  if(MONASTERY){
    add(court.x + 0, court.y + 0, icon);
    add(court.x + 0, court.y + 4, icon);
  }
  add(court.x + 3, court.y + 2, column);
  add(court.x + 7, court.y + 2, fountain);

  // chapel decor (monastery only; in the city the chapel's square is open)
  if (MONASTERY) {
  add(chapel.x + 2, chapel.y + 1, pew);
  add(chapel.x + 3, chapel.y + 1, pew);
  add(chapel.x + 7, chapel.y + 1, pew);
  add(chapel.x + 8, chapel.y + 1, pew);
  add(chapel.x + 2, chapel.y + 3, pew);
  add(chapel.x + 3, chapel.y + 3, pew);
  add(chapel.x + 7, chapel.y + 3, pew);
  add(chapel.x + 8, chapel.y + 3, pew);
  }

  return {
    grid: g,
    cells,
    // The harbour wings are not rooms: read them from HARBOURS, which carries
    // each wing's quay, band, gate and sea together.
    rooms: { court, chapel, tempter, brother, ladder, mainroad },
  };
}

export const LEVEL = buildLevelGrid();

export function validateLevel() {
  const problems = [];
  const { grid } = LEVEL;
  for (let j = 0; j < MAP_H; j++) if (grid[j].length !== MAP_W) problems.push(`row ${j} width ${grid[j].length}`);
  const counts = {};
  for (const row of grid) for (const t of row) counts[t] = (counts[t] || 0) + 1;
  for (const t of MONASTERY ? ['S', 'E', 'A', 'K', 'B', 'P', 'L'] : ['S']) if (!counts[t]) problems.push(`missing ${t}`);

  // Every key spot must be walkable from the pilgrim's start. The map is long
  // and its links are single cells, so a room moved along the road can strand a
  // threshold (or the Ladder chamber) without any other symptom.
  const passable = (x, y) => x >= 0 && y >= 0 && x < MAP_W && y < MAP_H
    && grid[y][x] !== W && grid[y][x] !== SEA;
  let start = null;
  for (let y = 0; y < MAP_H && !start; y++) {
    for (let x = 0; x < MAP_W; x++) if (grid[y][x] === 'S') { start = { x, y }; break; }
  }
  if (start) {
    const seen = new Set([`${start.x},${start.y}`]);
    const queue = [start];
    while (queue.length) {
      const { x, y } = queue.pop();
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy, key = `${nx},${ny}`;
        if (!seen.has(key) && passable(nx, ny)) { seen.add(key); queue.push({ x: nx, y: ny }); }
      }
    }
    for (const [key, tile] of LEVEL.cells) {
      if (!seen.has(key)) problems.push(`${tile} at ${key} is walled off from the start`);
    }
  }

  return { ok: problems.length === 0, problems, counts };
}
