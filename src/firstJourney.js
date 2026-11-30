import * as THREE from 'three';
import { makePerson, makeBeacon, makeLabel } from './activities/siteKit.js';

const KEY = 'pride-humility:first-journey-seen';
const DELIVERY = { x: 52, z: 24 };
const PRAYER = { x: 55.5, z: 39 };
const TABLE = { x: 54.5, z: 25.5 };
const seen = () => { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } };
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

// A complete first favor uses the real parcel and recipient. Only the scene
// is shortened; delivery, inventories and later church recollections agree.
export class FirstJourney {
  constructor({ level, player, camera, market, branch, audio, wayTo, onEnd, onExplore, onRestart }) {
    Object.assign(this, { level, player, camera, market, branch, audio, wayTo, onEnd, onExplore, onRestart });
    this.recipient = market.npcs.find(n => n.id === 'vendor-5-1');
    this.active = false; this.built = false; this.elapsed = 0; this.dwell = 0;
    this.panel = document.getElementById('first-journey-hint');
    this.line = document.getElementById('first-journey-line');
    this.cue = document.getElementById('first-journey-cue');
    this.end = document.getElementById('first-journey-end');
    document.getElementById('first-journey-explore').onclick = () => this.explore();
    document.getElementById('first-journey-restart').onclick = () => this.onRestart();
    if (this.data) { this.build(); this.placeForStage(); }
  }
  get data() { return this.branch.flags.firstJourney; }
  get stage() { return this.data?.stage; }

  offer() {
    if (this.active) return true;
    if (this.data?.acknowledged) return false;
    if (!this.data && (seen() || this.branch.flags['errand:bread'] !== 'carrying')) return false;
    const resuming = !!this.data;
    if (!this.data) { this.branch.flags.firstJourney = { stage: 'deliver', acknowledged: false }; this.branch.save(); }
    this.build(); this.placeForStage(); this.active = true;
    this.market.focus(this.recipient.id);
    if (resuming && this.stage !== 'deliver') {
      const at = this.stage === 'share' ? { x: 50, z: 22 } : this.stage === 'walk' ? { x: 51, z: 26 } : { x: 52, z: 38 };
      const target = this.stage === 'share' ? TABLE : { x: 57.5, z: 40 };
      this.player.setStart(new THREE.Vector3(at.x, 0, at.z));
      this.camera.rotation.set(0, Math.atan2(-(target.x - at.x), -(target.z - at.z)), 0);
    }
    document.body.classList.add('first-journey');
    if (this.stage === 'done') this.showEnd();
    return true;
  }

  mesh(geometry, color, parent = this.group) {
    const mesh = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ color })); parent.add(mesh); return mesh;
  }
  loaf(parent) {
    const loaf = this.mesh(new THREE.SphereGeometry(0.2, 10, 6), 0xd49a4c, parent);
    loaf.scale.set(1.35, 0.6, 0.8); return loaf;
  }
  build() {
    if (this.built) return;
    this.built = true; this.group = new THREE.Group(); this.group.name = 'first-journey'; this.level.group.add(this.group);
    this.marker = makeBeacon(this.group);
    this.name = makeLabel(this.group, 'Theodora', DELIVERY.x, 2.1, DELIVERY.z);
    const board = this.mesh(new THREE.BoxGeometry(1.8, 0.12, 1.1), 0x805836); board.position.set(TABLE.x, 0.82, TABLE.z);
    for (const dx of [-0.65, 0.65]) { const leg = this.mesh(new THREE.BoxGeometry(0.12, 0.8, 0.7), 0x62452d); leg.position.set(TABLE.x + dx, 0.4, TABLE.z); }
    this.level.addCollider(TABLE.x, TABLE.z, 1.8, 1.1, 0.9);
    this.basket = new THREE.Group(); this.basket.name = 'bread-handoff'; this.group.add(this.basket);
    const bowl = this.mesh(new THREE.CylinderGeometry(0.43, 0.3, 0.22, 10, 1, true), 0x9e7848, this.basket); bowl.position.y = 0.11;
    this.loaves = [-0.22, 0, 0.22].map((x, i) => { const loaf = this.loaf(this.basket); loaf.position.set(x, 0.25, i % 2 * 0.2 - 0.1); return loaf; });
    this.workers = [
      { id: 'first-journey-worker-1', name: 'Eleni · Stable hand', x: 55, z: 27, color: 0x836d4c },
      { id: 'first-journey-worker-2', name: 'Petros · Stable hand', x: 57, z: 25.8, color: 0x567d86 },
    ].map(data => {
      const person = makePerson(this.level, this.group, data);
      person.bread = this.loaf(person.figure); person.bread.position.set(-0.3, 0.9, -0.3); person.bread.visible = false;
      return person;
    });
    const wall = this.mesh(new THREE.BoxGeometry(0.22, 2.8, 2.8), 0x96846a); wall.position.set(58.3, 1.4, 40);
    const panel = this.mesh(new THREE.BoxGeometry(0.08, 1.15, 0.8), 0x663b2a); panel.position.set(58.12, 1.65, 40);
    for (const [height, width] of [[0.7, 0.07], [0.07, 0.45]]) {
      const cross = this.mesh(new THREE.BoxGeometry(0.09, height, width), 0xf3d276); cross.position.set(58.05, 1.75, 40);
    }
    const stand = this.mesh(new THREE.BoxGeometry(0.9, 0.12, 1.5), 0x745435); stand.position.set(57.5, 0.9, 40);
    this.flames = [39.6, 40, 40.4].map(z => {
      const candle = this.mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.38, 6), 0xf1dba4); candle.position.set(57.5, 1.15, z);
      const flame = new THREE.Mesh(new THREE.SphereGeometry(0.065, 6, 5), new THREE.MeshBasicMaterial({ color: 0xffce79 }));
      flame.position.set(57.5, 1.4, z); flame.scale.y = 1.7; this.group.add(flame); return flame;
    });
    this.light = new THREE.PointLight(0xffcd84, 0.8, 7); this.light.position.set(57, 1.6, 40); this.group.add(this.light);
    this.level.addCollider(58.3, 40, 0.22, 2.8, 2.8);
    this.level.addCollider(57.5, 40, 0.9, 1.5, 1);
    this.prayerLabel = makeLabel(this.group, 'A quiet corner for prayer', 56.7, 2.7, 40);
  }

  placeForStage() {
    const later = ['pray', 'done'].includes(this.stage);
    Object.assign(this.recipient, later ? { x: 54.5, z: 39.8 } : DELIVERY);
    this.name.position.set(this.recipient.x, 2.1, this.recipient.z);
    this.market.update(0, 0, this.player.pos);
    this.basket.position.set(TABLE.x, 0.9, TABLE.z);
    this.basket.visible = this.stage !== 'deliver';
    this.workers.forEach((person, i) => {
      if (later) person.figure.position.set(55.2 + i * 1.1, 0, 41.5);
      person.bread.visible = this.stage !== 'deliver';
    });
    this.flames[2].visible = later;
    this.name.visible = !later; this.workers.forEach(person => { person.label.visible = !later; });
    this.prayerLabel.visible = this.stage === 'walk';
    this.loaves.forEach((loaf, i) => { loaf.visible = this.stage === 'deliver' || i === 2; });
  }
  setStage(stage) {
    this.data.stage = stage; this.elapsed = 0; this.dwell = 0; this.branch.save();
    if (stage === 'share') {
      this.handoffStart = this.basket.position.clone(); this.player.clearKeys(); this.player.vel.set(0, 0, 0);
    }
  }
  goal() {
    if (!this.active || this.stage === 'done') return null;
    if (this.player.pos.x < 45 && this.player.pos.z < 24) return { x: 40.5, z: 13.5 };
    return ['deliver', 'share'].includes(this.stage) ? DELIVERY : PRAYER;
  }
  showEnd() {
    this.panel.hidden = true; this.marker.visible = false; this.player.clearKeys(); this.player.unlock();
    this.end.hidden = false; this.onEnd(); document.getElementById('first-journey-explore').focus();
  }
  explore() {
    if (!this.active || this.stage !== 'done') return;
    this.data.acknowledged = true; this.branch.save();
    try { localStorage.setItem(KEY, '1'); } catch { /* private mode */ }
    this.active = false; this.end.hidden = true; this.panel.hidden = true; this.marker.visible = false;
    this.market.focus();
    document.body.classList.remove('first-journey'); this.onExplore();
  }
  key(e) {
    if (e.code !== 'Tab') return;
    const controls = [...this.end.querySelectorAll('button')], first = controls[0], last = controls.at(-1);
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  update(dt, playing) {
    if (!this.active || this.stage === 'done') return;
    this.panel.hidden = !playing;
    this.marker.visible = playing && (['deliver', 'walk'].includes(this.stage) || (this.stage === 'pray' && distance(this.player.pos, PRAYER) >= 4));
    if (!playing) return;
    this.basket.visible = true;
    const meeting = ['deliver', 'share'].includes(this.stage);
    this.name.visible = meeting; this.workers.forEach(person => { person.label.visible = meeting; });
    this.prayerLabel.visible = this.stage === 'walk';
    this.elapsed += dt;
    const pos = this.player.pos, target = this.goal();
    this.marker.position.set(target.x, 0, target.z); this.marker.userData.diamond.position.y = 2.3 + Math.sin(this.elapsed * 2) * 0.1;
    const near = distance(pos, DELIVERY) < 3;
    if (this.stage === 'deliver') {
      this.line.textContent = 'Bring the bread to Theodora.';
      this.cue.textContent = `Theodora · ${this.wayTo(target.x, target.z)} · ${Math.round(distance(pos, target))} paces`;
      this.basket.position.copy(this.camera.localToWorld(new THREE.Vector3(0.38, -0.6, -0.9)));
      this.dwell = near ? this.dwell + dt : 0;
      if (this.dwell >= 0.2) {
        if (this.branch.flags['errand:bread'] === 'carrying' && !this.market.errandAction(this.recipient, 'deliverQuietly', this.branch)) {
          this.line.textContent = 'The bread is still in your satchel. Come a little closer.'; return;
        }
        if (!['quiet', 'praise'].includes(this.branch.flags['errand:bread'])) return;
        this.setStage('share');
      }
    } else if (this.stage === 'share') {
      this.line.textContent = '“Thank you. They haven’t eaten yet.”';
      this.cue.textContent = this.elapsed < 2 ? 'Theodora takes the bread.' : 'Eleni and Petros share the loaves.';
      if (this.handoffStart) this.basket.position.lerpVectors(this.handoffStart, new THREE.Vector3(TABLE.x, 0.9, TABLE.z), Math.min(1, this.elapsed / 1.5));
      this.workers.forEach((person, i) => {
        const shared = this.elapsed > 2 + i * 0.5; person.bread.visible = shared; this.loaves[i].visible = !shared;
        if (shared) person.figure.rotation.y = Math.atan2(pos.x - person.figure.position.x, pos.z - person.figure.position.z);
      });
      if (this.elapsed >= 6) this.setStage('walk');
    } else if (this.stage === 'walk') {
      this.line.textContent = '“Come. Let’s thank God together.”';
      this.cue.textContent = `Walk to the candles · ${this.wayTo(PRAYER.x, PRAYER.z)} · ${Math.round(distance(pos, PRAYER))} paces`;
      const t = Math.min(1, this.elapsed / 7);
      this.recipient.x = THREE.MathUtils.lerp(DELIVERY.x, 54.5, t); this.recipient.z = THREE.MathUtils.lerp(DELIVERY.z, 39.8, t);
      this.name.position.set(this.recipient.x, 2.1, this.recipient.z); this.market.update(0, 0, pos);
      this.workers.forEach((person, i) => { person.figure.position.set(THREE.MathUtils.lerp(55 + i * 2, 55.2 + i * 1.1, t), 0, THREE.MathUtils.lerp(27 - i * 1.2, 41.5, t)); });
      if (distance(pos, PRAYER) < 3 && t === 1) { this.setStage('pray'); this.player.clearKeys(); this.player.vel.set(0, 0, 0); }
    } else if (this.stage === 'pray') {
      const together = distance(pos, PRAYER) < 4;
      if (!together) this.elapsed = Math.max(0, this.elapsed - dt);
      this.line.textContent = together ? 'Lord Jesus Christ, Son of God, have mercy on us.' : 'There’s a place for you by the candles.';
      this.cue.textContent = together ? 'You stand together for a moment.' : `Return to the candles · ${this.wayTo(PRAYER.x, PRAYER.z)}`;
      this.flames[2].visible = together;
      if (this.elapsed >= 9) { this.setStage('done'); this.showEnd(); }
    }
    this.light.intensity = 0.8 + Math.sin(this.elapsed * 4) * 0.08;
  }
}
