const KEY = 'pride-humility:playtest-notes-v1';
const INPUTS = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyE', 'KeyF', 'Space', 'KeyR', 'KeyQ', 'Escape', 'Digit1', 'Digit2']);

// Optional notes stay on this device. No account, names, network endpoint or
// microphone is involved; the player chooses whether to export a report.
export class PlaytestNotes {
  constructor({ onOpen, onClose }) {
    Object.assign(this, { onOpen, onClose });
    try { this.data = JSON.parse(localStorage.getItem(KEY)); } catch {}
    if (!this.data || !Array.isArray(this.data.events)) this.data = { version: 1, events: [], feedback: null };
    this.offset = this.data.events.at(-1)?.seconds ?? 0; this.startedAt = performance.now();
    this.el = document.getElementById('playtest-feedback');
    this.note('visit-opened');
    document.getElementById('feedback-open').onclick = () => this.open();
    document.getElementById('journey-feedback').onclick = () => this.open();
    document.getElementById('feedback-close').onclick = () => this.close();
    document.getElementById('feedback-save').onclick = () => {
      this.data.feedback = { enjoyed: document.getElementById('feedback-enjoyed').value.slice(0, 1000),
        return: document.getElementById('feedback-return').value, friction: document.getElementById('feedback-friction').value.slice(0, 1000) };
      this.note('feedback-saved'); document.getElementById('feedback-status').textContent = 'Saved on this device. Thank you.';
    };
    document.getElementById('notes-export').onclick = () => this.export();
    document.getElementById('feedback-export').onclick = () => this.export();
  }
  note(type, detail = {}) {
    this.data.events.push({ seconds: Math.round((this.offset + (performance.now() - this.startedAt) / 1000) * 10) / 10, type, ...detail });
    if (this.data.events.length > 500) this.data.events.shift();
    try { localStorage.setItem(KEY, JSON.stringify(this.data)); } catch {}
  }
  input(e, state) {
    if (!e.repeat && INPUTS.has(e.code) && ['explore', 'activity', 'race', 'cart', 'sophia'].includes(state)) this.note('input', { code: e.code, state });
  }
  update(state, stage, activity, position, yaw, dt = 0) {
    const signature = `${state}|${stage ?? ''}|${activity ?? ''}`;
    if (signature !== this.signature) { this.signature = signature; this.note('progress', { state, stage: stage ?? null, activity: activity ?? null }); }
    if (!position) return;
    this.origin ??= { x: position.x, z: position.z, yaw };
    const playing = ['explore', 'activity', 'cart', 'race', 'sophia'].includes(state);
    const shifted = this.previous && (Math.hypot(position.x - this.previous.x, position.z - this.previous.z) > 0.02 || Math.abs(yaw - this.previous.yaw) > 0.002);
    const teleported = this.previous && Math.hypot(position.x - this.previous.x, position.z - this.previous.z) > 3;
    if (playing && !teleported && !this.moved && Math.hypot(position.x - this.origin.x, position.z - this.origin.z) > 0.35) { this.moved = true; this.note('first-movement'); }
    if (playing && !this.turned && Math.abs(yaw - this.origin.yaw) > 0.12) { this.turned = true; this.note('first-turn'); }
    this.idle = playing && !shifted ? (this.idle ?? 0) + dt : 0;
    if (this.idle >= 15) { this.note('hesitation', { state, stage: stage ?? null, activity: activity ?? null, secondsStill: 15 }); this.idle = 0; }
    this.previous = { x: position.x, z: position.z, yaw };
  }
  open() {
    this.previousFocus = document.activeElement; this.onOpen(); this.el.hidden = false;
    const feedback = this.data.feedback;
    document.getElementById('feedback-enjoyed').value = feedback?.enjoyed ?? '';
    document.getElementById('feedback-return').value = feedback?.return ?? 'unsure';
    document.getElementById('feedback-friction').value = feedback?.friction ?? '';
    document.getElementById('feedback-enjoyed').focus();
  }
  close() { this.el.hidden = true; this.onClose(); this.previousFocus?.focus(); }
  key(e) {
    if (e.code === 'Escape' && !e.repeat) { e.preventDefault(); this.close(); return; }
    if (e.code !== 'Tab') return;
    const controls = [...this.el.querySelectorAll('textarea, select, button')], first = controls[0], last = controls.at(-1);
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
  export() {
    const blob = new Blob([JSON.stringify(this.data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob), link = document.createElement('a');
    link.href = url; link.download = 'pride-humility-playtest.json'; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
