import * as THREE from 'three';
import { SiteActivity, makeLabel, makePerson } from './siteKit.js';

export const ROOM = 'The Mosaic Peristyle';
const CENTER = { x: 76, z: 264 };
const STEP = 1.3;
// Rotation steps turn the gold quarter: 0 north, 1 west, 2 south, 3 east.
const dir = (r) => ({ x: -Math.sin(r * Math.PI / 2), z: -Math.cos(r * Math.PI / 2) });
const PIECES = [];
for (let gz = -1; gz <= 1; gz++) for (let gx = -1; gx <= 1; gx++) {
  if (!gx && !gz) continue;
  // Gold faces the fixed medallion: across rows, or along the middle row.
  const target = gz ? (gz < 0 ? 2 : 0) : (gx < 0 ? 3 : 1);
  PIECES.push({ x: CENTER.x + gx * STEP, z: CENTER.z + gz * STEP, target });
}
const START_OFFSETS = [1, 2, 3, 1, 3, 2, 1, 2];
const BORDER = [];
for (let i = -2; i <= 2; i++) BORDER.push([i, -2]);
for (let i = -1; i <= 2; i++) BORDER.push([2, i]);
for (let i = 1; i >= -2; i--) BORDER.push([i, 2]);
for (let i = 1; i >= -1; i--) BORDER.push([-2, i]);
const BORDER_SECONDS = 1.8;

/** Quarter-patterned tile: gold toward local north, terracotta south, cream sides. */
function tileGeometry(size) {
  const h = size / 2, y = 0;
  const tri = (ax, az, bx, bz) => [0, y, 0, ax, y, az, bx, y, bz];
  const positions = [...tri(h, -h, -h, -h), ...tri(-h, -h, -h, h), ...tri(-h, h, h, h), ...tri(h, h, h, -h)];
  const colors = [];
  for (const c of [0xd9ad3c, 0xe6dcc0, 0x9a3f2b, 0xe6dcc0]) {
    const color = new THREE.Color(c); for (let v = 0; v < 3; v++) colors.push(color.r, color.g, color.b);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  g.computeVertexNormals();
  return g;
}

export default class MosaicPeristyle extends SiteActivity {
  constructor(options) {
    super(options, { room: ROOM, title: 'THE SHARED FLOOR', center: CENTER, radius: 15, timeLimit: 240,
      controls: 'WASD walk · E turn tile / speak · Space press tile · 2 present the floor as yours · 1 name Melania · Q / Esc leave · R retry' });
  }
  build(group) {
    this.group = group;
    const material = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    const geometry = tileGeometry(1.1);
    this.dummy = new THREE.Object3D();
    this.tiles = new THREE.InstancedMesh(geometry, material, PIECES.length); this.tiles.name = 'pilgrim-tiles';
    this.border = new THREE.InstancedMesh(tileGeometry(1.1), material, BORDER.length); this.border.name = 'novice-border';
    for (const mesh of [this.tiles, this.border]) {
      mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(CENTER.x, 0.2, CENTER.z), 5); group.add(mesh);
    }
    const bed = new THREE.Mesh(new THREE.BoxGeometry(STEP * 5 + 0.3, 0.04, STEP * 5 + 0.3), new THREE.MeshLambertMaterial({ color: 0x8b7c66 }));
    bed.position.set(CENTER.x, 0.11, CENTER.z); group.add(bed);
    const medallion = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.05, 16), this.level.mat.get('gold'));
    medallion.position.set(CENTER.x, 0.15, CENTER.z); group.add(medallion);
    // Sinopia: the red underdrawing on the setting bed shows where each gold quarter belongs.
    const marks = new THREE.InstancedMesh(new THREE.BoxGeometry(0.5, 0.02, 0.07), new THREE.MeshLambertMaterial({ color: 0xb4402a }), PIECES.length);
    PIECES.forEach((p, i) => {
      const d = dir(p.target);
      this.dummy.position.set(p.x + d.x * 0.61, 0.135, p.z + d.z * 0.61); this.dummy.rotation.set(0, p.target * Math.PI / 2, 0);
      this.dummy.updateMatrix(); marks.setMatrixAt(i, this.dummy.matrix);
    });
    marks.boundingSphere = new THREE.Sphere(new THREE.Vector3(CENTER.x, 0.1, CENTER.z), 4); group.add(marks);
    this.master = makePerson(this.level, group, { id: 'mosaic-master', name: 'Kosmas · Master', x: 71.5, z: 262, color: 0x5d4a7a });
    this.novice = makePerson(this.level, group, { id: 'mosaic-novice', name: 'Melania · Novice', x: 79.6, z: 264, color: 0x6c7d5a });
    this.shared = makeLabel(group, 'One floor, two hands', CENTER.x, 2.6, CENTER.z); this.shared.visible = false;
    for (const t of [this.master, this.novice]) this.level.npcs.push({ id: t.id, name: t.name, role: 'witness', x: t.x, z: t.z });
  }
  reset() {
    this.master.figure.position.set(71.5,0,262);this.master.figure.rotation.set(0,0,0);this.novice.figure.rotation.set(0,0,0);
    return { rotation: PIECES.map((p, i) => (p.target + START_OFFSETS[i]) % 4), shown: PIECES.map((p, i) => (p.target + START_OFFSETS[i]) % 4),
      border: 0, loose: -1, press: 0, repaired: false, last: -1 };
  }
  finish(outcome,text){
    if(outcome==='proud'&&!this.branch.flags['activity:mosaicPeristyle'])this.branch.flags['repair-seed:mosaicPeristyle']={tileRepaired:this.game.repaired};
    super.finish(outcome,text);
  }
  intro() { return 'Kosmas: “Set the eight tiles around the medallion. Melania sets the border.” Match each gold quarter to the red line on the bed. Once your eight are set, show Kosmas the floor (2) and the praise is yours.'; }
  timeoutText() { return `The mortar sets with ${this.aligned()} of ${PIECES.length} of your tiles meeting the red line. Try again.`; }
  get focus() { return CENTER; }
  goal() {
    const g = this.game, p = this.player.pos;
    if (this.complete()) return !g.repaired ? PIECES[g.loose] : g.border < BORDER.length ? { x: this.novice.figure.position.x, z: this.novice.figure.position.z } : this.master;
    const open = PIECES.filter((piece, i) => g.rotation[i] !== piece.target);
    return open.reduce((a, b) => (Math.hypot(a.x - p.x, a.z - p.z) <= Math.hypot(b.x - p.x, b.z - p.z) ? a : b), open[0]) ?? null;
  }
  aligned() { return this.game.rotation.filter((r, i) => r === PIECES[i].target).length; }
  complete() { return this.game.loose >= 0; }
  targets() {
    return [...PIECES.map((p, i) => ({ ...p, role: 'tile', index: i })), { ...this.master, role: 'master' }, { ...this.novice, role: 'novice', x: this.novice.figure.position.x, z: this.novice.figure.position.z }];
  }
  near() { return this.nearest(1.05, this.targets()) ?? this.nearest(1.8, this.targets().filter(t => t.role !== 'tile')); }
  act(code) {
    const g = this.game, t = this.near(); if (!t) return;
    if (t.role === 'tile' && code === 'KeyE') {
      if (g.last < 0) this.player.camera.rotation.x = -0.8;
      if (this.complete()) { this.hud.message(t.index === g.loose && !g.repaired ? 'That tile rocks under your hand. Hold Space to press it into the bed.' : 'The tile is set.', 3500); return; }
      const left = (PIECES[t.index].target - g.rotation[t.index] + 4) % 4;
      if (left > 1) this.hud.message(`The tile turns. ${left - 1} more turn${left > 2 ? 's' : ''} to meet the red line.`, 1500);
      if (g.rotation[t.index] === PIECES[t.index].target) { this.hud.message('This tile already meets the red line. Walk to the gold marker for the next one.', 2500); return; }
      g.rotation[t.index] = (g.rotation[t.index] + 1) % 4; g.last = t.index;
      if (g.rotation[t.index] === PIECES[t.index].target) {
        this.audio?._t(660, 0.12, 'triangle', 0.06); this.audio?._t(990, 0.18, 'triangle', 0.05, 0.08);
        this.hud.message(`Gold meets the red line. ${this.aligned()} of ${PIECES.length} set.`, 1800);
      }
      if (this.aligned() === PIECES.length) g.loose = g.last;
    } else if (t.role === 'novice' && code === 'KeyE') {
      this.hud.message(g.border < BORDER.length ? 'Melania: “I am setting the border, one stone at a time.”' : 'Melania: “The border is done. I hope the master likes it.”', 4500);
    } else if (t.role === 'master') {
      const ready = this.complete() && g.border >= BORDER.length;
      // The proud answer is open as soon as your own tiles are set; naming Melania waits for her border.
      if (code === 'KeyE' || (code === 'KeyF' && !this.complete()) || (code === 'KeyH' && !ready)) {
        this.hud.message(!this.complete() ? 'Kosmas: “Finish the eight tiles around the medallion, then show me the floor.” (2 presents it as yours)' : g.border < BORDER.length ? 'Kosmas: “Is the floor done? Present it now (2), or wait for Melania’s border and we will look at the whole floor.”' : 'Kosmas: “The floor is finished. Whose hands made it?” 2 take the credit · 1 name Melania', 5000);
      } else if (code === 'KeyF') {
        this.audio?._t(523, 0.4, 'triangle', 0.08); this.audio?._t(784, 0.5, 'triangle', 0.07, 0.12);
        this.finish('proud', `Kosmas praises the whole floor as your work. Melania stands back in silence.${g.repaired ? '' : ' Your loose tile still rocks underfoot.'}`);
      } else if (code === 'KeyH') {
        if (!g.repaired) this.hud.message('Kosmas: “Before we speak of her border, look again at your own tiles.”', 5000);
        else { this.finish('humble', 'You name Melania’s border and point to the tile you reset. Kosmas: “One floor, two hands.” Melania will remember who worked beside her.'); }
      }
    }
  }
  tick(dt) {
    const g = this.game, t = this.near();
    if (!g.done) {
      g.border = Math.min(BORDER.length, g.time / BORDER_SECONDS);
      if (this.complete() && !g.repaired && t?.role === 'tile' && t.index === g.loose && this.keys.Space) {
        g.press += dt;
        if (g.press >= 1.2) { g.repaired = true; this.hud.message('The tile settles flush with its neighbors.', 3000); }
      }
    }
    PIECES.forEach((p, i) => {
      // Tiles turn visibly instead of snapping.
      let delta = g.rotation[i] - g.shown[i]; if (delta < 0) delta += 4;
      g.shown[i] = delta < 0.02 ? g.rotation[i] : (g.shown[i] + Math.min(delta, dt * 6)) % 4;
      const loose = i === g.loose && !g.repaired, lift = loose ? 0.08 * (1 - g.press / 1.2) : 0;
      this.dummy.position.set(p.x, 0.15 + lift, p.z);
      this.dummy.rotation.set(loose ? Math.sin(g.time * 9) * 0.08 : 0, g.shown[i] * Math.PI / 2, 0);
      this.dummy.updateMatrix(); this.tiles.setMatrixAt(i, this.dummy.matrix);
    });
    this.tiles.instanceMatrix.needsUpdate = true;
    const placed = Math.floor(g.border);
    BORDER.forEach(([bx, bz], i) => {
      this.dummy.position.set(CENTER.x + bx * STEP, 0.15, CENTER.z + bz * STEP);
      // Gold faces outward around the border, framing the panel.
      const r = Math.abs(bz) === 2 ? (bz < 0 ? 0 : 2) : (bx < 0 ? 1 : 3);
      this.dummy.rotation.set(0, r * Math.PI / 2, 0); this.dummy.scale.setScalar(i < placed ? 1 : 0.001);
      this.dummy.updateMatrix(); this.border.setMatrixAt(i, this.dummy.matrix);
    });
    this.dummy.scale.setScalar(1);
    this.border.instanceMatrix.needsUpdate = true;
    const at = BORDER[Math.min(placed, BORDER.length - 1)];
    const kneel = { x: CENTER.x + at[0] * STEP * 1.45, z: CENTER.z + at[1] * STEP * 1.45 };
    if(g.done)this.aftermath(dt);
    else if (g.border < BORDER.length) this.novice.figure.position.set(kneel.x, 0, kneel.z);
    else this.novice.figure.position.set(CENTER.x + 4.4, 0, CENTER.z + 1.5);
    this.novice.label.userData.setText(g.done === 'humble' ? 'Melania · Your collaborator' : 'Melania · Novice');
    this.shared.visible = g.done === 'humble';
  }
  aftermath(dt) {
    const g=this.game;if((g.aftermath??0)>=6)return;
    g.noviceFrom??={x:this.novice.figure.position.x,z:this.novice.figure.position.z};
    g.aftermath=Math.min(6,(g.aftermath??0)+dt);const t=g.aftermath,p=Math.min(1,t/5);
    const to=g.done==='humble'?{x:73,z:261.5}:{x:82,z:270};
    this.novice.figure.position.set(g.noviceFrom.x+(to.x-g.noviceFrom.x)*p,0,g.noviceFrom.z+(to.z-g.noviceFrom.z)*p);
    this.novice.figure.rotation.x=g.done==='humble'&&t>4?Math.sin((t-4)*Math.PI/2)*0.15:0;
    this.master.figure.rotation.y=g.done==='humble'?-Math.PI/2:0;
    this.master.figure.rotation.x=t<3?Math.sin(t*4)*0.12:0;
    for(const person of [this.novice,this.master]){
      person.x=person.figure.position.x;person.z=person.figure.position.z;
      const npc=this.level.npcs.find(n=>n.id===person.id);if(npc){npc.x=person.x;npc.z=person.z;}
    }
  }
  status() {
    const g = this.game;
    return `Your tiles aligned ${this.aligned()}/${PIECES.length} · Melania’s border ${Math.floor(g.border)}/${BORDER.length}${this.complete() && !g.repaired ? ' · one of your tiles sits proud of the bed' : ''} · mortar ${Math.max(0, Math.ceil(this.timeLimit - g.time))}s`;
  }
  prompt() {
    const g = this.game, t = this.near();
    if (t?.role === 'tile' && this.complete() && g.repaired) return g.border >= BORDER.length ? 'The tiles are set. Walk to Kosmas at the gold marker.' : 'Melania is finishing the border. Wait beside her at the gold marker.';
    if (!t && this.complete() && !g.repaired) return 'Walk to the rocking tile at the gold marker. Hold Space to settle it.';
    if (!t) return this.complete() ? 'Kosmas waits (gold marker): 2 presents the floor as yours' + (g.repaired ? '' : ' · one of your tiles still rocks') : 'Walk onto the tile at the gold marker and press E to turn it';
    if (t.role === 'tile') return this.complete() ? t.index === g.loose && !g.repaired ? 'Hold Space · press the rocking tile into the bed' : 'This tile is set' : 'E · turn the tile until gold meets the red line';
    if (t.role === 'novice') return 'E · speak with Melania';
    if (!this.complete()) return 'E · speak with Kosmas';
    return g.border >= BORDER.length ? '[2] Present the floor as yours · [1] Name Melania’s border' : '[2] Present the floor as yours now · or wait for Melania’s border';
  }
  snapshot() {
    if (!this.active) return null; const g = this.game;
    return { id: 'mosaicPeristyle', outcome: g.done, aligned: this.aligned(), border: Math.floor(g.border), loose: g.loose, repaired: g.repaired, time: g.time };
  }
}
export { PIECES };
