// DOM HUD for explore + battle screens (byzantine gold-on-dark).
import { PRIDE_MAX, GRACE_MAX } from './config.js';

/** Escape text for safe HTML interpolation (defense-in-depth; all game
 *  content is author-controlled, but keep user-visible strings clean). */
export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[ch]));
}

export class Hud {
  constructor() {
    const $ = (id) => document.getElementById(id);
    this.el = {
      prideFill: $('pride-fill'),
      graceFill: $('grace-fill'),
      meters: $('meters'),
      room: $('room-label'),
      msg: $('msg'),
      title: $('title-screen'),
      pause: $('pause-screen'),
      fall: $('fall-screen'),
      fallText: $('fall-text'),
      confess: $('confess-screen'),
      confessText: $('confess-text'),
      ending: $('ending-screen'),
      endingTitle: $('ending-title'),
      endingText: $('ending-text'),
      endingVerse: $('ending-verse'),
      battle: $('battle-ui'),
      battleDialog: $('battle-dialog'),
      battleEnemy: $('battle-enemy'),
      battleHp: $('battle-hp-num'),
      battleHpBox: $('battle-hp'),
      prayerFill: $('prayer-fill'),
      fightBar: $('fight-bar'),
      fightZone: $('fight-zone'),
      fightMarker: $('fight-marker'),
      battleMenu: $('battle-main'),
      battleCondition: $('battle-condition'),
      battleHints: $('battle-hints'),
      prompt: $('engage-prompt'),
      mute: $('mute-btn'),
      minimap: $('minimap'),
      siteCard: $('site-card'),
      siteCardName: $('site-card-name'),
      siteCardNote: $('site-card-note'),
      fps: $('fps'),
      race: $('race-hud'),
      raceLap: $('race-lap'),
      racePlace: $('race-place'),
      raceOrder: $('race-order'),
      raceLash: $('race-lash'),
      raceCall: $('race-call'),
      raceScreen: $('race-screen'),
      raceTitle: $('race-title'),
      raceText: $('race-text'),
      raceVerse: $('race-verse'),
    };
    this.msgTimer = null;
    this.onStart = null;
    this.onResume = null;
    this.onRestart = null;
    this.onReturnCity = null;
    this.onMute = null;
    this.onFallContinue = null;
    this.onConfess = null;
    this.onRaceContinue = null;

    $('start-btn')?.addEventListener('click', () => this.onStart?.());
    $('resume-btn')?.addEventListener('click', () => this.onResume?.());
    $('restart-btn')?.addEventListener('click', () => this.onRestart?.());
    $('new-morning-btn')?.addEventListener('click', () => this.onRestart?.());
    $('return-city-btn')?.addEventListener('click', () => this.onReturnCity?.());
    $('fall-btn')?.addEventListener('click', () => this.onFallContinue?.());
    $('confess-btn')?.addEventListener('click', () => this.onConfess?.());
    $('race-btn')?.addEventListener('click', () => this.onRaceContinue?.());
    this.el.mute?.addEventListener('click', () => this.onMute?.());
  }

  setMeters(pride, grace) {
    this.el.prideFill.style.width = `${Math.max(0, Math.min(100, (pride / PRIDE_MAX) * 100))}%`;
    this.el.graceFill.style.width = `${Math.max(0, Math.min(100, (grace / GRACE_MAX) * 100))}%`;
  }
  revealMeters() { this.el.meters?.classList.add('revealed'); }

  setRoom(text) { this.el.room.textContent = text; }

  pinResult(text) {
    let result = document.getElementById('activity-result');
    if (!result) {
      result = document.createElement('div');
      result.id = 'activity-result'; result.className = 'panel';
      result.setAttribute('role', 'status');
      document.getElementById('world-play-dock').appendChild(result);
    }
    result.textContent = text; result.style.display = 'block';
    // The pinned consequence replaces its transient copy, while unrelated
    // notices can still appear above it.
    if (this.el.msg.textContent === text) {
      clearTimeout(this.msgTimer); this.el.msg.classList.remove('show');
    }
  }
  clearResult() {
    const result = document.getElementById('activity-result');
    if (result) result.style.display = 'none';
  }

  message(text, dur = 2400, visual = null) {
    this.el.msg.textContent = text;
    this.el.msg.classList.toggle('illustrated-message', !!visual);
    if (visual) this.el.msg.prepend(visual);
    this.el.msg.classList.add('show');
    clearTimeout(this.msgTimer);
    this.msgTimer = setTimeout(() => { this.el.msg.classList.remove('show'); this._nextMessage(); }, dur);
  }

  /** A message that waits its turn: shown once whatever is on screen (or is
   *  about to be put there by the same event) has had its time. For news that
   *  arrives beside a result, such as gold earned, so neither hides the other. */
  later(text, dur = 2400) {
    (this.msgQueue ??= []).push([text, dur]);
    setTimeout(() => { if (!this.el.msg.classList.contains('show')) this._nextMessage(); }, 60);
  }
  _nextMessage() {
    const next = this.msgQueue?.shift();
    if (next) this.message(...next);
  }

  /** The line of what E does here. A landmark writes its choices into it as
   *  "[1] label" and "[2] label"; those leave the line for the choice card. */
  showPrompt(text) {
    if (!this.el.prompt) return;
    const choices = [], rest = [];
    for (const part of String(text).split(' · ')) {
      const m = /^\[([12])\] (.+)$/.exec(part.trim());
      if (m) choices.push({ n: Number(m[1]), label: m[2] }); else rest.push(part);
    }
    this.el.prompt.textContent = rest.join(' · ') || 'Choose · 1 or 2';
    this.el.prompt.style.display = 'block';
    this.showChoices(choices);
  }

  hidePrompt() {
    if (this.el.prompt) this.el.prompt.style.display = 'none';
    this.showChoices([]);
  }

  /** One button per choice, numbered as the key that makes it. A press speaks
   *  to the game as the number key would, so every state handles it alike. */
  showChoices(list) {
    const card = document.getElementById('choice-card');
    if (!card) return;
    const sorted = [...list].sort((a, b) => a.n - b.n);
    const signature = sorted.map((c) => `${c.n}${c.label}`).join('|');
    if (card.dataset.signature !== signature) {
      card.dataset.signature = signature;
      card.replaceChildren(...sorted.map(({ n, label }) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'choice'; b.tabIndex = -1; b.dataset.key = String(n);
        const key = document.createElement('b'); key.textContent = String(n);
        b.append(key, label);
        const press = (e) => {
          e.preventDefault();
          window.dispatchEvent(new KeyboardEvent('keydown', { code: `Digit${n}` }));
          window.dispatchEvent(new KeyboardEvent('keyup', { code: `Digit${n}` }));
        };
        // never take focus, or a later Space would press the button again
        b.addEventListener('mousedown', (e) => e.preventDefault());
        b.addEventListener('click', press);
        b.addEventListener('touchstart', press, { passive: false });
        return b;
      }));
    }
    card.style.display = sorted.length ? 'flex' : 'none';
  }

  setFps(v) { this.el.fps.textContent = v.toFixed(0); }

  /** The mini-map is a panel like any other: shown only while exploring. */
  setMinimap(on) {
    if (!this.el.minimap || this._minimapOn === on) return;
    this._minimapOn = on;
    this.el.minimap.style.display = on ? 'block' : 'none';
  }

  /** The card for whatever the pilgrim has walked up to: its name, what it
   *  was, and the line that says how a dev switches it on and off. */
  setSiteCard({ label, note }) {
    if (!this.el.siteCard || this._cardLabel === label) return;
    this.el.siteCardName.textContent = label;
    this.el.siteCardNote.textContent = note;
    this._cardLabel = label;
  }

  showSiteCard(on) {
    if (!this.el.siteCard || this._cardOn === on) return;
    this._cardOn = on;
    this.el.siteCard.style.display = on ? 'block' : 'none';
    if (!on) this._cardLabel = null;
  }

  showTitle() {
    this._hideScreens();
    this.el.title.style.display = 'flex';
    document.body.classList.add('on-title');
    this.battleOff();
  }

  showPause() {
    this.el.pause.style.display = 'flex';
  }

  hidePause() { this.el.pause.style.display = 'none'; }

  showExplore() {
    this._hideScreens();
    this.battleOff();
  }

  showFall(text) {
    this._hideScreens();
    this.el.fall.style.display = 'flex';
    this.el.fallText.textContent = text || '';
  }

  showConfess(text) {
    this._hideScreens();
    this.el.confess.style.display = 'flex';
    this.el.confessText.textContent = text || '';
  }

  showEnding(title, text, verse, canReturn = false) {
    this._hideScreens();
    this.el.ending.style.display = 'flex';
    const back = document.getElementById('return-city-btn');
    if (back) back.style.display = canReturn ? '' : 'none';
    this.el.endingTitle.textContent = title;
    this.el.endingText.textContent = text;
    this.el.endingVerse.textContent = verse;
  }

  _hideScreens() {
    document.body.classList.remove('on-title');
    for (const id of ['title-screen', 'pause-screen', 'fall-screen', 'confess-screen', 'ending-screen', 'race-screen']) {
      document.getElementById(id).style.display = 'none';
    }
  }

  // ---------------- the chariot race ----------------
  showRace(on) {
    if (!this.el.race || this._raceOn === on) return;
    this._raceOn = on;
    this.el.race.style.display = on ? 'block' : 'none';
    this.el.raceCall.style.display = on ? 'block' : 'none';
    if (!on) this._raceKey = null;
  }

  /** Lap, place, the running order as faction colors, and the lash. */
  setRace({ lap, laps, place, order, lash, help, countdown }) {
    if (!this.el.race) return;
    const key = `${lap}|${place}|${order.map((o) => o.name + o.out).join()}|${help}|${countdown}`;
    if (key !== this._raceKey) {
      this._raceKey = key;
      this.el.raceLap.textContent = countdown ? `THE MAPPA FALLS IN ${countdown}` : `LAP ${lap} / ${laps}`;
      this.el.racePlace.textContent = ['1ST', '2ND', '3RD', '4TH'][place - 1];
      this.el.raceOrder.innerHTML = order.map((o) => {
        const hex = `#${o.color.toString(16).padStart(6, '0')}`;
        const cls = ['race-chip', o.me ? 'me' : '', o.out ? 'out' : ''].join(' ');
        return `<span class="${cls}" style="border-color:${hex}">${esc(o.name)}</span>`;
      }).join('');
      this.el.raceCall.textContent = help
        ? 'A Blue driver lies in the sand. S to rein in, then E to help him.'
        : 'W · drive on   S · rein in   A / D · steer   SHIFT · lash   Q Q · step down';
      this.el.raceCall.classList.toggle('urgent', !!help);
    }
    this.el.raceLash.style.width = `${Math.round(lash * 100)}%`;
  }

  showRaceResult(title, text, verse) {
    this._hideScreens();
    this.el.raceScreen.style.display = 'flex';
    this.el.raceTitle.textContent = title;
    this.el.raceText.textContent = text;
    this.el.raceVerse.textContent = verse;
  }

  // ---------------- battle ----------------
  battleOn() {
    this.el.battle.classList.add('show');
  }

  battleOff() {
    this.el.battle.classList.remove('show');
    this.showFightBar(false);
    this.setBattleCondition('');
    this.setBattleHints('');
  }

  battleDialog(html) { this.el.battleDialog.innerHTML = html; }
  battleEnemy(name) { this.el.battleEnemy.textContent = name; }
  battleSetHp(v, max) { this.el.battleHp.textContent = `${Math.max(0, v)} / ${max}`; }
  battleHpFlash() {
    this.el.battleHpBox.classList.remove('flash');
    void this.el.battleHpBox.offsetWidth;
    this.el.battleHpBox.classList.add('flash');
  }
  setPrayer(v) {
    this.el.prayerFill.style.width = `${Math.max(0, Math.min(100, v))}%`;
  }
  setBattleCondition(text, ready = false) {
    if (!this.el.battleCondition) return;
    this.el.battleCondition.textContent = text;
    this.el.battleCondition.classList.toggle('ready', ready);
  }
  setBattleHints(text) {
    if (this.el.battleHints) this.el.battleHints.textContent = text;
  }
  showFightBar(show) {
    if (this.el.fightBar) this.el.fightBar.style.display = show ? 'block' : 'none';
  }
  setFightMarker(p) {
    // p in [0,1]; marker sweeps the bar, zone sits around 0.35
    if (!this.el.fightMarker) return;
    const zone = 0.35;
    const zoneHalf = 0.09;
    this.el.fightZone.style.left = `${(zone - zoneHalf) * 100}%`;
    this.el.fightZone.style.width = `${zoneHalf * 2 * 100}%`;
    this.el.fightMarker.style.left = `${p * 100}%`;
  }

  /** Render the direct FIGHT / ALMS / WAIT-or-MERCY menu. */
  renderMenu(items, selected) {
    const cols = [];
    for (const it of items) {
      const cls = ['menu-item'];
      if (it.id === selected) cls.push('selected');
      if (it.enabled === false) cls.push('dim');
      cols.push(`<div class="${cls.join(' ')}" data-id="${it.id}">${it.label}</div>`);
    }
    this.el.battleMenu.innerHTML = cols.join('');
  }
}
