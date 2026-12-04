// Bootstraps the pilgrimage: explore state + triggers + battle/ending flow.
import * as THREE from 'three';
import { LEVEL as LEVEL_CFG, validateLevel, HARBOURS, SITES, ADDITIONS, FEATURES, MONASTERY, THIS_NIGHT, PALETTE } from './config.js';
import { Materials } from './textures.js';
import { Level } from './level.js';
import { Player } from './player.js';
import { BattleSystem } from './battle/battle.js';
import { ENCOUNTERS, ENCOUNTER_ORDER } from './encounters.js';
import { Branch } from './branch.js';
import { AudioFX } from './audio.js';
import { Hud } from './hud.js';
import { Minimap } from './minimap.js';
import { ChariotRace, RACE_RESULTS } from './race.js';
import { RoadMarket, ERRANDS } from './market.js';
import { ACTIVITY_STOPS, nearbyActivity } from './activitySites.js';
import { HarbourCart } from './harbourCart.js';
import { Morning, CHURCH_STEPS } from './morning.js';
import { HagiaSophia } from './hagiaSophia.js';
import { installTouch, IS_TOUCH } from './touch.js';
import { InventoryPanel } from './inventoryPanel.js';
import { grantKeepsake } from './inventory.js';
import { pictogram, citizenPortrait } from './pictograms.js';
import { Fellowship } from './multiplayer/fellowship.js';
import { CityDelights } from './cityDelights.js';
import { canReturn } from './repentance.js';
import { Approach } from './approach.js';
import { Welcome, welcomeSeen } from './welcome.js';
import { Evening } from './thisNight.js';
import { FirstJourney } from './firstJourney.js';
import { ActivityGuide } from './activityGuide.js';
import { PlaytestNotes } from './playtestNotes.js';

// ----- content (drafted; refined in the content pass) --------------------------
const ELDER_LINES = [
  'The elder: \u201CYou come to climb the Ladder. Good. But know this —\u201D',
  '\u201CThe proud man climbs to be seen. The humble man climbs to see.\u201D',
  '\u201CWhen you fall, do not despair. Rise, and pray: Lord Jesus Christ, have mercy on me, a sinner.\u201D',
];
const FALL_TEXT = {
  tempter: 'Greed pricks the heart. The gold scatters; the demon laughs.',
  brother: 'The wound reopens. The cell grows colder.',
  pride: 'The darkness closes in. \u201CSee how strong you are,\u201D it whispers.',
};

const ENDINGS = {
  humble: {
    title: 'THE LADDER IS NOT CLIMBED',
    text(branch) {
      const t = [];
      if (branch.flag('sparedTempter')) t.push('The Tempter you spared became your defender against the next temptation — and you found you could refuse the gold. What you thought were losses were healings.');
      else t.push('You turned from the gold when it mattered. Freedom tastes better than wealth.');
      if (branch.flag('forgaveBrother')) t.push('The Brother you forgave prays for you now, from the cell you warmed.');
      else t.push('You passed the wounded man without striking. His silence blesses you.');
      t.push('At the gate, the light does not shine FOR you — it receives you. You have not conquered; you have been forgiven.');
      return t.join(' ');
    },
    verse: '"God opposes the proud, but gives grace to the humble." — James 4:6',
  },
  mixed: {
    title: 'A PARTLY-WASHED PILGRIM',
    text(branch) {
      const t = ['You climbed with one hand on the Ladder and one on your own reputation. The gate opens — but you notice you are still carrying the coins,'];
      if (branch.flag('killedTempter')) t.push('the demon\u2019s dust on your hands,');
      else t.push('the weight of what you refused to forgive,');
      t.push('and the brother\u2019s face still haunts you. The way is not closed to you, but you must walk it again, lighter.');
      return t.join(' ');
    },
    verse: '"Come to your senses, and do not sin." — 1 Corinthians 15:34',
  },
  proud: {
    title: 'THE EMPTY SUMMIT',
    text(branch) {
      const t = ['You stand where the demon stood — alone, triumphant, and utterly still. Everything is yours:'];
      if (branch.flag('killedTempter') && branch.flag('killedPride')) t.push('two victories, two dust-heaps, and a silence that follows you.');
      else t.push('the victory, the gold, and the silence.');
      t.push('No one waits at the top of your Ladder. No one ever did.');
      return t.join(' ');
    },
    verse: '"How you have fallen from heaven, O day star!" — Isaiah 14:12',
  },
};

async function boot() {
  const canvas = document.getElementById('game');
  const renderer = new THREE.WebGLRenderer({
    canvas, antialias: true, powerPreference: 'high-performance',
    preserveDrawingBuffer: true,
  });
  renderer.setSize(640, 360, false);
  renderer.setPixelRatio(1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.3;

  const scene = new THREE.Scene();
  // The city is open daylight; the monastery test area keeps its first night.
  scene.background = new THREE.Color(MONASTERY ? PALETTE.nightSky : 0x9cc9e8);
  scene.fog = MONASTERY ? new THREE.Fog(PALETTE.nightSky, 9, 40) : new THREE.Fog(0xcfe3f2, 40, 280);

  // The city draws far enough to see the length of the road; the Pilgrim Way
  // looks south through the sea gate to the harbour and its ships.
  const camera = new THREE.PerspectiveCamera(75, 640 / 360, 0.1, MONASTERY ? 80 : 300);
  // First-person look must yaw around the world-up axis before applying local
  // pitch. The default XYZ order couples these rotations and makes the horizon
  // sway diagonally after combined horizontal/vertical mouse movement.
  camera.rotation.order = 'YXZ';

  const audio = new AudioFX();
  const hud = new Hud();
  const minimap = new Minimap(document.getElementById('minimap-canvas'));
  let minimapOn = true;            // the city is long; the map is on to start with
  // The deployed dev build is built with VITE_DEBUG_DEFAULT=1, so the dev tools
  // are simply on there; any other build opts in with ?debug.
  const debugMode = import.meta.env.VITE_DEBUG_DEFAULT === '1'
    || new URLSearchParams(location.search).has('debug');
  if (debugMode) {
    document.getElementById('top-right').style.display = 'flex';
    document.getElementById('dev-hints').style.display = 'block';
  }
  const materials = new Materials();
  materials.load();

  const level = new Level(scene, materials);
  const spawns = level.build();
  const market = new RoadMarket(level);
  if (MONASTERY) { market.npcs.length = 0; market.group.visible = false; }   // no street in the monastery
  level.npcs = [...market.npcs];
  // Every addition and landmark the approach card knows about, with positions.
  const landmarks = level.landmarks();
  const player = new Player(camera, canvas, level);
  scene.add(camera);
  const evening = THIS_NIGHT ? new Evening({ scene, camera, level }) : null;

  const branch = Branch.load();
  player.id = 'player:local';
  player.inventory = branch.inventory;
  market.bindInventories(branch);
  const delights=MONASTERY?null:new CityDelights({level,player,branch,hud,audio});
  // Small, feature-owned entry signs make the new activities discoverable.
  const activitySigns=[];
  function activityLabel(stop){return canReturn(branch,stop.id)?({mosaicPeristyle:'Return to the mosaic court',harbour:'Return to the quay',forumConstantine:'Return to the Forum'})[stop.id]:stop.label;}
  for (const stop of ACTIVITY_STOPS) {
    const signCanvas = document.createElement('canvas'); signCanvas.width = 512; signCanvas.height = 96;
    const ink = signCanvas.getContext('2d'); ink.fillStyle = '#20180f'; ink.fillRect(0, 0, 512, 96);
    ink.strokeStyle = '#f3d276'; ink.lineWidth = 5; ink.strokeRect(3, 3, 506, 90);
    ink.fillStyle = '#f3d276'; ink.font = '22px monospace'; ink.textAlign = 'center';
    ink.fillText(stop.label.toUpperCase(), 256, 38); ink.font = '17px monospace'; ink.fillText('WALK UP TO BEGIN', 256, 72);
    const texture = new THREE.CanvasTexture(signCanvas);
    const marker = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture }));
    marker.name = `activity-${stop.id}`; marker.position.set(stop.x, 2.6, stop.z); marker.scale.set(3.4, 0.64, 1);
    let shown=stop.label;
    activitySigns.push(()=>{marker.visible=!welcome?.active&&!firstJourney?.active;const label=activityLabel(stop);if(label===shown)return;shown=label;ink.fillStyle='#20180f';ink.fillRect(0,0,512,96);ink.strokeStyle='#f3d276';ink.lineWidth=5;ink.strokeRect(3,3,506,90);ink.fillStyle='#f3d276';ink.font='22px monospace';ink.fillText(label.toUpperCase(),256,38);ink.font='17px monospace';ink.fillText('WALK UP TO BEGIN',256,72);texture.needsUpdate=true;});
    const owner=level.featureGroups[stop.id];if(owner){marker.position.y=2.6+level.groundHeight(stop.x,stop.z)-owner.position.y;owner.add(marker);}
  }
  level.setLadderRevealed(!!branch.encountersDone.pride);
  const battle = new BattleSystem();
  // The chariot race in the Hippodrome, wherever that site is built.
  const hippodrome = SITES.find((s) => s.kind === 'hippodrome');
  const race = hippodrome ? new ChariotRace(level, hippodrome, camera, audio, hud) : null;
  const raceOpen = () => !!race && FEATURES[hippodrome.id] !== false;

  const v = validateLevel();
  if (!v.ok) console.warn('level problems:', v.problems);

  // ----- state -------------------------------------------------------------------
  let state = 'menu';            // menu | explore | battle | race | raceResult | fall | confess | ending | paused
  let clickWalking = false;
  let firstJourney = null;
  const approach = new Approach();
  function approachTargets() {
    if (MONASTERY || firstJourney?.active) return [];
    // Only named vendors/workers open conversations; passing crowds never
    // interrupt the walk. Entrances remain at the existing signed thresholds.
    const visible = target => {
      const dx = target.x - player.pos.x, dz = target.z - player.pos.z;
      const distance = Math.hypot(dx, dz);
      return distance < 0.1 || level.raycast(player.pos.x, camera.position.y, player.pos.z,
        dx / distance, 0, dz / distance, distance) >= distance - 0.1;
    };
    const targets = ACTIVITY_STOPS.filter(stop => FEATURES[stop.id] !== false).map(stop => ({
      ...stop, id: `activity:${stop.id}`, radius: 3.2,
      available: () => visible(stop) && (stop.id !== 'harbour' || canReturn(branch, stop.id) || harbourCart.canBoard(player.pos)),
      enter: () => startActivity(stop),
    }));
    for (const npc of market.npcs) if (npc.trade) targets.push({
      id: `vendor:${npc.id}`, x: npc.x, z: npc.z, radius: 3.2,
      available: () => visible(npc), enter: () => showMarket(npc),
    });
    if (raceOpen()) targets.push({
      id: 'race', x: race.me.x + 1.1, z: race.me.z, radius: 2.9,
      available: () => race.canBoard(player.pos), enter: startRace,
    });
    return targets;
  }
  function acknowledgeApproach(id) { approach.suppress(id, player.pos, approachTargets()); }
  let resumeTo = 'explore';      // where CONTINUE on the rest screen goes back to
  let fellowshipReturn = 'explore';
  const fellowship = new Fellowship({
    parent: document.body, level, player,
    endpoint: import.meta.env.VITE_MULTIPLAYER_URL || (import.meta.env.DEV ? 'ws://127.0.0.1:8787/ws' : ''),
    open: () => {
      if (!['menu', 'explore', 'paused'].includes(state)) return false;
      fellowshipReturn = state; state = 'fellowship';
      player.clearKeys(); player.unlock(); hud.hidePrompt(); return true;
    },
    close: () => {
      state = fellowshipReturn; player.clearKeys();
      if (state === 'explore' && !clickWalking) player.lock();
    },
    notify: message => hud.message(message, 4000),
  });
  let startTime = 0;
  let elderIdx = 0;
  let elderCooldown = 0;
  let confessCooldown = 0;
  const armed = { tempter: true, brother: true, pride: true };
  let battleEncounterId = null;
  let encounterReturnPos = null;
  const leaveEncounterButton = document.createElement('button');
  leaveEncounterButton.id = 'leave-encounter';
  leaveEncounterButton.className = 'btn';
  leaveEncounterButton.textContent = 'Leave · Q / Esc';
  leaveEncounterButton.style.cssText = 'position:absolute;right:14px;bottom:34px;z-index:8;font-size:11px;padding:6px 10px;letter-spacing:0;display:none';
  leaveEncounterButton.onclick = leaveEncounter;
  document.getElementById('stage').appendChild(leaveEncounterButton);
  let activeVendor = null;
  let inventoryReturn = 'explore';
  const inventoryPanel = new InventoryPanel(document.getElementById('confess-screen').parentElement, () => {
    state = inventoryReturn;
    if (state === 'market') marketScreen.style.display = 'flex';
    inventoryPanel.hide();
    player.clearKeys();
    if (state !== 'market' && !clickWalking && !welcome?.active && !firstJourney?.active) player.lock();
  });
  function showInventory(npc = null) {
    if (!['explore', 'market'].includes(state)) return;
    inventoryReturn = state;
    if (state === 'market') marketScreen.style.display = 'none';
    state = 'inventory';
    player.clearKeys(); player.unlock(); hud.hidePrompt();
    inventoryPanel.show(player.inventory, npc, branch);
  }
  let marketChoices = [];
  const marketScreen = document.createElement('div');
  marketScreen.className = 'screen';
  marketScreen.id = 'market-screen';
  marketScreen.style.display = 'none';
  marketScreen.style.overflowY = 'auto';
  marketScreen.setAttribute('role', 'dialog');
  marketScreen.setAttribute('aria-modal', 'true');
  marketScreen.setAttribute('aria-label', 'Market conversation');
  document.getElementById('confess-screen').parentElement.appendChild(marketScreen);
  const errandHud = document.getElementById('errand-info');
  const playDock = document.createElement('div');
  playDock.id = 'world-play-dock'; document.getElementById('hud').appendChild(playDock);
  function arrangePlayHud() {
    const playing = ['activity', 'cart', 'race', 'sophia'].includes(state)
      || (state === 'paused' && ['activity', 'cart', 'race', 'sophia'].includes(resumeTo));
    playDock.style.display = playing ? 'flex' : 'none';
    for (const id of ['msg', 'world-activity-hud', 'site-activity-hud', 'palace-activity-hud', 'cart-hud', 'race-hud', 'race-call', 'engage-prompt', 'choice-card']) {
      const el = document.getElementById(id); if (!el) continue;
      const parent = playing ? playDock : document.getElementById(['engage-prompt', 'choice-card'].includes(id) ? 'explore-info' : 'hud');
      if (el.parentElement !== parent) parent.appendChild(el);
    }
  }
  // One coordinator per activity module, built on first entry and kept.
  let activities = null;
  const coordinators = new Map();
  const morning = new Morning({branch,player,hud,audio,market,onArrival:(title,text)=>{
    state='ending';player.clearKeys();player.unlock();hud.showEnding(title,text,'“Let us attend.”',true);
  },onNight:()=>startEncounter('death')});
  const churchCanvas=document.createElement('canvas');churchCanvas.width=512;churchCanvas.height=96;
  const churchInk=churchCanvas.getContext('2d');churchInk.fillStyle='#20180fe6';churchInk.fillRect(0,0,512,96);
  churchInk.fillStyle='#f3d276';churchInk.font='24px monospace';churchInk.textAlign='center';churchInk.fillText('HAGIA SOPHIA',256,38);churchInk.fillText('WALK THROUGH THE DOORS',256,74);
  const churchSign = new THREE.Mesh(new THREE.PlaneGeometry(4.5,0.85),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(churchCanvas)}));
  churchSign.name='hagia-sophia-door-sign';churchSign.rotation.y=-Math.PI/2;
  churchSign.position.set(level.hagiaEntrance?level.hagiaEntrance.wallX-3:CHURCH_STEPS.x,3.9,CHURCH_STEPS.z);churchSign.visible=!MONASTERY;level.group.add(churchSign);
  // Hagia Sophia is a world of its own: its own scene, walked with the same
  // pilgrim, where Chrysostom preaches the next homily on every visit. The
  // first visit of a morning is the arrival; its card waits until you leave.
  const sophia = new HagiaSophia({ audio });
  let sophiaArrival = false, sophiaHeard = false, sophiaHeardAll = false, sophiaViaLink = false;
  const nearChurch = () => Math.hypot(player.pos.x - CHURCH_STEPS.x, player.pos.z - CHURCH_STEPS.z) < 3;
  async function enterSophia({ homilyId = null } = {}) {
    if (state !== 'explore') return;
    // A direct link (?sophia) visits the church; it is not the morning's arrival.
    sophiaArrival = !!morning.run && !morning.run.arrived && !sophiaViaLink;
    if (sophiaArrival) morning.attend();
    sophiaHeard = false; sophiaHeardAll = false;
    state = 'sophia';
    player.clearKeys(); hud.hidePrompt(); hud.showSiteCard(false); hud.setRoom('Hagia Sophia');
    audio.stopAmbient();
    // Say what the church is for, in place of whatever the road last said.
    hud.message('St. John Chrysostom is preaching from the ambo. At the candle stand just to your left (gold marker), the tall candle is for sale: set it in front where the whole church can see your gift (2). Walk through the doors behind you to return to the city.', 8000);
    state = 'sophia'; player.unlock(); activityGuide.enter('sophia');
    return sophia.enter({ camera, player, homilyId });
  }
  function exitSophia() {
    sophia.leave({ camera, player });
    player.clearKeys();
    const outside = level.hagiaEntrance ?? CHURCH_STEPS;
    player.pos.set(outside.x - 0.7, 0, outside.z); player.vel.set(0, 0, 0);
    camera.position.set(player.pos.x, camera.position.y, player.pos.z);
    camera.rotation.set(0, Math.PI / 2, 0);   // back out the doors, facing the city
    state = 'explore';
    hud.setRoom(roomLabel());
    audio.startAmbient();
    if (sophiaArrival) { sophiaArrival = false; morning.arrive(); }
    else if (sophiaViaLink) {
      const lit = sophia.lit?.length ?? 0, candles = lit ? ` You lit ${lit === 1 ? 'a candle' : `${lit} candles`} in the sand.` : '';
      const heard = sophiaHeardAll ? 'You heard St. John Chrysostom to the end.' : 'You left while St. John Chrysostom was still preaching; he will preach again on your next visit.';
      state = 'ending'; player.clearKeys(); player.unlock();
      if (sophia.candleChoice === 'proud') hud.showEnding('THE TALLEST FLAME',
        `Your tall candle burned brightest at the stand, and people turned to see whose it was. The widow’s thin candle stood at the rim, where you moved it. ${heard}`,
        '“This poor widow has put in more than all those who are contributing to the offering box.” – Mark 12:43', true);
      else if (sophia.candleChoice === 'humble') hud.showEnding('TWO SMALL FLAMES',
        `You set a thin candle beside the widow’s, and she nodded to you. Nobody turned to look, and two small flames burned together. ${heard}`,
        '“She out of her poverty has put in everything she had.” – Mark 12:44', true);
      else hud.showEnding(sophiaHeardAll ? 'THE WORD RECEIVED' : 'STEPPED OUT EARLY',
        sophiaHeardAll ? `You stood with the congregation while St. John Chrysostom preached, and heard him to the end.${candles} The doors open onto the city again.`
          : `You left Hagia Sophia while St. John Chrysostom was still preaching.${candles} He will preach again on your next visit.`,
        '“Blessed are those who hear the word of God and keep it.” – Luke 11:28', true);
    }
    sophiaViaLink = false;
  }
  const harbourCart = new HarbourCart({ level, player, camera, branch, hud,
    onDelivery:()=>morning.reward('harbour',10),
    leave: () => { state = 'explore'; hud.setRoom(roomLabel()); },
  });
  const activityGuide = new ActivityGuide({ player, camera, hud, wayTo, context: () => ({
    kind: state,
    id: state === 'activity' ? activities?.active?.id : state === 'cart' ? 'harbour' : state,
    owner: state === 'activity' ? activities : state === 'cart' ? harbourCart : state === 'race' ? race : sophia,
    repair: state === 'activity' && activities?.active && canReturn(branch, activities.active.id),
    goal: () => state === 'activity' ? activities?.goal?.() : state === 'cart' ? { x: 34, z: 359.5 }
      : state === 'sophia' ? (sophia.candleChoice ? sophia.doorBeacon?.position : sophia.stand?.position) : null,
  }) });
  function startCart() {
    if (state !== 'explore' || !harbourCart.canBoard(player.pos)) return;
    state = 'cart'; hud.showExplore(); hud.setRoom('The Port of Theodosius'); harbourCart.start();
    activityGuide.enter('harbour'); player.unlock();
  }
  async function startActivity(stop) {
    if (state !== 'explore' || firstJourney?.active || FEATURES[stop.id] === false) return;
    acknowledgeApproach(`activity:${stop.id}`);
    if (stop.id === 'harbour'&&!canReturn(branch,stop.id)) { startCart(); return; }
    state = 'activityLoading';
    hud.showExplore();
    player.clearKeys(); player.unlock(); hud.hidePrompt();
    try {
      // Each stop names its module; a module's default export coordinates
      // every stop that loads it, and `room` names the place being played.
      const module = canReturn(branch,stop.id)?await import('./activities/repentance.js'):await stop.load();
      const Coordinator = module.default;
      activities = coordinatorFor(Coordinator);
      state = 'activity';
      activities.start(stop);
      faceActivity(stop);
      activityEntry = { x: player.pos.x, z: player.pos.z, yaw: camera.rotation.y };
      hud.setRoom(activities.room ?? module.ROOM);
      activityGuide.enter(stop.id);
    } catch (error) {
      state = 'explore';
      hud.message('This activity could not load. Walk away and return to try again.', 3500);
      console.error(error);
    }
  }
  function coordinatorFor(Coordinator){
    if(coordinators.has(Coordinator))return coordinators.get(Coordinator);
    const coordinator=new Coordinator({
        level, player, hud, branch, audio, harbourCart, parent: document.getElementById('hud'),
        leave: async ({ walkingAway = false } = {}) => {
          state = 'explore'; hud.setRoom(roomLabel());
          if (!walkingAway) { player.clearKeys(); if (!clickWalking) await player.lock(); else player.unlock(); }
        },
        onResult: () => { hud.setMeters(branch.pride, branch.grace); hud.revealMeters(); morning.reward(`activity:${activities.active.id}`, 6); },
      });
    coordinators.set(Coordinator,coordinator);return coordinator;
  }
  // Turn the pilgrim toward the court on entry: the sign stands at the road edge,
  // and a direct link (?play=) lands there facing up the road, away from the work.
  let activityEntry = null, raceQuitAt = 0, sophiaLeaveAt = 0;
  function faceActivity(stop) {
    let c = activities.focus ?? activities.center ?? null;
    const a = activities.area;
    if (!c && a && a.minX !== undefined) c = { x: (a.minX + a.maxX) / 2, z: (a.minZ + a.maxZ) / 2 };
    if (!c) {
      const f = SITES.find((site) => site.id === stop.id)?.area;
      if (f) c = { x: (f.x + f.w / 2) * 3, z: (f.y + f.h / 2) * 3 };
    }
    if (!c || Math.hypot(c.x - player.pos.x, c.z - player.pos.z) < 1) return;
    camera.rotation.set(0, Math.atan2(-(c.x - player.pos.x), -(c.z - player.pos.z)), 0);
  }
  // Walking out of a court ends its activity. Near the edge, say so first.
  const EDGE_PROBES = Array.from({ length: 8 }, (_, i) => [Math.sin(i * Math.PI / 4) * 2.5, Math.cos(i * Math.PI / 4) * 2.5]);
  function warnAtActivityEdge() {
    if (!activities?.active || !activities.inArea || activities.game?.done) return;
    const { x, z } = player.pos;
    let near = false;
    for (const [dx, dz] of EDGE_PROBES) {
      player.pos.x = x + dx; player.pos.z = z + dz;
      if (!activities.inArea()) { near = true; break; }
    }
    player.pos.x = x; player.pos.z = z;
    const el = hud.el.prompt;
    if (near && el && el.style.display !== 'none' && !el.textContent.includes('Edge of')) {
      el.textContent = `Edge of ${(activities.room ?? 'the court').replace(/^The /, 'the ')}: a few more steps leave it · ${el.textContent}`;
    }
  }
  async function closeMarket() {
    marketScreen.style.display = 'none';
    activeVendor = null;
    marketChoices = [];
    state = 'explore';
    player.clearKeys();
    if (!clickWalking) await player.lock();
  }
  function showMarket(npc, { handoff = null } = {}) {
    acknowledgeApproach(`vendor:${npc.id}`);
    activeVendor = npc;
    state = 'market';
    player.clearKeys();
    player.unlock();
    hud.hidePrompt();
    marketScreen.replaceChildren();
    marketScreen.style.display = 'flex';
    const title = document.createElement('h2');
    title.textContent = npc.name;
    const text = document.createElement('p');
    const conversation = market.conversation(npc, branch, { handoff });
    marketChoices = conversation.choices;
    text.textContent = conversation.paragraphs.join(' ') + (morning.run ? ` Your purse holds ${morning.run.gold} gold.` : '');
    const header=document.createElement('div');header.className='conversation-heading';header.append(portraitOf(npc),title);
    marketScreen.append(header);
    const goods=document.createElement('div');goods.className='conversation-goods';const goodsLabel=document.createElement('span');goodsLabel.textContent=npc.trade.goods==='work'?'Work supplies':npc.trade.goods;goods.append(pictogram(npc.trade.goods),goodsLabel);marketScreen.append(goods,text);
    const errand=market.activeErrand(branch);
    if(errand?.from===npc.id||errand?.to===npc.id){const delivery=document.createElement('div');delivery.className='conversation-delivery';const label=document.createElement('span');const target=market.npcs.find(n=>n.id===errand.to);label.textContent=`${errand.parcel} → ${target?.name??'recipient'}`;delivery.append(pictogram(`parcel:${errand.id}`),label);marketScreen.append(delivery);}
    const button = (label, action, icon = null) => {
      const b = document.createElement('button'); b.className = 'btn'; b.textContent = label; b.onclick = action;
      if(icon){b.prepend(pictogram(icon));b.classList.add('illustrated-choice');}
      marketScreen.appendChild(b); return b;
    };
    for (const [i, choice] of marketChoices.entries()) button(`${i + 1} · ${choice.label}`, () => resolveMarket(choice.action),['accept','deliverQuietly','deliverForPraise'].includes(choice.action)?`parcel:${(errand??ERRANDS.find(e=>e.from===npc.id))?.id}`:null);
    // The shoes are offered once they can be bought; earning gold says where.
    if(morning.run && !morning.run.boots && morning.run.gold>=20 && !handoff) {
      button('Buy swift shoes · 20 gold (+15% walking speed)',()=>{
        if(morning.buyShoes())showMarket(npc);
      },'swiftShoes');
    }
    button('Leave · Escape', closeMarket);
    button('Inspect belongings', () => showInventory(npc),'basket');
    marketScreen.querySelector('button').focus();
  }
  function portraitOf(npc){
    const index=market.npcs.indexOf(npc),tunic=new THREE.Color(),skin=new THREE.Color();
    market.bodies.getColorAt(index,tunic);market.heads.getColorAt(index,skin);
    return citizenPortrait(tunic.getStyle(),skin.getStyle());
  }
  function resolveMarket(choice) {
    if (!activeVendor || !marketChoices.some(c => c.action === choice)) return;
    const changed = ['humble', 'proud'].includes(choice)
      ? market.choose(activeVendor, choice, branch)
      : market.errandAction(activeVendor, choice, branch);
    if (!changed) return;
    if(choice==='proud') morning.reward(`market:${activeVendor.id}`,5);
    hud.setMeters(branch.pride, branch.grace);
    if (choice !== 'accept') hud.revealMeters();
    const handoff = ['deliverQuietly', 'deliverForPraise'].includes(choice)
      ? ERRANDS.find((e) => e.to === activeVendor.id && ['quiet', 'praise'].includes(branch.flags[`errand:${e.id}`])) : null;
    showMarket(activeVendor, { handoff });
  }

  player.setStart(spawns.S[0]);
  // Face the fountain and chapel route, not the north wall. The first frame
  // should invite movement into the pilgrimage.
  camera.rotation.y = -Math.PI / 2;
  hud.setMeters(branch.pride, branch.grace);
  if (branch.pride > 0 || branch.grace > 0) hud.revealMeters();
  hud.setRoom('The Gate Court');

  // ----- trigger positions ----------------------------------------------------------
  const triggerPos = (key) => spawns[key]?.[0];
  const TRIGGER_KEY = { tempter: 'K', brother: 'B', pride: 'P' };

  /** Pressing E near a figure engages it (enemy threshold, elder, altar). */
  // A signed passage in the gate court joins the city and the monastery test
  // area; crossing reloads into the other world, each with its own save.
  const passageAt = (() => { const c = LEVEL_CFG.rooms.court; return { x: (c.x + 5.5) * 3, z: (c.y + 4.5) * 3 }; })();
  // The passage is a dev's door: a player's first sign should not lead out of
  // the game. It shows with ?debug in the address, and in the monastery itself
  // (the way back); ?monastery still opens the test area directly.
  const passageOpen = MONASTERY || new URLSearchParams(location.search).has('debug');
  let passageSign = null;
  const nearPassage = () => passageOpen && Math.hypot(player.pos.x - passageAt.x, player.pos.z - passageAt.z) < 2.2;
  if (passageOpen) {
    const signCanvas = document.createElement('canvas'); signCanvas.width = 512; signCanvas.height = 96;
    const ink = signCanvas.getContext('2d'); ink.fillStyle = '#20180f'; ink.fillRect(0, 0, 512, 96);
    ink.strokeStyle = '#f3d276'; ink.lineWidth = 5; ink.strokeRect(3, 3, 506, 90);
    ink.fillStyle = '#f3d276'; ink.font = '22px monospace'; ink.textAlign = 'center';
    ink.fillText(MONASTERY ? 'BACK TO CONSTANTINOPLE' : 'TEST AREA · OLD MONASTERY', 256, 38);
    ink.font = '17px monospace'; ink.fillText('APPROACH · E', 256, 72);
    const sign = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(signCanvas) }));
    sign.name = 'world-passage-sign'; sign.position.set(passageAt.x, 2.6, passageAt.z); sign.scale.set(3.4, 0.64, 1);
    passageSign = sign;
    level.group.add(sign);
  }
  function crossWorlds() {
    const q = new URLSearchParams(location.search);
    if (MONASTERY) q.delete('monastery'); else q.set('monastery', '');
    location.search = q.toString().replace(/monastery=(&|$)/, 'monastery$1');
  }

  function tryEngage() {
    if (state !== 'explore' || firstJourney?.active) return;
    if (nearPassage()) { crossWorlds(); return; }
    if(nearChurch()){enterSophia();return;}
    if (armed.tempter && near('K', 2.4)) { startEncounter('tempter'); return; }
    if (armed.brother && near('B', 2.4)) { startEncounter('brother'); return; }
    if (armed.pride && near('P', 2.4)) { startEncounter('pride'); return; }
    if (raceOpen() && race.canBoard(player.pos)) { startRace(); return; }
    const stop = nearbyActivity(player.pos, FEATURES);
    if (stop) { startActivity(stop); return; }
    if(delights?.near()?.kind==='choir'){startActivity(ACTIVITY_STOPS.find(s=>s.id==='hagiaEirene'));return;}
    if(delights?.interact())return;
    const citizen = !near('E', 2.6) && !near('A', 2.6) && market.nearest(player.pos);
    if (citizen) {
      if (citizen.trade) showMarket(citizen);
      else hud.message(`${citizen.name}: “${citizen.line}”`, 6500, portraitOf(citizen));
      return;
    }
    if (near('E', 2.4) && elderCooldown <= 0) {
      hud.message(ELDER_LINES[elderIdx % ELDER_LINES.length], 3200);
      if (elderIdx < ELDER_LINES.length) {
        branch.addGrace(2);
        hud.revealMeters();
      }
      elderIdx++;
      elderCooldown = 6;
      return;
    }
    if (near('A', 2.4) && confessCooldown <= 0) {
      state = 'confess';
      hud.showConfess('\u201CConfess your wanderings, child, and be restored.\u201D');
    }
  }
  const near = (key, r = 1.4) => {
    const p = triggerPos(key);
    if (!p) return false;
    return Math.hypot(player.pos.x - p.x, player.pos.z - p.z) < r;
  };

  function startEncounter(id) {    if (state !== 'explore' || firstJourney?.active) return;
    encounterReturnPos = player.pos.clone();
    const def = ENCOUNTERS[id];
    state = 'battle';
    battleEncounterId = id;
    hud.setRoom(def.room);
    // Free the mouse for the battle and hide the monastery so only the 2D
    // screen shows.
    player.unlock();
    player.clearKeys();
    hud.hidePrompt();
    level.group.visible = false;
    battle.start(def, { hud, branch, audio, player, level, scene, renderer, camera });
  }

  function leaveEncounter() {
    if (state !== 'battle' || battle.done || battleEncounterId === 'death') return;   // midnight cannot be walked away from
    battle.keys = {};
    battle.dispose();
    level.group.visible = true;
    player.clearKeys();
    if (encounterReturnPos) player.setStart(encounterReturnPos);
    player.vel.set(0, 0, 0);
    branch.save();
    state = 'explore';
    hud.showExplore();
    hud.setRoom(roomLabel());
    hud.message('You step away. The encounter waits if you choose to return.', 2600);
    leaveEncounterButton.style.display = 'none';
    // Leave mouse capture to the next click, just like other exploration screens.
  }

  /** ?thisnight: the burial card, from how the candle was spent and how the night was met. */
  function finishNight(outcome) {
    level.group.visible = true;
    player.clearKeys(); player.unlock();
    state = 'ending';
    const { grace, pride } = branch, peace = outcome === 'spared';
    const [title, line] = !peace ? ['TAKEN UNREADY', 'The night came, and you were still fighting it.']
      : grace - pride >= 8 ? ['RICH TOWARD GOD', 'You spent the candle on other people. It turns out that was the treasure.']
      : pride - grace >= 8 ? ['THE BARNS STAND FULL', 'Mercy found you at the end, but you left most of yourself in the barns.']
      : ['A PARTLY-WASHED SOUL', 'Some things were mended today. Some were left for God to mend.'];
    const facts = morning.burialFacts();
    hud.showEnding(title, `${line} At your burial the city remembered: ${facts.length ? facts.join(' ') : 'almost nothing. Nobody noticed the day was different.'} Your ${morning.run.gold} gold stays on the table. “Then whose shall those things be, which thou hast provided?”${peace ? ' Christ is risen, and life reigns.' : ''}`,
      '“So is he that layeth up treasure for himself, and is not rich toward God.” – Luke 12:21');
    if (peace) audio.win(); else audio.fallSting();
  }

  function finishEncounter(outcome) {
    if (battleEncounterId === 'death') return finishNight(outcome);
    const def = ENCOUNTERS[battleEncounterId];
    const id = battleEncounterId;
    level.group.visible = true; // bring the monastery back after any outcome
    player.clearKeys();         // a key released during battle never reached us
    if (outcome === 'spared' || outcome === 'defeated') {
      // the threshold is passed — its world figure departs
      const we = level.worldEnemies[id];
      if (we) { we.sprite.mesh.visible = false; we.shadow.mesh.visible = false; }
      branch.encountersDone[id] = outcome;
      if (id === 'pride') level.setLadderRevealed(true);
      armed[id] = false;
      const o = def.outcomes?.[outcome] ?? {};
      if (o.grace) branch.addGrace(o.grace);
      if (o.pride) branch.addPride(o.pride);
      if (o.flags) for (const k of o.flags) branch.setFlag(k);
      branch.save();
      const thresholdMessages = {
        tempter: {
          spared: 'The Tempter shrinks back into the dark. The way onward opens.',
          defeated: 'Counterfeit coins settle into dust. The way opens, but the chamber feels colder.',
        },
        brother: {
          spared: 'The Brother turns, and for a moment, the cell is warm.',
          defeated: 'The Brother lies still. The way opens, and the cell keeps its cold.',
        },
        pride: {
          spared: 'The darkness thins. Follow the gold path to THE LADDER.',
          defeated: 'The shadow breaks. Follow the gold path to THE LADDER.',
        },
      };
      hud.message(thresholdMessages[id]?.[outcome] ?? 'The threshold is passed.', 2600);
      state = 'explore';
      hud.showExplore();
    } else if (outcome === 'fell') {
      branch.defeats += 1;
      branch.save();
      state = 'fall';
      hud.showFall(FALL_TEXT[id] ?? 'The pilgrim falls.');
      // step the pilgrim back so the trigger re-arms
      armed[id] = true;
      const t = triggerPos(TRIGGER_KEY[id] ?? 'K');
      player.pos.set(t.x + 2.2, 0, t.z + 2.2);
      player.vel.set(0, 0, 0);
    }
    hud.setMeters(branch.pride, branch.grace);
    hud.revealMeters();
  }

  function startRace() {
    if (state !== 'explore' || firstJourney?.active) return;
    acknowledgeApproach('race');
    state = 'race';
    player.clearKeys();
    hud.hidePrompt();
    hud.setRoom('The Hippodrome');
    race.start();
    activityGuide.enter('race'); player.unlock();
  }

  /** The race is over: the result screen (moving the meters the first time
   *  only, like the confession's grace), or straight back onto the sand if
   *  the pilgrim stepped down mid-race. */
  function finishRace(res) {
    if (state !== 'race') return;
    race.restoreCamera();
    if (res.outcome === 'abandoned') {
      stepDownFromChariot();
      hud.message('You hand back the reins. The crowd whistles, then forgets you.', 2600);
      return;
    }
    const r = RACE_RESULTS[res.outcome];
    if(['won','placed'].includes(res.outcome)) morning.reward('race',20);
    let note = '(You have raced before; the meters do not move again.)';
    if (!branch.flag('raced')) {
      branch.setFlag('raced');
      if (r.flag) branch.setFlag(r.flag);
      if (r.pride) { branch.addPride(r.pride); note = `(+${r.pride} pride)`; }
      if (r.grace) { branch.addGrace(r.grace); note = `(+${r.grace} grace)`; }
      const kept = res.outcome === 'helped' ? 'humble' : res.outcome === 'won' ? 'proud' : null;
      const keepsake = kept && grantKeepsake(branch.inventory, 'hippodrome', kept);
      if (keepsake) note += ` Added to your satchel: ${keepsake}.`;
      branch.save();
      hud.setMeters(branch.pride, branch.grace);
      hud.revealMeters();
    }
    state = 'raceResult';
    player.unlock();
    hud.showRace(false);
    hud.showRaceResult(r.title, `${r.text(res.place, res.passed)} ${note}`, r.verse);
    if (res.outcome === 'helped') audio.mercy(); else audio.win();
  }

  /** Back on foot on the north straight, the chariots home on their line. */
  function stepDownFromChariot() {
    race.reset();
    const spot = race.stepDownSpot();
    player.clearKeys();
    player.setStart(new THREE.Vector3(spot.x, 0, spot.z));
    camera.rotation.set(0, spot.yaw, 0);
    state = 'explore';
    hud.showExplore();
  }

  function confess() {
    const receivesGrace = !branch.confessionGraceReceived;
    branch.hp = 20;
    if (receivesGrace) {
      branch.addGrace(6);
      branch.confessionGraceReceived = true;
    }
    branch.confessions += 1;
    branch.provisions = 3;
    branch.save();
    state = 'explore';
    hud.showExplore();
    hud.setMeters(branch.pride, branch.grace);
    if (receivesGrace) hud.revealMeters();
    hud.message(
      receivesGrace
        ? '\u201CGo in peace, child. Rise, and sin no more.\u201D (+6 grace)'
        : '\u201CGrace is not a tally. Your heart is restored; now walk.\u201D',
      3000,
    );
    // step off the altar so it doesn't re-trigger
    const a = triggerPos('A');
    player.pos.set(a.x - 2.2, 0, a.z);
    player.vel.set(0, 0, 0);
    confessCooldown = 4;
  }

  function finishEnding() {
    const d = branch.disposition();
    const e = ENDINGS[d];
    state = 'ending';
    player.unlock();
    hud.showEnding(e.title, e.text(branch), e.verse);
    audio.win();
  }

  // ----- input ------------------------------------------------------------------------
  window.addEventListener('keydown', (e) => {
    playtestNotes.input(e, state);
    if (state === 'playtestFeedback') { playtestNotes.key(e); return; }
    if (['activity', 'cart', 'race', 'sophia'].includes(state)) activityGuide.key(e);
    if (state === 'firstJourneyEnd') { firstJourney.key(e); return; }
    if (state === 'fellowship') { fellowship.key(e); return; }
    if (state === 'help') { helpKey(e); return; }
    if (state === 'explore' && e.code === 'KeyH' && !e.repeat) { e.preventDefault(); showHelp(); return; }
    if (e.code === 'Slash' && debugMode && !e.repeat) { devHintsEl.classList.toggle('open'); return; }
    if (state === 'inventory') { inventoryPanel.key(e); return; }
    if (state === 'explore' && e.code === 'KeyI' && !e.repeat) {
      e.preventDefault(); showInventory(market.nearest(player.pos)); return;
    }
    if(state==='journal') {if(e.code==='KeyJ'||e.code==='Escape'){morning.journal.style.display='none';state='explore';player.clearKeys();}return;}
    if(state==='explore'&&morning.run&&!e.repeat){
      if(e.code==='KeyC'){morning.clock=!morning.clock;return;}
      if(e.code==='KeyJ'){state='journal';player.clearKeys();player.unlock();morning.refreshJournal();morning.journal.style.display='flex';return;}
    }
    if (state === 'cart') { harbourCart.key(e, true); return; }
    if (state === 'activity') {
      // R retries from where the activity began, facing its court again.
      if (e.code === 'KeyR' && !e.repeat && activityEntry && activities?.active) {
        player.pos.set(activityEntry.x, 0, activityEntry.z); player.vel.set(0, 0, 0);
        camera.position.set(activityEntry.x, camera.position.y, activityEntry.z);
        camera.rotation.set(0, activityEntry.yaw, 0);
      }
      activities.key(e, true); return;
    }
    if (state === 'activityLoading') return;
    if (state === 'market') {
      if (e.repeat) return;
      if (/^Digit[1-9]$/.test(e.code)) {
        const choice = marketChoices[Number(e.code.slice(5)) - 1];
        if (choice) resolveMarket(choice.action);
      }
      else if (e.code === 'Escape') closeMarket();
      return;
    }
    if (state === 'sophia') {
      if (e.code === 'KeyQ' && !e.repeat) { exitSophia(); return; }
      if (e.code === 'KeyE' && !e.repeat && sophia.nearDoor(player.pos)) {
        // While the homily is still read, ask once before walking out on it.
        if (sophiaHeardAll || !sophia.speaking || performance.now() - sophiaLeaveAt < 3000) { sophiaLeaveAt = 0; exitSophia(); }
        else { sophiaLeaveAt = performance.now(); hud.message('The homily is still being read. Leave now? Press E again.', 3000); }
      }
      else if (['KeyE', 'Digit1', 'Numpad1', 'Digit2', 'Numpad2'].includes(e.code) && !e.repeat && sophia.nearCandles(player.pos)) {
        // The widow's candle (Mark 12:41-44): 2 buys the tall candle and sets it in her place, 1 or E lights a thin one beside hers.
        const proud = e.code === 'Digit2' || e.code === 'Numpad2';
        if (!sophia.candleChoice) {
          const first = !branch.flag('sophiaCandle'), outcome = proud ? 'proud' : 'humble';
          if (proud) sophia.setTallCandle(); else sophia.lightBeside();
          if (first) { branch.setFlag('sophiaCandle', outcome); if (proud) branch.addPride(3); else branch.addGrace(2); branch.save(); hud.setMeters(branch.pride, branch.grace); hud.revealMeters(); }
          const tail = first ? (proud ? ' (+3 pride)' : ' (+2 grace)') : ' (Practice: meters unchanged.)';
          if (proud) { audio._t?.(523, 0.5, 'triangle', 0.09); audio._t?.(784, 0.6, 'triangle', 0.07); }
          else audio._t?.(880, 0.25, 'sine', 0.05);
          hud.message(proud
            ? `You pay for the tall candle and set it in the middle of the stand, moving the widow’s thin one to the rim. Heads turn to your bright flame.${tail}`
            : `You light a thin candle and set it beside the widow’s. She nods to you, and nobody else turns to look.${tail}`, 6000);
        } else if (proud) hud.message(sophia.candleChoice === 'proud' ? 'Your tall candle already stands in the middle.' : 'Your thin candle already stands beside hers.', 2500);
        else { sophia.lightCandle(); audio._t?.(880, 0.25, 'sine', 0.05); hud.message('Another small flame stands in the sand.', 3000); }
      }
      else player.onKey(e, true);
      return;
    }
    if (state === 'battle') {
      if (e.code === 'KeyQ' || e.code === 'Escape') { e.preventDefault(); leaveEncounter(); }
      else battle.onKey(e, true);
      return;
    }
    if (state === 'race') {
      if (e.code === 'KeyR' && !e.repeat) { race.start(); activityGuide.enter('race'); return; }
      if (e.code === 'KeyE') race.help();
      else if (e.code === 'KeyQ' && !e.repeat) {
        // Q sits next to the lash on the key line: ask once before handing back the reins.
        if (performance.now() - raceQuitAt < 2500) { raceQuitAt = 0; race.abandon(); }
        else { raceQuitAt = performance.now(); hud.message('Step down and leave the race? Press Q again.', 2500); }
      }
      else race.onKey(e, true);
      return;
    }
    if (state === 'explore') {
      if (e.code === 'KeyE' || e.code === 'KeyF') { if (!e.repeat) tryEngage(); return; }
      if (e.code === 'KeyM') { minimapOn = !minimapOn; return; }
      // ?debug: instant transport along the road, one stop at a time.
      if (debugMode && (e.code === 'PageDown' || e.code === 'PageUp')) {
        travel(e.code === 'PageDown' ? 1 : -1);
        return;
      }
      // ?debug: 1..9 toggle the additions in ADDITIONS order, so the candidate
      // sites and the quarter can be walked one at a time without reloading.
      if (debugMode && /^Digit[1-9]$/.test(e.code)) {
        if (e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
        const addition = ADDITIONS[Number(e.code.slice(5)) - 1 + (e.shiftKey ? 9 : 0)];
        if (addition) {
          const now = level.setFeature(addition.id, FEATURES[addition.id] === false);
          hud.message(`${addition.label} ${now ? 'on' : 'off'}`, 1400);
        }
        return;
      }
      player.onKey(e, true);
    }
  });
  window.addEventListener('keyup', (e) => {
    if (state === 'cart') { harbourCart.key(e, false); return; }
    if (state === 'activity') { activities.key(e, false); return; }
    if (state === 'battle') { battle.onKey(e, false); return; }
    if (state === 'race') { race.onKey(e, false); return; }
    if (state === 'explore' || state === 'sophia') player.onKey(e, false);
  });

  let dragLook = false;
  let dragDistance = 0, mouseDown = null;
  canvas.addEventListener('mousedown', async (e) => {
    if (e.button !== 0) return;
    if (state === 'explore' || state === 'sophia' || state === 'race' || state === 'cart' || state === 'activity') {
      dragDistance = 0; mouseDown = { x: e.clientX, y: e.clientY };
      if (document.pointerLockElement !== canvas) dragLook = true;
      if (['activity', 'cart', 'race', 'sophia'].includes(state)) return;
      if ((clickWalking || welcome?.active || firstJourney?.active) && state === 'explore') return;
      if (document.pointerLockElement === canvas) return;
      await player.lock();
    }
  });
  window.addEventListener('mousemove', (e) => {
    if (state !== 'explore' && state !== 'sophia' && state !== 'race' && state !== 'cart' && state !== 'activity') return;
    const captured = document.pointerLockElement === canvas;
    if (!captured && !dragLook) return;
    if (clickWalking && state === 'explore' && mouseDown) {
      dragDistance = Math.max(dragDistance, Math.hypot(e.clientX - mouseDown.x, e.clientY - mouseDown.y));
      if (dragDistance < 5) return;
      player.walkTarget = null;
    }
    const s = 0.0026;
    if (state === 'race') { race.lookBy(e.movementX * s, e.movementY * s); return; }
    if (state === 'cart') { harbourCart.lookBy(e.movementX * s, e.movementY * s); return; }
    camera.rotation.y -= e.movementX * s;
    camera.rotation.x -= e.movementY * s;
    camera.rotation.x = Math.max(-1.5, Math.min(1.5, camera.rotation.x));
  });
  window.addEventListener('mouseup', (e) => {
    if (clickWalking && state === 'explore' && mouseDown && dragDistance < 5 && e.target === canvas) walkFromClick(e);
    dragLook = false; mouseDown = null;
  });

  document.addEventListener('pointerlockchange', () => {
    if (document.pointerLockElement === canvas) {
      if (state === 'menu') { state = 'explore'; hud.showExplore(); }
      else if (state === 'paused') { state = resumeTo; resumeTo = 'explore'; hud.hidePause(); audio.resume(); }
    } else if ((state === 'explore' && !clickWalking) || (['sophia', 'race', 'cart', 'activity'].includes(state) && !activityGuide.visible)) {
      player.clearKeys();
      if (state === 'race') race.keys = {};   // a key let go on the rest screen never reaches the race
      if (state === 'cart') harbourCart.keys = {};
      if (state === 'activity') { activities.keys = {}; player.clearKeys(); }
      resumeTo = state;
      state = 'paused';
      hud.hidePrompt();
      hud.showPause();
      audio.suspend();            // the rest screen is quiet
    }
  });

  // Leaving the tab or window silences the game; coming back restores it,
  // unless the pilgrim is resting on the pause screen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) audio.suspend();
    else if (audio.ctx && state !== 'paused') audio.resume();
  });

  const enterDragFallback = (message = true) => {
    if (state === 'menu' || state === 'paused') {
      state = resumeTo;
      resumeTo = 'explore';
      hud.hidePause();
      audio.resume();
      hud.showExplore();
      if (message) hud.message(IS_TOUCH ? 'Drag to look · hold the left side to walk · tap E when it appears' : 'Mouse capture unavailable — hold mouse button & drag to look', 3600);
    }
  };

  hud.onStart = async () => {
    if (THIS_NIGHT) {
      morning.begin({ quiet: true });
      await hud.onReturnCity();
      hud.message('Abba Silas sets down his lamp: “Thou fool, this night thy soul shall be required of thee.”', 7000);
      hud.later('He puts a lit candle in your hands. “It will last until midnight. Spend it well, my child. Be rich toward God.”', 7000);
      return;
    }
    if (MONASTERY) { await hud.onReturnCity(); hud.message('TEST AREA · the old monastery: three thresholds, the elder, the altar and the Ladder. The sign in the court leads back to the city.', 7000); return; }
    morning.begin({ quiet: !linkedStart() && !welcomeSeen() });
    const opening = !morning.run.arrived && !linkedStart() && firstJourney?.offer();
    if (opening && firstJourney.stage === 'done') return;
    if (!morning.run.arrived && !linkedStart() && !welcomeSeen()) {
      welcome.begin(); await hud.onReturnCity({ capture: false }); return;
    }
    if (opening) { await hud.onReturnCity({ capture: false }); return; }
    // A finished morning continues in the city; its arrival card was already shown.
    const linked=linkedStart();
    if(morning.run.arrived&&!linked){await hud.onReturnCity();return;}
    audio.resume();
    audio.ensure();
    audio.startAmbient();
    if (startTime === 0) startTime = performance.now();
    const locked = clickWalking || linkedStart() ? false : await player.lock();
    if (!locked || !document.pointerLockElement) enterDragFallback();
    // ?sophia or ?sophia=<homily>: a link straight into Hagia Sophia
    const sophiaLink = new URLSearchParams(location.search).get('sophia');
    if (sophiaLink !== null) {
      state = 'explore'; hud.showExplore();
      player.pos.set(CHURCH_STEPS.x, 0, CHURCH_STEPS.z);
      sophiaViaLink = true;
      enterSophia({ homilyId: sophiaLink || null });
    }
    // ?hippodrome: a link straight into the Greens' chariot at the starting line
    if (new URLSearchParams(location.search).has('hippodrome') && raceOpen()) {
      state = 'explore'; hud.showExplore();
      const x = race.me.x + 1.1, z = race.me.z;
      player.pos.set(x, 0, z); player.vel.set(0, 0, 0); camera.position.set(x, camera.position.y, z);
      startRace();
    }
    // ?play=<stop id> (cistern, milion, harbour...): a link straight into a landmark's activity
    const playLink = ACTIVITY_STOPS.find((a) => a.id === new URLSearchParams(location.search).get('play'));
    if (playLink && FEATURES[playLink.id] !== false) {
      state = 'explore'; hud.showExplore();
      player.pos.set(playLink.x, 0, playLink.z); player.vel.set(0, 0, 0);
      camera.position.set(playLink.x, camera.position.y, playLink.z);
      startActivity(playLink);
    }
  };
  hud.onResume = async () => {
    if ((clickWalking || welcome?.active || firstJourney?.active) && resumeTo === 'explore') { state = 'explore'; resumeTo = 'explore'; hud.hidePause(); audio.resume(); return; }
    const locked = await player.lock();
    if (!locked || !document.pointerLockElement) enterDragFallback(false);
  };
  hud.onRestart = () => { branch.clearSave(); location.reload(); };
  // ----- a welcome in the court, learned by walking -------------------------
  const linkedStart = () => ['sophia', 'hippodrome', 'play'].some((k) => new URLSearchParams(location.search).has(k));
  const welcome = MONASTERY ? null : new Welcome({ level, player, camera, start: spawns.S[0], touch: IS_TOUCH,
    onFinish: () => { if (!firstJourney?.active) hud.message('Carry the bread to Theodora. Follow the direction below. Help is here whenever you need it.', 6000); },
  });
  if (!MONASTERY) firstJourney = new FirstJourney({ level, player, camera, market, branch, audio, wayTo,
    onEnd: () => { state = 'firstJourneyEnd'; player.clearKeys(); player.unlock(); },
    onExplore: () => { acknowledgeApproach('vendor:vendor-5-1'); state = 'explore'; hud.showExplore(); hud.setMeters(branch.pride, branch.grace); hud.message('The city is open. Hagia Sophia is down the road when you’re ready.', 5000); },
    onRestart: () => hud.onRestart(),
  });
  document.getElementById('skip-welcome').onclick = () => welcome?.finish(true);
  const helpPanel = document.getElementById('movement-help');
  let feedbackReturn = 'explore';
  const playtestNotes = new PlaytestNotes({
    onOpen: () => { feedbackReturn = state; state = 'playtestFeedback'; player.clearKeys(); player.unlock(); },
    onClose: () => { state = feedbackReturn; player.clearKeys(); },
  });
  let helpReturn = 'explore';
  function helpText() {
    document.getElementById('movement-help-text').textContent = IS_TOUCH
      ? 'Hold the lower left side to walk. Drag on the right to look. Walk up to people and activity signs to begin.'
      : clickWalking ? 'Click nearby open ground to walk. Hold the mouse button and drag to look. Walk up to vendors and activity signs to begin.'
        : 'Hold W to walk forward. A and D step sideways; S steps back. Move your mouse to look. If it stays free, hold and drag to look. Esc releases the mouse. Walk up to vendors and activity signs to begin.';
    document.getElementById('walk-mode').textContent = clickWalking ? 'Use keyboard walking' : 'Try click to walk';
    document.getElementById('walk-mode').hidden = IS_TOUCH;
    document.getElementById('practice-welcome').hidden = MONASTERY;
  }
  function showHelp() {
    if (!['explore', 'paused'].includes(state)) return;
    helpReturn = state; state = 'help'; player.clearKeys(); player.unlock();
    helpPanel.hidden = false; helpText(); document.getElementById('close-help').focus();
  }
  async function closeHelp() {
    helpPanel.hidden = true; state = helpReturn; player.clearKeys();
    if (state === 'explore' && !clickWalking && !welcome?.active && !firstJourney?.active) await player.lock();
    document.getElementById('help-button').focus();
  }
  function helpKey(e) {
    if (e.code === 'Escape' && !e.repeat) { e.preventDefault(); closeHelp(); }
    if (e.code !== 'Tab') return;
    const buttons = [...helpPanel.querySelectorAll('button')].filter(b => !b.hidden);
    if (e.shiftKey && document.activeElement === buttons[0]) { e.preventDefault(); buttons.at(-1).focus(); }
    else if (!e.shiftKey && document.activeElement === buttons.at(-1)) { e.preventDefault(); buttons[0].focus(); }
  }
  document.getElementById('help-button').onclick = showHelp;
  document.getElementById('close-help').onclick = closeHelp;
  document.getElementById('walk-mode').onclick = () => { clickWalking = !clickWalking; helpText(); };
  document.getElementById('practice-welcome').onclick = async () => {
    helpReturn = 'explore'; hud.hidePause(); await closeHelp(); welcome?.begin();
  };
  const walkRay = new THREE.Raycaster();
  function walkFromClick(e) {
    const box = canvas.getBoundingClientRect();
    walkRay.setFromCamera(new THREE.Vector2((e.clientX - box.left) / box.width * 2 - 1, 1 - (e.clientY - box.top) / box.height * 2), camera);
    const point = walkRay.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -player.pos.y), new THREE.Vector3());
    if (!point || point.distanceTo(player.pos) > 35) { hud.message('Click the ground a little closer to you.', 2500); return; }
    const dx = point.x - player.pos.x, dz = point.z - player.pos.z, d = Math.hypot(dx, dz);
    if (d < 0.2) return;
    if (level.raycast(player.pos.x, player.pos.y + 0.5, player.pos.z, dx / d, 0, dz / d, d) < d - 0.2) {
      hud.message('Choose open ground on this side of the wall.', 2500); return;
    }
    player.walkTarget = { x: point.x, z: point.z };
  }
  player.onWalkBlocked = () => hud.message('The way is blocked. Click another patch of open ground.', 2500);
  // The dev keys fold into a chip: click it, or press /, to see them.
  const devHintsEl = document.getElementById('dev-hints');
  devHintsEl.addEventListener('click', () => devHintsEl.classList.toggle('open'));
  // The test area announces itself on its title screen.
  if (MONASTERY) {
    document.querySelector('#title-screen h1').textContent = 'TEST AREA · THE OLD MONASTERY';
    for (const el of document.querySelectorAll('#title-screen > p:not(.verse):not(.hint)')) el.textContent = 'The first version of the pilgrimage, kept for testing: the Tempter, the Wounded Brother and the Demon of Pride, the elder, the confession altar and the Ladder, in the dark monastery where they began. Progress here is saved apart from the city.';
    document.getElementById('start-btn').textContent = 'ENTER THE MONASTERY';
    document.getElementById('restart-btn').textContent = 'WALK THE LADDER AGAIN';
  }
  // After a finished morning the title offers to continue in the city or start over.
  if (THIS_NIGHT) {
    document.querySelector('#title-screen h1').textContent = 'THIS NIGHT';
    for (const el of document.querySelectorAll('#title-screen > p:not(.verse):not(.hint)')) el.textContent = 'Your harvest was the best in living memory. Before dawn you asked the elder to bless your new barns. He did not bless them.';
    document.getElementById('start-btn').textContent = 'TAKE THE CANDLE';
    document.getElementById('restart-btn').textContent = 'LIVE THE DAY AGAIN';
  }
  if (!MONASTERY && !THIS_NIGHT && morning.run?.arrived) {
    document.getElementById('start-btn').textContent = 'CONTINUE IN THE CITY';
    document.getElementById('new-morning-btn').style.display = '';
  }
  hud.onReturnCity = async ({ capture = true } = {}) => {   // the morning is over; the city (and the church) are still open
    state = 'explore'; hud.showExplore();
    audio.resume(); audio.ensure(); audio.startAmbient();
    if (clickWalking || !capture) return;
    const locked = await player.lock();
    if (!locked || !document.pointerLockElement) enterDragFallback(false);
  };
  hud.onMute = () => { audio.resume(); hud.message(audio.toggleMute() ? 'Sound muted' : 'Sound on', 1200); };
  hud.onFallContinue = () => {
    branch.hp = 20;
    state = 'explore';
    hud.showExplore();
    hud.setMeters(branch.pride, branch.grace);
    hud.message('Repentance restores the heart. Rise, and try again.', 2200);
  };
  hud.onConfess = () => confess();
  hud.onRaceContinue = async () => {
    stepDownFromChariot();
    if (!clickWalking) await player.lock(); else player.unlock();
  };

  // ----- update ------------------------------------------------------------------------
  function isInRoom(r) {
    if (!r) return false;
    const x = Math.floor(player.pos.x / 3), z = Math.floor(player.pos.z / 3);
    return x >= r.x && x < r.x + r.w && z >= r.y && z < r.y + r.h;
  }

  /** A wing counts only while it is live: turning it off empties its quay. */
  function wingLive(w) { return FEATURES[w.id] !== false; }
  const wingGate = (w) => ({ x: w.gate.x0, y: w.stairY0, w: w.gate.x1 - w.gate.x0 + 1, h: w.wall.y - w.stairY0 + 1 });

  // ----- the approach card, and the dev's instant transport -----------------
  // Walk up to a landmark and it names itself: what it was, for the player.
  // (The dev keys live in the DEV panel, not here.) It is a caption, not a
  // threshold; nothing in the world gates on it.
  const CARD_RANGE = 7;          // world units, from a landmark's point
  // From a roadside site's footprint: the road is 15 units wide, so anywhere
  // on the road beside a site is in range. Where two sites' reach overlaps,
  // the nearer one wins.
  const CARD_RANGE_BOX = 15;
  let cardFor = null;

  function cardDistance(l) {
    if (!l.box) return Math.hypot(player.pos.x - l.x, player.pos.z - l.z);
    const dx = Math.max(l.box.minX - player.pos.x, 0, player.pos.x - l.box.maxX);
    const dz = Math.max(l.box.minZ - player.pos.z, 0, player.pos.z - l.box.maxZ);
    return Math.hypot(dx, dz) * (CARD_RANGE / CARD_RANGE_BOX);   // same scale as a point
  }

  function updateSiteCard() {
    let near = null, best = CARD_RANGE;
    for (const l of landmarks) {
      if (!l.fixed && FEATURES[l.id] === false) continue;   // a hidden addition says nothing
      const d = cardDistance(l);
      if (d < best) { best = d; near = l; }
    }
    if (!near) { hud.showSiteCard(false); cardFor = null; return; }
    if (near !== cardFor) {
      cardFor = near;
      hud.setSiteCard({ label: near.label, note: near.note });
    }
    hud.showSiteCard(true);
  }

  // Instant transport north and south (?debug, PageUp / PageDown): the stops of
  // the walk, in order, so a dev can be anywhere in a keystroke.
  const CELL_W = 3;
  const WAYPOINTS = (() => {
    const { court, ladder, tempter, brother, chapel } = LEVEL_CFG.rooms;
    const stop = (name, cx, cy, yaw) => ({ name, x: (cx + 0.5) * CELL_W, z: (cy + 0.5) * CELL_W, yaw });
    if (MONASTERY) return [
      stop('The Gate Court', court.x + 4, court.y + 2),
      stop('The Bottom Spine', 17, 13),
      stop('The Tempter’s Chamber', tempter.x + 5, tempter.y + 3),
      stop('The Brother’s Cell', brother.x + 4, brother.y + 3),
      stop('The Ladder Chamber', ladder.x + 2, ladder.y + 2),
      stop('The Chapel', chapel.x + 5, chapel.y + 2),
    ];
    return [
      stop('The Gate Court', court.x + 4, court.y + 2),
      stop('The Pilgrim Way', 17, 55),
      ...SITES.filter((s) => s.approach).map((s) =>
        stop(s.label, s.approach.x - 0.5, s.approach.y - 0.5,
          s.area.x < 15 ? Math.PI / 2 : -Math.PI / 2)),
      stop('Hagia Sophia', 17, 103, -Math.PI / 2),   // looking east, up at the dome
      stop('The Chapel Square', 17, 110),
      stop('The Port of Theodosius', 17, 118),
    ].sort((a, b) => a.z - b.z);
  })();
  let waypoint = 0;
  function travel(step) {
    waypoint = (waypoint + step + WAYPOINTS.length) % WAYPOINTS.length;
    const w = WAYPOINTS[waypoint];
    player.keys = {};
    player.pos.set(w.x, 0, w.z);
    player.vel.set(0, 0, 0);
    camera.position.set(w.x, camera.position.y, w.z);
    if (w.yaw !== undefined) camera.rotation.y = w.yaw;
    hud.message(`${w.name}  (${waypoint + 1}/${WAYPOINTS.length})`, 1500);
  }

  // ----- the way: where the bottom line and the map point ----------------------
  // The pilgrim has no compass, so the bottom line speaks from where he faces.
  const WAY = ['ahead', 'ahead, right', 'to your right', 'behind, right', 'behind you', 'behind, left', 'to your left', 'ahead, left'];
  function wayTo(x, z) {
    // From the gate court a straight line to anything on the road runs through
    // the wall: lead out by the court's door (row 4), then onto the road.
    const roadX = LEVEL_CFG.rooms.mainroad.x * CELL_W, courtFoot = 8 * CELL_W;
    if (player.pos.x < roadX && player.pos.z < courtFoot && z > courtFoot) {
      x = player.pos.x < 12 * CELL_W ? 12.5 * CELL_W : roadX + 2 * CELL_W;
      z = 4.5 * CELL_W;
    }
    const yaw = camera.rotation.y, fx = -Math.sin(yaw), fz = -Math.cos(yaw);
    const dx = x - player.pos.x, dz = z - player.pos.z;
    const turn = Math.atan2(dz * fx - dx * fz, dx * fx + dz * fz);   // + is to the right
    return WAY[(Math.round(turn / (Math.PI / 4)) + 8) % 8];
  }
  /** What the morning asks for next: the parcel's recipient, then the church. */
  function goal() {
    if (firstJourney?.active) return firstJourney.goal();
    const errand = market.activeErrand(branch);
    if (errand) return market.npcs.find((n) => n.id === errand.to) ?? null;
    return morning.run && !morning.run.arrived ? CHURCH_STEPS : null;
  }

  function roomLabel() {
    const { court, chapel, tempter, brother, ladder } = LEVEL_CFG.rooms;
    if (isInRoom(court)) return 'The Gate Court';
    if (isInRoom(chapel)) return MONASTERY ? 'The Chapel' : 'The Chapel Square';
    if (isInRoom(tempter)) return 'The Tempter\u2019s Chamber';
    if (isInRoom(brother)) return 'The Brother\u2019s Cell';
    if (isInRoom(ladder)) return 'The Ladder Chamber';
    // every live wing answers to the one name for now (they are candidate sites)
    if (HARBOURS.some((w) => wingLive(w) && isInRoom(w.quay))) return 'The Port of Theodosius';
    if (HARBOURS.some((w) => wingLive(w) && isInRoom(wingGate(w)))) return 'The Sea Gate';
    if (raceOpen() && isInRoom(hippodrome.area)) return 'The Hippodrome';
    return MONASTERY ? 'The Cloister' : 'The Pilgrim Way';
  }

  function update(dt, time) {
    playtestNotes.update(state, welcome?.active ? `welcome:${welcome.step}` : firstJourney?.active ? `favor:${firstJourney.stage}` : null, activities?.active?.id, player.pos, camera.rotation.y, dt);
    for(const refresh of activitySigns)refresh();
    delights?.update(dt,state);
    fellowship.update(dt, time, state);
    const learning = ['activity', 'cart', 'race'].includes(state) && (activityGuide.waiting || !activityGuide.details.hidden);
    morning.update(dt,welcome?.active || firstJourney?.active || learning || (state==='battle'&&!['fight','enemy'].includes(battle.phase))?'reading':state);
    document.getElementById('help-button').hidden = !['explore', 'paused'].includes(state);
    if (passageSign) passageSign.visible = !welcome?.active && !firstJourney?.active;
    arrangePlayHud();
    if (debugMode) document.getElementById('dev-hints').style.display = ['cart', 'activity'].includes(state) ? 'none' : 'block';
    if (state === 'cart') harbourCart.update(learning ? 0 : dt);
    leaveEncounterButton.style.display = state === 'battle' && !battle.done && battleEncounterId !== 'death' ? 'block' : 'none';
    if (state === 'activity') { if (learning) player.update(dt); activities.update(learning ? 0 : dt); if (state === 'activity') warnAtActivityEdge(); }
    if (state === 'explore' || state === 'activity') {
      harbourCart.updateAftermath(dt);
      for (const coordinator of coordinators.values()) coordinator.updateAftermath?.(dt);
    }
    // The bottom line points the way: to the parcel's recipient, then to the church.
    const toChurch = () => {
      if (!morning.run || morning.run.arrived) return null;
      const d = Math.round(Math.hypot(player.pos.x - CHURCH_STEPS.x, player.pos.z - CHURCH_STEPS.z));
      if (d < 4) return null;
      return `Hagia Sophia · ${wayTo(CHURCH_STEPS.x, CHURCH_STEPS.z)} · ${d} paces · before the service bell`;
    };
    const objective = state === 'explore' ? market.objective(branch, player.pos, wayTo) ?? toChurch() : null;
    errandHud.textContent = objective ?? '';
    errandHud.style.display = objective ? 'block' : 'none';
    if (state === 'explore') market.update(dt, time, player.pos);
    if (state === 'explore' || state === 'paused') {
      if (state === 'explore') {
        const beforeX = player.pos.x, beforeZ = player.pos.z;
        player.update(dt);
        const door = level.hagiaEntrance;
        // Cross the central doorway, rather than entering from mere proximity.
        if (!MONASTERY && !firstJourney?.active && door && (beforeX < door.wallX - 1 || Math.abs(beforeZ - door.z) >= 1.1) && player.pos.x >= door.wallX - 1 && Math.abs(player.pos.z - door.z) < 1.1) enterSophia();
      }
      // world mood shifts with the heart (daylight base, cooling into dusk-red)
      const hemi = level.group.children.find((c) => c.isHemisphereLight);
      if (hemi) {
        const prideT = branch.pride / 100;
        hemi.color.setHex(MONASTERY ? 0x3a4a7a : 0xbfd8ef).lerp(new THREE.Color(0x5c2a1e), prideT * 0.55);
        hemi.intensity = (MONASTERY ? 0.95 : 1.0) - prideT * 0.28;
      }
      if (level.gateLight) level.gateLight.intensity = 18 + (branch.grace / 100) * 20;
      if(state==='explore')level.updateUnderground(player);
    }
    evening?.update(dt, morning.candleBurnt, state === 'explore' && !morning.run?.night);

    welcome?.update(dt, state === 'explore' && !document.hidden, clickWalking);
    firstJourney?.update(dt, state === 'explore' && !welcome?.active && !document.hidden);
    approach.update(dt, player.pos, approachTargets(), state === 'explore' && !welcome?.active && !document.hidden);
    if (state === 'explore') {
      // Vendors and activity thresholds welcome an approaching player themselves.
      let promptText = null;
      if (nearPassage()) promptText = MONASTERY ? 'Return to Constantinople · E' : 'Enter the old monastery TEST AREA · E';
      else if(nearChurch())promptText='Walk through the doors to enter Hagia Sophia · E also enters';
      else if (armed.tempter && near('K', 2.6)) promptText = 'Face the Tempter — press E';
      else if (armed.brother && near('B', 2.6)) promptText = 'Face the Wounded Brother — press E';
      else if (armed.pride && near('P', 2.6)) promptText = 'Face the Demon of Pride — press E';
      else if (near('E', 2.6)) promptText = 'Speak with the Elder — press E';
      else if (near('A', 2.6)) promptText = 'Confess at the altar — press E';
      else if (raceOpen() && race.canBoard(player.pos)) promptText = 'The Greens need a driver · walk up to the chariot';
      else if (nearbyActivity(player.pos, FEATURES)) promptText = `${activityLabel(nearbyActivity(player.pos, FEATURES))} · walk up to begin`;
      else if(delights?.near())promptText=delights.near().prompt;
      else if (market.nearest(player.pos)) promptText = `Walk up to speak with ${market.nearest(player.pos).name}`;
      else if (branch.encountersDone.pride && isInRoom(LEVEL_CFG.rooms.ladder)) promptText = 'Follow the gold path to THE LADDER';
      if (promptText) hud.showPrompt(promptText); else hud.hidePrompt();

      if (!morning.run && near('L', 1.6) && branch.encountersDone.pride) {
        finishEnding();
      }
      elderCooldown = Math.max(0, elderCooldown - dt);
      confessCooldown = Math.max(0, confessCooldown - dt);

      // a live harbour wing fades its surf over the street ambience
      audio.setHarbour(HARBOURS.some((w) => wingLive(w) && isInRoom(w.quay)));

      const label = roomLabel();
      if (label !== hud.el.room.textContent) hud.setRoom(label);
    }

    // The map and the index are part of the explore HUD: they go for battle too.
    hud.setMinimap(state === 'explore' && minimapOn);
    if (state === 'explore') {
      minimap.update(player.pos.x, player.pos.z, camera.rotation.y, goal());
      updateSiteCard();
    } else {
      hud.showSiteCard(false);
    }

    if (state === 'sophia') {
      const beforeZ = player.pos.z;
      player.update(dt);
      if (sophia.crossedDoor(beforeZ, player.pos)) { exitSophia(); return; }
      if (sophia.nearDoor(player.pos)) hud.showPrompt(sophiaHeardAll ? 'Walk through the doors to return to the city · E also exits' : 'Walk through the doors to leave (ends the homily) · E also exits');
      else if (sophia.nearCandles(player.pos)) hud.showPrompt(sophia.candleChoice ? 'Light another small candle · E' : '[2] Buy the tall candle and set it in front · E / 1 light a thin one beside the widow’s');
      else hud.hidePrompt();
      sophia.markers({ ended: sophiaHeardAll });
      // When the homily ends, say that the doors are the way on: the arrival
      // card waits outside them, and nothing else in the nave points there.
      if (sophia.speaking) sophiaHeard = true;
      else if (sophiaHeard) { sophiaHeard = false; sophiaHeardAll = true; hud.message('The homily has ended. Stay as long as you like; the doors (gold marker) lead back to the city.', 8000); }
    }
    if (sophia.inside) sophia.update(dt, time);
    if (state === 'race') {
      const res = race.update(learning ? 0 : dt);
      if (res) finishRace(res);
    }
    race?.animate(dt, time, player.pos);
    hud.showRace(state === 'race');

    if (state === 'battle') {
      const res = battle.update(dt, time);
      if (res) {
        battle.dispose();
        finishEncounter(res.outcome);
      }
    }

    level.quietSigns = !!(welcome?.active || firstJourney?.active);
    level.update(dt, time, camera);
    activityGuide.update();
    hud.setMeters(branch.pride, branch.grace);
  }

  // On a touch screen the stick and the buttons stand in for the keyboard in
  // every state the pilgrim can enter with E, so nothing he taps strands him.
  const touchKey = (code, label, wide = false) => ({ code, label, wide });
  const touch = installTouch({
    playing: () => ['explore', 'sophia', 'activity', 'cart', 'race'].includes(state),
    prompt: () => hud.el.prompt?.style.display === 'block',
    look: (dx, dy) => {
      if (state === 'race') { race.lookBy(dx, dy); return; }
      if (state === 'cart') { harbourCart.lookBy(dx, dy); return; }
      camera.rotation.y -= dx;
      camera.rotation.x = Math.max(-1.5, Math.min(1.5, camera.rotation.x - dy));
    },
    buttons: () => {
      // a landmark's choices are on the choice card, which a finger can press
      if (state === 'activity') return [
        ...(!activities.controls || /Space/.test(activities.controls) ? [touchKey('Space', 'SPACE')] : []),
        touchKey('KeyR', 'RETRY', true), touchKey('KeyQ', 'LEAVE', true),
      ];
      if (state === 'cart') return [touchKey('KeyE', 'E'), touchKey('KeyR', 'RESTART', true), touchKey('KeyQ', 'LEAVE', true)];
      if (state === 'race') return [touchKey('KeyE', 'E'), touchKey('ShiftLeft', 'LASH'), touchKey('KeyQ', 'STEP DOWN', true)];
      return [];
    },
  });
  function frame() {
    requestAnimationFrame(frame);
    touch?.update();
    const dt = Math.min(clock.getDelta(), 0.05);
    time += dt;
    update(dt, time);
    renderer.render(sophia.inside ? sophia.scene : scene, battle.active ? battle.camera : camera);
    fpsFrames++;
    fpsTime += dt;
    if (fpsTime >= 0.5) { hud.setFps(fpsFrames / fpsTime); fpsFrames = 0; fpsTime = 0; }
  }

  const clock = new THREE.Clock();
  let time = 0, fpsFrames = 0, fpsTime = 0;
  frame();

  // ----- debug / test hook --------------------------------------------------------------
  if(!MONASTERY&&ACTIVITY_STOPS.some(stop=>canReturn(branch,stop.id))){
    const {default:Repentance}=await import('./activities/repentance.js');
    const coordinator=coordinatorFor(Repentance);
    for(const stop of ACTIVITY_STOPS)if(FEATURES[stop.id]!==false&&canReturn(branch,stop.id))coordinator.prepare(stop);
  }
  if (debugMode) {
    window.__game = {
      state: () => state,
      setState: (s) => { state = s; },
      player,
      branch,
      level,
      market,
      fellowship,
      welcome,
      firstJourney,
      activityGuide,
      playtestNotes,
      showInventory,
      activityStops: ACTIVITY_STOPS,
      activities: () => activities,
      levelRooms: () => LEVEL_CFG.rooms,
      siteActivity: () => (activities?.active ? activities : null),
      harbourCart,
      morning,
      hud,
      battle,
      tickBattle: (frames, praying) => {
        if (praying) battle.keys.Space = true;
        let r = null;
        for (let f = 0; f < frames; f++) { r = battle.update(0.016, f * 0.016); if (r) break; }
        if (praying) battle.keys.Space = false;
        return r;
      },
      key: (code) => {
        window.dispatchEvent(new KeyboardEvent('keydown', { code }));
        window.dispatchEvent(new KeyboardEvent('keyup', { code }));
      },
      scene,
      camera,
      renderer,
      armed: () => ({ ...armed }),
      teleport: (x, z) => { const y=player.level.groundHeight?.(x,z)??0;player.pos.set(x,y,z);player.vel.set(0,0,0);player.camera.position.set(x,y+1.62,z); },
      startEncounter: (id) => { armed[id] = true; startEncounter(id); },
      sophia,
      delights,
      enterSophia,
      exitSophia,
      tickWalk: (frames) => { for (let i=0;i<frames;i++) update(1/60,time+=1/60); },
      forceEnding: (d) => { const e = ENDINGS[d]; state = 'ending'; hud.showEnding(e.title, e.text(branch), e.verse); },
      triggers: () => ({ K: spawns.K[0], B: spawns.B[0], P: spawns.P[0], A: spawns.A[0], E: spawns.E[0], L: spawns.L[0] }),
      finish: (o) => finishEncounter(o),
      roomLabel,
      // mini-map + the feature registry, so a test can drive both
      minimap,
      minimapOn: () => minimapOn,
      setMinimap: (on) => { minimapOn = !!on; },
      features: () => ({ ...FEATURES }),
      setFeature: (id, on) => level.setFeature(id, on),
      harbours: () => HARBOURS.map((wing) => JSON.parse(JSON.stringify(wing))),
      sites: () => SITES.map((site) => JSON.parse(JSON.stringify(site))),
      additions: () => ADDITIONS.map((a) => ({ ...a, on: FEATURES[a.id] !== false })),
      landmarks: () => landmarks.map((l) => ({ ...l })),
      waypoints: () => WAYPOINTS.map((w) => ({ ...w })),
      travel,
      audioState: () => audio.ctx?.state ?? 'none',
      race: race && {
        start: () => startRace(),
        canBoard: () => raceOpen() && race.canBoard(player.pos),
        boardSpot: () => ({ x: race.me.x + 3.4, z: race.me.z }),
        snapshot: () => race.snapshot(),
        /** run the race frame by frame at 60 fps, holding these keys */
        tick: (frames, keys = {}) => {
          race.keys = { ...keys };
          let res = null;
          for (let f = 0; f < frames && !res && state === 'race'; f++) {
            res = race.update(1 / 60);
            if (res) finishRace(res);
          }
          race.keys = {};
          return res && { ...res };
        },
        /** drive like a player would: steer at a point on the racing line ahead */
        autopilot: (frames, { lane = 0.9, ahead = 3.2, lash = false } = {}) => {
          let res = null;
          for (let f = 0; f < frames && !res && state === 'race'; f++) {
            const me = race.me;
            const s = race.track.project(me.x, me.z) + ahead;
            const p = race.track.at(s, lane);
            let turn = Math.atan2(p.z - me.z, p.x - me.x) - me.heading;
            turn = Math.atan2(Math.sin(turn), Math.cos(turn));
            race.keys = { KeyW: true, KeyD: turn > 0.05, KeyA: turn < -0.05 };
            if (lash && race.lash > 0.95) race.layOnLash();
            res = race.update(1 / 60);
            if (res) finishRace(res);
          }
          race.keys = {};
          return res && { ...res };
        },
        advance: (o) => race.debugAdvance(o),
        stopByWreck: () => race.debugStopBy(race.crashSpot),
      },
    };
  }
}

boot().catch((err) => {
  console.error(err);
  document.getElementById('fatal')?.classList.add('show');
  document.getElementById('fatal-msg').textContent = String(err?.message || err);
});
