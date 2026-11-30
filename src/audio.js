// Tiny WebAudio synthesizer: all SFX generated procedurally, no audio files.
export class AudioFX {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.ambientOn = false;
    this._ambientNodes = [];
    this._ambientTimers = [];
    this._harbourOn = false;
    this._harbourWant = false;
    this._harbourGain = null;
    this._harbourNodes = [];
    this._harbourTimers = [];
    this._gullsScheduled = false;
  }

  ensure() {
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
  }

  resume() { this.ensure(); if (this.ctx?.state === 'suspended') this.ctx.resume(); }

  /** Silence everything, ambient loops included, until resume(). */
  suspend() { if (this.ctx?.state === 'running') this.ctx.suspend(); }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  }

  /** One quiet, reusable water loop at the gate; it fades with distance. */
  fountain(distance) {
    if (!this.ctx) return;
    const volume = Math.max(0, 1 - distance / 22) * 0.045;
    if (!this._fountain && volume > 0) {
      const buffer = this.ctx.createBuffer(1, this.ctx.sampleRate * 2, this.ctx.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
      const source = this.ctx.createBufferSource(); source.buffer = buffer; source.loop = true;
      const filter = this.ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 850;
      const gain = this.ctx.createGain(); gain.gain.value = 0;
      source.connect(filter).connect(gain).connect(this.master); source.start(); this._fountain = { source, gain };
    }
    this._fountain?.gain.gain.setTargetAtTime(volume, this.ctx.currentTime, 0.3);
  }

  /** A quiet, wordless rehearsal, fading toward the church doorway. */
  doorwayChant(distance, side=0) {
    if(!this.ctx)return;
    const volume=Math.max(0,1-distance/18)*0.035;
    if(!this._doorwayChoir&&volume>0){
      const gain=this.ctx.createGain();gain.gain.value=0;
      const pan=this.ctx.createStereoPanner();gain.connect(pan).connect(this.master);
      const voices=[];
      for(const [frequency,detune] of [[146.83,-3],[220,3],[293.66,0]]){
        const oscillator=this.ctx.createOscillator();oscillator.type='triangle';oscillator.frequency.value=frequency;oscillator.detune.value=detune;
        const filter=this.ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=750;oscillator.connect(filter).connect(gain);oscillator.start();voices.push(oscillator);
      }
      this._doorwayChoir={gain,pan,voices};
    }
    const choir=this._doorwayChoir;if(!choir)return;
    const now=this.ctx.currentTime;
    const phrase=[293.66,329.63,349.23,329.63,293.66,261.63,293.66,293.66],beat=Math.floor(now/1.2)%phrase.length;
    choir.voices[1].frequency.setTargetAtTime(phrase[beat],now,0.08);
    choir.voices[2].frequency.setTargetAtTime(phrase[beat]*(1+Math.sin(now*5)*0.0015),now,0.08);
    const breath=beat===7?0.15:1;
    choir.gain.gain.setTargetAtTime(volume*breath*(0.8+Math.sin(now*0.8)*0.2),now,0.35);
    choir.pan.pan.setTargetAtTime(Math.max(-0.7,Math.min(0.7,-side/12)),now,0.2);
  }

  _t(freq, dur, type = 'square', vol = 0.2, when = 0, slide = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq + slide), t0 + dur);
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(this.master);
    o.start(t0);
    o.stop(t0 + dur + 0.02);
  }

  _noise(dur, vol = 0.2, freq = 800, when = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = freq;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter).connect(g).connect(this.master);
    src.start(t0);
  }

  cast() { this._t(620, 0.12, 'triangle', 0.22, 0, 260); this._t(1240, 0.08, 'sine', 0.12, 0.02); }
  blast() { this._t(180, 0.35, 'sawtooth', 0.3, 0, -100); this._noise(0.3, 0.25, 500); }
  hit() { this._noise(0.12, 0.3, 1400); this._t(300, 0.1, 'square', 0.12, 0, -120); }
  explode() { this._noise(0.5, 0.4, 400); this._t(90, 0.5, 'sine', 0.3, 0, -40); }
  hurt() { this._t(220, 0.2, 'sawtooth', 0.25, 0, -90); }
  pickup() { this._t(660, 0.09, 'triangle', 0.18); this._t(880, 0.09, 'triangle', 0.18, 0.07); this._t(1320, 0.14, 'triangle', 0.18, 0.14); }
  gem() { this._t(880, 0.08, 'sine', 0.2); this._t(1174, 0.08, 'sine', 0.2, 0.06); this._t(1568, 0.16, 'sine', 0.2, 0.12); }
  portal() { this._t(440, 0.3, 'sine', 0.2, 0, 220); this._t(660, 0.4, 'sine', 0.15, 0.15, 330); }
  enemyDie() { this._t(400, 0.3, 'sawtooth', 0.2, 0, -320); this._noise(0.25, 0.2, 900); }
  win() {
    for (const [f, t] of [[523, 0], [659, 0.15], [784, 0.3], [1046, 0.5]]) this._t(f, 0.35, 'triangle', 0.2, t);
  }
  lose() { for (const [f, t] of [[392, 0], [330, 0.25], [262, 0.5], [196, 0.8]]) this._t(f, 0.4, 'sawtooth', 0.18, t); }

  // ---- Pride & Humility additions -----------------------------------------
  /** Quiet Jesus-Prayer chime — used when the pilgrim prays. */
  pray() {
    this._t(784, 0.3, 'sine', 0.12, 0, 40);
    this._t(1174, 0.45, 'sine', 0.08, 0.12);
    this._noise(0.5, 0.03, 2400, 0.05);
  }

  /** Warm mercy chime on a successful spare. */
  mercy() {
    for (const [f, t] of [[587, 0], [880, 0.12], [1174, 0.24]]) this._t(f, 0.4, 'triangle', 0.16, t);
    this._t(1568, 0.7, 'sine', 0.1, 0.36);
  }

  /** Dark sting when the pilgrim falls. */
  fallSting() {
    for (const [f, t] of [[311, 0], [233, 0.3], [155, 0.6]]) this._t(f, 0.7, 'sawtooth', 0.14, t, -30);
    this._noise(1.2, 0.1, 300, 0.1);
  }

  /** Looped white-noise buffer (for sustained layers). */
  _noiseBuffer(seconds) {
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * seconds));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }

  /** A distant voice: a short bandpass noise burst with a pitch swell — reads
   * as a merchant's call or crowd shout across the market square. */
  _voice(dur, vol, freq) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const p = i / len;
      const env = Math.sin(Math.PI * p) * (0.7 + 0.3 * Math.sin(Math.PI * 3 * p));
      d[i] = (Math.random() * 2 - 1) * env;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(freq * 0.65, t0);
    bp.frequency.exponentialRampToValueAtTime(freq * 1.4, t0 + dur);
    bp.Q.value = 1.7;
    const g = this.ctx.createGain();
    g.gain.value = vol;
    src.connect(bp).connect(g).connect(this.master);
    src.start(t0);
  }

  /** A soft, distant church bell — the city's heart keeps time. */
  _bell() {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    for (const [f, v] of [[220, 0.055], [277, 0.03], [330, 0.022], [440, 0.016]]) {
      const o = this.ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = f;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(v, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 4.2);
      o.connect(g).connect(this.master);
      o.start(t0);
      o.stop(t0 + 4.4);
    }
  }

  // ---- the chariot race (the Hippodrome) -----------------------------------
  /** The crowd's roar: a loop that swells with the race (see setRaceMix). */
  raceStart() {
    this.raceStop();
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime;
    const roar = this.ctx.createBufferSource();
    roar.buffer = this._noiseBuffer(4);
    roar.loop = true;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 540;
    bp.Q.value = 0.45;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(0.09, t0 + 1.5);
    roar.connect(bp).connect(g).connect(this.master);
    roar.start(t0);
    this._race = { roar, bp, g };
  }

  /** speed and excitement, 0..1: the roar rises and brightens with both. */
  setRaceMix(speed, excitement) {
    if (!this._race || !this.ctx) return;
    const t = this.ctx.currentTime;
    this._race.g.gain.setTargetAtTime(0.06 + excitement * 0.16, t, 0.4);
    this._race.bp.frequency.setTargetAtTime(480 + excitement * 420 + speed * 120, t, 0.5);
  }

  raceStop() {
    if (!this._race) return;
    const { roar, g } = this._race;
    if (this.ctx) {
      const t = this.ctx.currentTime;
      g.gain.cancelScheduledValues(t);
      g.gain.setValueAtTime(g.gain.value, t);
      g.gain.linearRampToValueAtTime(0.0001, t + 1.2);
      try { roar.stop(t + 1.3); } catch { /* */ }
    }
    this._race = null;
  }

  hoof(vol = 1) {
    this._noise(0.05, 0.14 * vol, 260);
    this._t(70, 0.07, 'sine', 0.16 * vol, 0, -20);
  }
  lash() { this._noise(0.04, 0.32, 5200); this._t(1900, 0.05, 'square', 0.08, 0.01, -1300); }
  thud() { this._noise(0.16, 0.3, 380); this._t(95, 0.18, 'sine', 0.2, 0, -40); }
  skid() { this._noise(0.25, 0.08, 1800); }
  trumpet(f = 392) {
    this._t(f, 0.42, 'sawtooth', 0.09);
    this._t(f * 2, 0.42, 'square', 0.035);
  }
  fanfare() {
    for (const [f, t] of [[392, 0], [523, 0.14], [659, 0.28], [784, 0.42]]) {
      this._t(f, 0.5, 'sawtooth', 0.08, t);
      this._t(f * 2, 0.5, 'square', 0.03, t);
    }
    this.cheer();
  }
  cheer() {
    for (let i = 0; i < 5; i++) this._voice(0.5 + Math.random() * 0.7, 0.07, 520 + Math.random() * 780);
  }
  crash() {
    this._noise(0.7, 0.45, 900);
    this._noise(0.12, 0.3, 3200, 0.05);
    this._noise(0.1, 0.25, 2600, 0.22);
    this._t(120, 0.45, 'sawtooth', 0.2, 0, -70);
    for (let i = 0; i < 4; i++) this._voice(0.9 + Math.random() * 0.5, 0.08, 300 + Math.random() * 300);
  }

  // ---- harbour layer (the Port of Theodosius) ------------------------------
  /** Lazy-built surf bed + occasional gull, gated by one harbour gain so the
   * sea fades in over the street ambience without touching the other nodes. */
  _ensureHarbour() {
    if (this._harbourGain || !this.ctx) return;
    const t0 = this.ctx.currentTime;
    const g = this.ctx.createGain();
    g.gain.value = 0.0001;
    g.connect(this.master);
    this._harbourGain = g;

    const surf = this.ctx.createBufferSource();
    surf.buffer = this._noiseBuffer(4);
    surf.loop = true;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 260;
    lp.Q.value = 0.7;
    surf.connect(lp).connect(g);
    surf.start(t0);

    // slow swell: the surf breathes instead of hissing steadily
    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 90;
    lfo.connect(lfoGain).connect(lp.frequency);
    lfo.start(t0);

    this._harbourNodes.push(surf, lp, g, lfo, lfoGain);
  }

  /** A gull's two-note mew, falling twice. Routed through the harbour gain. */
  _gull() {
    if (!this.ctx || this.muted || !this._harbourGain) return;
    const t0 = this.ctx.currentTime;
    const mew = (f0, f1, dur, vol, when) => {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(f0, t0 + when);
      o.frequency.exponentialRampToValueAtTime(f1, t0 + when + dur);
      g.gain.setValueAtTime(0.0001, t0 + when);
      g.gain.exponentialRampToValueAtTime(vol, t0 + when + dur * 0.3);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + when + dur);
      o.connect(g).connect(this._harbourGain);
      o.start(t0 + when);
      o.stop(t0 + when + dur + 0.02);
    };
    mew(1500, 950, 0.22, 0.5, 0);
    mew(1250, 800, 0.26, 0.4, 0.22);
  }

  _scheduleGulls() {
    if (this._gullsScheduled) return;   // one live chain per visit
    this._gullsScheduled = true;
    const tick = () => {
      if (!this._harbourOn || !this.ambientOn) { this._gullsScheduled = false; return; }
      this._gull();
      this._harbourTimers.push(setTimeout(tick, 9000 + Math.random() * 16000));
    };
    this._harbourTimers.push(setTimeout(tick, 3000 + Math.random() * 6000));
  }

  /** Crossfade the sea over the street as the pilgrim enters/leaves the port.
   * Safe to call every frame: it remembers the wanted state and applies it as
   * soon as the ambient bed exists. */
  setHarbour(on) {
    this._harbourWant = !!on;
    if (!this.ctx || !this.ambientOn) return;
    this._ensureHarbour();
    if (this._harbourWant === this._harbourOn) return;
    this._harbourOn = this._harbourWant;
    const t = this.ctx.currentTime;
    const gain = this._harbourGain.gain;
    gain.cancelScheduledValues(t);
    gain.setValueAtTime(gain.value, t);
    // Keep surf and gulls behind the street voices and gameplay cues.
    gain.linearRampToValueAtTime(this._harbourOn ? 0.012 : 0.0001, t + 2.2);
    if (this._harbourOn) this._scheduleGulls();
  }

  /** Busy Byzantine street: crowd murmur + distant calls and a far bell.
   * Call once, loops forever. */
  startAmbient() {
    if (!this.ctx || this.ambientOn) return;
    this.ambientOn = true;
    this._ambientNodes = [];
    this._ambientTimers = [];
    const push = (n) => this._ambientNodes.push(n);
    const every = (fn, first, min, max) => {
      const tick = () => {
        if (!this.ambientOn) return;
        fn();
        this._ambientTimers.push(setTimeout(tick, min + Math.random() * (max - min)));
      };
      this._ambientTimers.push(setTimeout(tick, first));
    };
    const t0 = this.ctx.currentTime;

    // crowd murmur: bandpass noise breathing like a busy market square
    const crowd = this.ctx.createBufferSource();
    crowd.buffer = this._noiseBuffer(4);
    crowd.loop = true;
    const crowdBP = this.ctx.createBiquadFilter();
    crowdBP.type = 'bandpass';
    crowdBP.frequency.value = 620;
    crowdBP.Q.value = 0.5;
    const crowdG = this.ctx.createGain();
    crowdG.gain.setValueAtTime(0.0001, t0);
    crowdG.gain.linearRampToValueAtTime(0.004, t0 + 4);
    crowd.connect(crowdBP).connect(crowdG).connect(this.master);
    crowd.start(t0);
    push(crowd, crowdBP, crowdG);
    every(() => {
      const now = this.ctx.currentTime;
      crowdG.gain.cancelScheduledValues(now);
      crowdG.gain.linearRampToValueAtTime(0.002 + Math.random() * 0.003, now + 2.2 + Math.random() * 2.8);
    }, 3500, 4000, 8000);

    // Keep the street bed steady: synthetic merchant calls sounded like
    // unrelated swipes rather than voices.

    // a far bell marks the hours
    every(() => this._bell(), 14000, 22000, 34000);
  }

  stopAmbient() {
    this.ambientOn = false;
    if (this._ambientNodes) {
      for (const n of this._ambientNodes) { try { n.stop(); } catch { /* */ } }
      this._ambientNodes = [];
    }
    if (this._ambientTimers) {
      for (const t of this._ambientTimers) clearTimeout(t);
      this._ambientTimers = [];
    }
    this._harbourOn = false;
    this._harbourWant = false;
    this._gullsScheduled = false;
    if (this._harbourTimers) {
      for (const t of this._harbourTimers) clearTimeout(t);
      this._harbourTimers = [];
    }
    if (this._harbourNodes) {
      for (const n of this._harbourNodes) { try { n.stop(); } catch { /* */ } }
      this._harbourNodes = [];
    }
    this._harbourGain = null;
  }
}
