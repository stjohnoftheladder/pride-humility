import * as THREE from 'three';
import { makePerson, makeBeacon } from './activities/siteKit.js';

const KEY = 'pride-humility:welcome-v2';
export const welcomeSeen = () => { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } };

// A small encounter in the existing gate court. Progress follows what the
// player actually does, rather than advancing through instruction cards.
export class Welcome {
  constructor({ level, player, camera, start, touch, onFinish }) {
    Object.assign(this, { level, player, camera, start, touch, onFinish });
    this.active = false;
    this.group = new THREE.Group(); this.group.name = 'welcome-anna';
    level.group.add(this.group); this.group.visible = false;
    this.person = makePerson(level, this.group, { id: 'welcome-anna-person', name: 'Anna', x: start.x + 8, z: start.z, color: 0x658474 });
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.65, 6), new THREE.MeshLambertMaterial({ color: 0x658474 }));
    arm.position.set(-0.36, 1.02, 0); arm.rotation.z = -0.65;
    this.person.figure.add(arm); this.arm = arm;
    this.marker = makeBeacon(this.group);
    this.arch = { x: 40.5, z: 13.5 };
    this.panel = document.getElementById('welcome-hint');
    this.line = document.getElementById('welcome-line');
    this.cue = document.getElementById('welcome-cue');
  }

  begin() {
    this.active = true; this.group.visible = true;
    this.player.setStart(this.start); this.player.clearKeys();
    this.camera.rotation.set(0, -Math.PI / 2, 0);
    this.setStep('walk');
    document.body.classList.add('welcoming');
    this.panel.hidden = false;
  }

  setStep(step) { this.step = step; this.elapsed = 0; this.idle = 0; this.lastPos = this.player.pos.clone(); this.lastYaw = this.camera.rotation.y; }

  finish(skipped = false) {
    if (!this.active) return;
    this.active = false; this.group.visible = false; this.panel.hidden = true;
    this.marker.visible = false; this.player.clearKeys();
    document.body.classList.remove('welcoming');
    try { localStorage.setItem(KEY, '1'); } catch { /* private mode */ }
    this.onFinish(skipped);
  }

  update(dt, playing, clickWalking = false) {
    if (!this.active || !playing) return;
    this.elapsed += dt;
    const pos = this.player.pos;
    const moving = pos.distanceTo(this.lastPos) > 0.015 || Math.abs(this.camera.rotation.y - this.lastYaw) > 0.005;
    this.idle = moving ? 0 : this.idle + dt;
    this.lastPos.copy(pos); this.lastYaw = this.camera.rotation.y;
    this.person.figure.rotation.y = Math.atan2(pos.x - this.person.x, pos.z - this.person.z);
    this.arm.rotation.z = -0.8 + Math.sin(this.elapsed * 4) * 0.22;
    const walking = this.touch ? 'Hold the lower left side to walk toward Anna.' : clickWalking ? 'Click the ground near Anna to walk over.' : this.idle > 7 ? 'Hold W on your keyboard. Keep holding it to walk.' : 'Hold W to walk toward Anna.';
    let line, cue, target = this.person;
    if (this.step === 'walk') {
      line = 'Welcome. Come over!'; cue = walking;
      if (Math.hypot(pos.x - this.person.x, pos.z - this.person.z) < 2.2) { this.player.clearKeys(); this.player.vel.set(0, 0, 0); this.setStep('greet'); }
    } else if (this.step === 'greet') {
      line = 'I’m Anna. Theodora is waiting for your bread.'; cue = 'Let me show you the way.';
      if (this.elapsed > 3) this.setStep('look');
    } else if (this.step === 'look') {
      target = this.arch; line = 'The street is through that archway.';
      cue = this.touch ? 'Drag on the right to look toward the gold marker.' : clickWalking || document.pointerLockElement === null ? 'Hold the mouse button and drag to look toward the gold marker.' : 'Move your mouse to look toward the gold marker.';
      const direction = new THREE.Vector3(); this.camera.getWorldDirection(direction);
      const dx = this.arch.x - pos.x, dz = this.arch.z - pos.z;
      if ((direction.x * dx + direction.z * dz) / Math.hypot(dx, dz) > 0.995) this.setStep('road');
    } else {
      target = this.arch; line = 'Walk through the archway. You’re on your way.';
      cue = this.touch ? 'Hold the lower left side to walk.' : clickWalking ? 'Click the ground through the archway to walk.' : 'Hold W to walk. A and D step sideways.';
      if (pos.x >= 46 && Math.abs(pos.z - this.arch.z) < 4) { this.finish(); return; }
    }
    this.line.textContent = line; this.cue.textContent = cue;
    this.marker.visible = this.step !== 'greet'; this.marker.position.set(target.x, 0, target.z);
    this.marker.userData.diamond.position.y = 2.4 + Math.sin(this.elapsed * 2) * 0.12;
  }
}
