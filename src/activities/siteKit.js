// Shared frame for the landmark activities in src/activities/: walking,
// leaving, retrying, one-time rewards and the bottom-dock panel. Each landmark
// subclasses SiteActivity in its own module, which main.js loads on first entry.
//
// A subclass describes itself with fields (title, room, controls, intro) and
// one way of bounding its court: `area` {minX, maxX, minZ, maxZ}, or `center`
// and `radius`, or neither to use the site's footprint in config.js. Hooks:
// build(group, site), reset(game), act(code, target, event), tick(dt, target),
// status(), prompt(target), resultText(outcome) and timeoutText().
// goal() returns the {x, z} of the next thing to do (or null): a gold marker
// stands there, so a newcomer can see where to go without reading.
import * as THREE from 'three';
import { FEATURES, SITES, CELL } from '../config.js';
import { grantKeepsake } from '../inventory.js';

const bodyGeometry = new THREE.CylinderGeometry(0.22, 0.3, 1.05, 6);
const headGeometry = new THREE.SphereGeometry(0.18, 6, 5);
const skin = new THREE.MeshLambertMaterial({ color: 0xb68b68 });
const robes = new Map();
const robe = (color) => robes.get(color) ?? robes.set(color, new THREE.MeshLambertMaterial({ color })).get(color);
// A landmark's first resolution weighs like a market errand: less than the
// aqueduct, harbour and forum (+3 / +4), since twelve sites now share the road.
export const SITE_GRACE = 2, SITE_PRIDE = 3;
const KEYS = ['Space', 'KeyE', 'KeyF', 'KeyH', 'KeyQ', 'KeyR', 'Escape'];

// Every landmark asks its moral question the same way: 1 is the humble answer,
// 2 the proud one, as at the market stalls. The modules were written for H and
// F, which still work; this turns the number keys into them. The choices are
// written into a prompt as "[1] label" and "[2] label", and the HUD lifts them
// out into the choice card, which a mouse or a finger can press as well.
const CHOICE = { Digit1: 'KeyH', Numpad1: 'KeyH', Digit2: 'KeyF', Numpad2: 'KeyF' };
export function asChoice(e) {
  const code = CHOICE[e.code];
  return code ? { code, repeat: e.repeat, shiftKey: e.shiftKey, preventDefault: () => e.preventDefault?.() } : e;
}

/** A floating name. `userData.setText` changes it later. */
export function makeLabel(group, text, x, y, z) {
  const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 64;
  const texture = new THREE.CanvasTexture(canvas);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture }));
  sprite.position.set(x, y, z); sprite.scale.set(2.4, 0.3, 1); group.add(sprite);
  const labelWorld = new THREE.Vector3();
  sprite.onBeforeRender = (_r, _s, camera) => {
    sprite.getWorldPosition(labelWorld);
    const scale = THREE.MathUtils.clamp(camera.position.distanceTo(labelWorld) / 5, 0.08, 1);
    sprite.scale.set(2.4 * scale, 0.3 * scale, 1);
    sprite.updateMatrix(); sprite.updateMatrixWorld(true);
    sprite.modelViewMatrix.multiplyMatrices(camera.matrixWorldInverse, sprite.matrixWorld);
  };
  sprite.userData.setText = (value) => {
    if (sprite.userData.text === value) return;
    sprite.userData.text = value;
    const c = canvas.getContext('2d'); c.clearRect(0, 0, 512, 64);
    c.fillStyle = '#20180fe6'; c.fillRect(0, 0, 512, 64);
    c.fillStyle = '#f3d276'; c.font = '24px monospace'; c.textAlign = 'center'; c.fillText(value, 256, 42);
    texture.needsUpdate = true;
  };
  sprite.userData.setText(text);
  (group.userData.labels ??= []).push(sprite);
  return sprite;
}

/** A figure whose name rides on it, for people who walk about the court. */
export function makePerson(level, group, { id, name, x, z, color }) {
  const figure = new THREE.Group(); figure.name = id; figure.position.set(x, 0, z);
  const body = new THREE.Mesh(bodyGeometry, robe(color)); body.position.y = 0.58;
  const head = new THREE.Mesh(headGeometry, skin); head.position.y = 1.3;
  figure.add(body, head); group.add(figure);
  const label = makeLabel(figure, name, 0, 1.9, 0);
  (group.userData.labels ??= []).push(label);
  return { id, name, x, z, figure, label };
}

/** The gold marker over the next step: a ring on the floor and a diamond above it. */
export function makeBeacon(group) {
  // fog: false, so the marker still shows in the cistern's dark and down the long courts.
  const gold = new THREE.MeshBasicMaterial({ color: 0xf3d276, transparent: true, opacity: 0.85, depthWrite: false, fog: false });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.6, 28).rotateX(-Math.PI / 2), gold);
  ring.position.y = 0.2;
  // The diamond shows through walls and columns, so the way is never hidden.
  const diamond = new THREE.Mesh(new THREE.OctahedronGeometry(0.16), new THREE.MeshBasicMaterial({ color: 0xf3d276, depthTest: false, transparent: true, fog: false }));
  diamond.renderOrder = 999;
  // Keep the diamond a readable size at any distance, so it is not lost against a far wall.
  const at = new THREE.Vector3();
  diamond.onBeforeRender = (_renderer, _scene, camera) => {
    diamond.parent.localToWorld(at.copy(diamond.position));
    const k = THREE.MathUtils.clamp(camera.position.distanceTo(at) / 5, 1, 5);
    diamond.scale.set(k, k * 1.6, k);
    diamond.updateMatrix(); diamond.matrixWorld.multiplyMatrices(diamond.parent.matrixWorld, diamond.matrix);
    diamond.modelViewMatrix.multiplyMatrices(camera.matrixWorldInverse, diamond.matrixWorld);
  };
  const beacon = new THREE.Group(); beacon.name = 'next-step-beacon'; beacon.add(ring, diamond); beacon.visible = false;
  beacon.userData = { ring, diamond };
  group.add(beacon);
  return beacon;
}

function panel(parent) {
  let el = document.getElementById('site-activity-hud');
  if (el) return el;
  el = document.createElement('div'); el.id = 'site-activity-hud'; el.className = 'panel';
  el.style.cssText = 'display:none;top:72px;left:50%;transform:translateX(-50%);max-width:90%;text-align:center;font-size:11px;line-height:1.7;pointer-events:none';
  el.innerHTML = '<strong style="color:var(--gold)"></strong><div class="world-status"></div><div class="world-keys"></div>';
  (parent ?? document.getElementById('hud')).appendChild(el);
  return el;
}

export class SiteActivity {
  /** Seconds before an unfinished attempt closes on its own; null for none. */
  timeLimit = null;
  /** False when the subclass keeps its own `game.time`. */
  clock = true;
  /** True to list this site's people with the city's NPCs. */
  listPeople = false;
  controls = 'WASD walk · Q / Esc leave · R retry';

  constructor({ level, player, branch, parent, hud, audio, leave, onResult }, config = {}) {
    Object.assign(this, { level, player, branch, hud, audio, leave, onResult }, config);
    this.keys = {}; this.active = null; this.site = null; this.game = null;
    this.el = panel(parent); this.statusEl = this.el.querySelector('.world-status');
    window.addEventListener('blur', () => { this.keys = {}; this.player.clearKeys(); });
  }
  // --- subclass hooks -------------------------------------------------------
  build(_group, _site) {}
  reset(_game) {}
  act(_code, _target, _event) {}
  tick(_dt, _target) {}
  status() { return ''; }
  prompt(_target) { return ''; }
  resultText(_outcome) { return ''; }
  timeoutText() { return 'Time ran out before the work was done. Try again.'; }
  details() { return {}; }
  /** Where the next step is, as {x, z}; null hides the marker. */
  goal() { return null; }
  // --- helpers ----------------------------------------------------------------
  label(group, text, x, y, z) { return makeLabel(group, text, x, y, z); }
  /** A standing figure with its name floating above (not attached, so the figure can lie down). */
  person(group, name, role, x, z, color, labelled = true) {
    const figure = new THREE.Group(); figure.position.set(x, 0, z);
    const body = new THREE.Mesh(bodyGeometry, robe(color)); body.position.y = 0.58;
    const head = new THREE.Mesh(headGeometry, skin); head.position.y = 1.3;
    figure.add(body, head); group.add(figure);
    const target = { name, role, x, z, figure };
    if (labelled) target.tag = this.label(group, name, x, 1.9, z);
    if (this.listPeople) this.level.npcs.push({ id: `activity-${role}`, name, role: 'witness', x, z });
    return target;
  }
  /** Move a person (and its floating name) to a point. */
  place(target, x, z) {
    target.x = x; target.z = z; target.figure.position.set(x, target.figure.position.y, z);
    target.tag?.position.set(x, target.tag.position.y, z);
    const npc = this.level.npcs.find(n => n.id === `activity-${target.role}`);
    if (npc) { npc.x = x; npc.z = z; }
  }
  /** Finish gestures keep playing when the pilgrim steps back onto the road. */
  updateAftermath(dt) {
    if (!this.active && this.game?.done) this.aftermath?.(dt);
  }
  /** The nearest target in reach, as a copy carrying `ref` and `distance`. */
  nearest(reach = 1.8, targets = this.site.targets) {
    return targets.reduce((best, t) => {
      if (t.hidden) return best;
      const distance = Math.hypot(this.player.pos.x - t.x, this.player.pos.z - t.z);
      return distance < (t.range ?? reach) && (!best || distance < best.distance) ? { ...t, ref: t, distance } : best;
    }, null);
  }
  inArea() {
    const p = this.player.pos;
    if (this.area) { const a = this.area; return p.x >= a.minX && p.x <= a.maxX && p.z >= a.minZ && p.z <= a.maxZ; }
    if (this.center) return Math.hypot(p.x - this.center.x, p.z - this.center.z) < this.radius;
    const area = SITES.find(site => site.id === this.active.id)?.area;
    if (!area) return false;
    // The court and its road entrance count; walking on into the city releases it.
    const margin = 8;
    return p.x >= area.x * CELL - margin && p.x <= (area.x + area.w) * CELL + margin
      && p.z >= area.y * CELL - margin && p.z <= (area.y + area.h) * CELL + margin;
  }
  // --- lifecycle --------------------------------------------------------------
  start(def) { this.hud.clearResult();
    this.active = { id: def.id }; this.keys = {}; this.player.clearKeys();
    if (!this.site) {
      const group = new THREE.Group(); group.name = `world-activity-${def.id}`;
      this.level.featureGroups[def.id].add(group);
      this.site = { group, targets: [] };
      this.build(group, this.site);
      this.beacon = makeBeacon(group);
    }
    this.game = { time: 0, done: null };
    Object.assign(this.game, this.reset(this.game));
    this.el.style.display = 'block';
    this.el.querySelector('strong').textContent = this.title;
    this.el.querySelector('.world-keys').textContent = this.controls;
    const intro = typeof this.intro === 'function' ? this.intro() : this.intro;
    if (intro) this.hud.message(intro, 7000);
    this.update(0);
  }
  key(e, down) {
    if (!this.active) return;
    e = asChoice(e);
    this.player.onKey(e, down);
    if (!this.inArea()) { this.close({ walkingAway: true }); return; }
    this.keys[e.code] = down;
    // The first real action starts the clock in games that wait for it (waitForStart).
    if (down && this.game && ['KeyW','KeyA','KeyS','KeyD','KeyE','Space','Digit1','Digit2','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)) this.game.started = true;
    if (KEYS.includes(e.code)) e.preventDefault?.();
    if (!down || e.repeat) return;
    if (e.code === 'KeyQ' || e.code === 'Escape') { this.close(); return; }
    if (e.code === 'KeyR') { this.start(this.active); return; }
    if (this.game.done) return;
    const target = this.nearest();
    this.act(e.code, target, e);
    // E with nothing in reach answers anyway, and points at the marker.
    // Games with their own reach (a near() of their own) count that too.
    const reach = target ?? (typeof this.near === 'function' ? this.near() : null);
    if (e.code === 'KeyE' && !reach && !this.quietE && this.active && !this.game.done) {
      this.hud.message(this.goal() ? 'Nothing to use here. Walk to the gold marker.' : 'Nothing to use here.', 2200);
    }
    if (e.code === 'Space' && !reach && !this.quietE && this.active && !this.game.done && this.goal()) this.hud.message('Move closer to the gold marker, then try the action.', 2200);
  }
  update(dt) {
    if (!this.active) return;
    if (FEATURES[this.active.id] === false) { this.close(); return; }
    if (document.hidden) { this.keys = {}; this.player.clearKeys(); return; }
    this.player.update(dt);
    if (!this.inArea()) { this.close({ walkingAway: true }); return; }
    for (const label of this.site.group.userData.labels ?? []) {
      const world = label.getWorldPosition(label.userData.world ??= new THREE.Vector3());
      const scale = THREE.MathUtils.clamp(Math.hypot(world.x - this.player.pos.x, world.z - this.player.pos.z) / 4, 0.2, 1);
      label.scale.set(2.4 * scale, 0.3 * scale, 1);
      // A name right at your eyes covers the view: let it go until you step back.
      label.visible = Math.hypot(world.x - this.player.pos.x, world.z - this.player.pos.z) > 1.3;
    }
    // holdClock() lets a game keep its clock still until the player begins.
    if (!this.game.done && this.clock && !this.holdClock?.() && !(this.waitForStart && !this.game.started)) {
      this.game.time += dt;
      if (this.timeLimit && this.game.time >= this.timeLimit) this.finish('unfinished', this.timeoutText());
      else if (this.timeLimit && !this.game.warned && this.timeLimit - this.game.time <= 15) {
        this.game.warned = true;
        this.hud.message('Fifteen seconds left.', 2500); this.audio?._t(523, 0.2, 'triangle', 0.06);
      }
    }
    const target = this.nearest();
    this.tick(dt, target);
    if (!this.active) return;
    this.statusEl.textContent = this.status();
    if(this.game.done)this.el.querySelector('.world-keys').textContent='R retry · Q / Esc return to the road';
    this.updateBeacon(dt);
    this.hud.showPrompt(this.game.done
      ? `${this.game.done.toUpperCase()} · R retry · Q / Esc return to the road`
      : this.prompt(target) || 'Walk to a labeled place · Q / Esc leave');
  }
  updateBeacon(dt) {
    const b = this.beacon; if (!b) return;
    const goal = this.game.done ? null : this.goal();
    b.visible = !!goal;
    if (!goal) return;
    const p = this.player.pos, local = this.site.group.worldToLocal(new THREE.Vector3(goal.x, 0, goal.z));
    b.position.set(local.x, 0, local.z);
    const t = (this.beaconTime = (this.beaconTime ?? 0) + dt);
    b.userData.ring.scale.setScalar(1 + Math.sin(t * 4) * 0.12);
    const close = Math.hypot(goal.x - p.x, goal.z - p.z) < 1.4;
    b.userData.diamond.visible = !close;
    b.userData.diamond.position.y = 2.3 + Math.sin(t * 3) * 0.12;
    b.userData.diamond.rotation.y = t * 1.5;
  }
  finish(outcome, text = this.resultText(outcome)) {
    if (this.game.done) return;
    this.game.done = outcome; this.keys = {}; this.player.clearKeys();
    const key = `activity:${this.active.id}`, reward = outcome !== 'unfinished' && !this.branch.flags[key];
    let kept = null;
    if (reward) {
      this.branch.setFlag(key, outcome);
      kept = grantKeepsake(this.branch.inventory, this.active.id, outcome);
      if (outcome === 'humble') this.branch.addGrace(SITE_GRACE); else this.branch.addPride(SITE_PRIDE);
      this.branch.save(); this.onResult();
    }
    const tail = outcome === 'unfinished' ? 'Meters unchanged.' : reward ? outcome === 'humble' ? `(+${SITE_GRACE} grace)` : `(+${SITE_PRIDE} pride)` : `Practice: meters unchanged (your first finish here was ${this.branch.flags[key]}).`;
    this.hud.message(`${text} ${tail}${kept ? ` Added to your satchel: ${kept}.` : ''}`, 8000);
    this.hud.pinResult(`${text} ${tail}${kept ? ` Added to your satchel: ${kept}.` : ''}`);
  }
  close({ walkingAway = false } = {}) { this.hud.clearResult();
    const place = this.room, unfinished = this.game && !this.game.done;
    this.keys = {};
    if (!walkingAway) this.player.clearKeys();
    this.active = null; this.el.style.display = 'none'; this.hud.hidePrompt();
    this.cleanup?.();
    // Walking out ends the activity: say so, rather than ending in silence.
    if (walkingAway) this.hud.message(unfinished ? `You walk out of ${place ?? 'the court'} with the work unfinished. Its sign by the road starts it again.` : '', unfinished ? 4500 : 0);
    this.leave({ walkingAway });
  }
  snapshot() {
    if (!this.active) return null;
    return { id: this.active.id, outcome: this.game.done, ...this.details() };
  }
}
