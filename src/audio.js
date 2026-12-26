// Butun sesler burada uretilir; ses dosyasi yok. Telli calgi (Karplus-Strong), def, zil, mirilti.
const { random, sin, pow, PI, max, min, exp, floor } = Math;
const hz = m => 440 * pow(2, (m - 69) / 12);

// Makamsal diziler (yari ton), ezgiler (dizi derecesi, null: es) ve kivam. 16 onaltilik = 1 olcu
const N = null;
const TUNES = {
  ev:      { bpm: 84, root: 55, scale: [0, 2, 3, 6, 7, 9, 10], mel: [[4, N, N, 3, 2, N, 3, N, 4, N, N, N, 6, N, 4, N], [3, N, N, 2, 1, N, 2, N, 3, N, N, N, N, N, N, N], [4, N, N, 5, 6, N, 7, N, 6, N, 5, N, 4, N, 3, N], [2, N, 3, N, 1, N, N, N, 0, N, N, N, N, N, N, N]], bass: [0, 0, 3, 0] },
  mahalle: { bpm: 108, root: 57, scale: [0, 2, 3, 6, 7, 9, 10], mel: [[4, N, 4, 5, 4, N, 3, N, 2, N, 3, N, 4, N, N, N], [4, N, 4, 5, 6, N, 5, N, 4, N, 3, N, 2, N, N, N], [2, N, 3, 2, 1, N, 2, N, 3, N, 2, 1, 0, N, N, N], [7, N, 6, 5, 4, N, 3, N, 2, 3, 2, 1, 0, N, N, N]], bass: [0, 0, 3, 0] },
  emekli:  { bpm: 92, root: 53, scale: [0, 2, 3, 5, 7, 8, 11], mel: [[7, N, N, 6, 7, N, 8, N, 7, N, N, N, 4, N, N, N], [5, N, N, 4, 5, N, 6, N, 4, N, N, N, 2, N, N, N], [3, N, N, 2, 3, N, 4, N, 5, N, 4, N, 3, N, 2, N], [1, N, 2, N, 6, N, 1, N, 0, N, N, N, N, N, N, N]], bass: [0, 3, 3, 4] },
  uykusuz: { bpm: 96, root: 50, scale: [0, 1, 4, 5, 7, 8, 10], mel: [[4, N, 3, N, 2, N, 1, 2, 3, N, N, N, N, N, 2, N], [2, N, 1, N, 0, N, 1, 0, 1, N, N, N, N, N, N, N], [4, N, 5, N, 6, N, 7, 6, 5, N, 4, N, 3, N, N, N], [3, 4, 3, 2, 1, N, 2, 1, 0, N, N, N, N, N, N, N]], bass: [0, 0, 3, 0] },
  hayalet: { bpm: 88, root: 52, scale: [0, 1, 3, 5, 7, 8, 10], mel: [[7, N, N, N, 4, N, N, N, 5, N, 4, N, 3, N, N, N], [6, N, N, N, 3, N, N, N, 4, N, 3, N, 1, N, N, N], [4, N, N, 5, 4, N, 3, N, 1, N, N, 3, 1, N, 0, N], [1, N, N, N, N, N, 0, N, N, N, N, N, N, N, N, N]], bass: [0, 1, 0, 0] },
  hava:    { bpm: 116, root: 60, scale: [0, 2, 4, 5, 7, 9, 11], mel: [[4, N, 2, 4, 7, N, 6, N, 5, N, 4, N, 2, N, N, N], [3, N, 1, 3, 5, N, 4, N, 2, N, N, N, 4, N, N, N], [4, N, 2, 4, 7, N, 8, N, 9, N, 8, 7, 5, N, N, N], [3, N, 4, 3, 1, N, 6, N, 0, N, N, N, N, N, N, N]], bass: [0, 3, 0, 4] },
  sir:     { bpm: 112, root: 50, scale: [0, 1, 4, 5, 7, 8, 11], mel: [[0, N, 1, 2, 3, N, 4, N, 5, N, 4, 3, 4, N, N, N], [7, N, 6, 5, 4, N, 5, 4, 3, N, 2, N, 3, N, N, N], [4, 5, 4, 3, 2, N, 3, 2, 1, N, 2, 1, 0, N, 1, N], [2, N, 3, 2, 1, N, 6, N, 0, N, N, N, N, N, N, N]], bass: [0, 3, 1, 0] },
};
const VOICE = { // temel perde, bicim sesleri, hiz, dalga
  teyze: [300, 820, 1500, .085, 'sawtooth'], bey: [140, 520, 1150, .1, 'sawtooth'], genc: [230, 700, 1800, .055, 'square'], kont: [92, 420, 900, .16, 'sawtooth'],
  diva: [420, 900, 1700, .14, 'sawtooth'], dede: [118, 600, 1000, .13, 'sawtooth'], nine: [340, 700, 1400, .12, 'triangle'], tuba: [58, 260, 520, .2, 'sawtooth'],
  uyku: [210, 380, 800, .28, 'triangle'], dev: [76, 460, 820, .12, 'square'], hayalet: [380, 560, 980, .3, 'sine'], cocuk: [470, 1000, 2300, .06, 'square'], genckiz: [320, 860, 2000, .075, 'sawtooth'], bey2: [160, 480, 950, .16, 'triangle'],
};

const MUZIK = .33; // muzik, miriltilarin ve efektlerin altinda kalir
// Olculen gurluge gore denge: her sakin muzigin uzerinden duyulsun
const SES_K = { teyze: 2, bey: 2.6, genc: 2.1, kont: 2.5, diva: 1.2, dede: 2.4, nine: 3.6, tuba: 3, uyku: 3.8, dev: 2, hayalet: .85, cocuk: 2.4, genckiz: 2.1, bey2: 4.6 };
const FX_K = { slot: 2.4, drop: 1.25, nope: 1.9, over: 1.5, press: 1.7, doorclose: 1.8, dooropen: 2.4, ding: .8, tick: 3, balik: 1.5, warn: 2, clock: 1.4, page: 2.4, curtain: 2.6, puff: 2, end: .85, star: .85, love: 1.3, coin: 1.2 };

class Audio {
  constructor() { this.ctx = null; this.sfxOn = true; this.musOn = true; this.tune = null; this.heat = 0; this.rush = 1; }
  unlock() {
    if (this.ctx) { if (this.ctx.state !== 'running') this.ctx.resume(); return; }
    const A = globalThis.AudioContext || globalThis.webkitAudioContext; if (!A) return;
    const x = this.ctx = new A({ latencyHint: 'interactive' });
    const comp = x.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; comp.release.value = .18; comp.connect(x.destination);
    this.sfx = x.createGain(); this.sfx.gain.value = this.sfxOn ? .9 : 0; this.sfx.connect(comp);
    this.mus = x.createGain(); this.mus.gain.value = this.musOn ? MUZIK : 0;
    this.lp = x.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 9000; this.mus.connect(this.lp); this.lp.connect(comp);
    // apartman boslugu: kisa yanki
    const ir = x.createBuffer(2, x.sampleRate * 1.3, x.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < d.length; i++) d[i] = (random() * 2 - 1) * pow(1 - i / d.length, 3.4); }
    this.rev = x.createConvolver(); this.rev.buffer = ir; const rg = x.createGain(); rg.gain.value = .22; this.rev.connect(rg); rg.connect(comp);
    this.noise = x.createBuffer(1, x.sampleRate, x.sampleRate); const nd = this.noise.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = random() * 2 - 1;
    this.tel = this.string(48, 1.7, .996, .5); this.telHi = this.string(72, 1.1, .994, .7); this.bas = this.string(36, 1.6, .9965, .25);
    // kabin motoru
    const o = x.createOscillator(), o2 = x.createOscillator(), f = x.createBiquadFilter(), g = x.createGain(); o.type = 'sawtooth'; o2.type = 'triangle'; o.frequency.value = 46; o2.frequency.value = 69; f.type = 'lowpass'; f.frequency.value = 210; g.gain.value = 0;
    o.connect(f); o2.connect(f); f.connect(g); g.connect(this.sfx); o.start(); o2.start(); this.motor = { o, o2, g, f };
    if (this.want) { const w = this.want; this.want = null; this.play(w); }
    clearInterval(this.iv); this.iv = setInterval(() => this.sched(), 60);
  }
  string(midi, dur, damp, bright) { // Karplus-Strong
    const sr = this.ctx.sampleRate, L = floor(sr * dur), b = this.ctx.createBuffer(1, L, sr), d = b.getChannelData(0), n = Math.round(sr / hz(midi)), ring = new Float32Array(n);
    let lp = 0; for (let i = 0; i < n; i++) { lp += (random() * 2 - 1 - lp) * (.25 + bright * .75); ring[i] = lp; }
    for (let i = 0, p = 0; i < L; i++) { const q = (p + 1) % n; d[i] = ring[p] * min(1, (L - i) / (sr * .08)); ring[p] = damp * (.5 * ring[p] + .5 * ring[q]); p = q; }
    b.midi = midi + 12 * Math.log2(sr / (n - .5) / hz(midi)); return b;
  }
  set(ses, muz) { this.sfxOn = !!ses; this.musOn = !!muz; if (this.ctx) { this.sfx.gain.setTargetAtTime(ses ? .9 : 0, this.ctx.currentTime, .05); this.mus.gain.setTargetAtTime(muz ? MUZIK : 0, this.ctx.currentTime, .1); } }
  sleep(v) { if (this.ctx) v ? this.ctx.suspend() : this.ctx.resume(); }
  // ---- yapi taslari ----
  pluck(buf, m, t, v, out, pan = 0, wet = .5) {
    const x = this.ctx, s = x.createBufferSource(), g = x.createGain(); s.buffer = buf; s.playbackRate.value = pow(2, (m - buf.midi) / 12); g.gain.value = v; s.connect(g);
    let e = g; if (pan && x.createStereoPanner) { e = x.createStereoPanner(); e.pan.value = pan; g.connect(e); }
    e.connect(out); if (wet) { const w = x.createGain(); w.gain.value = wet * (out === this.mus && !this.musOn ? 0 : 1); e.connect(w); w.connect(this.rev); } s.start(t);
  }
  tone(type, f0, f1, t, d, v, out = this.sfx, wet = 0) {
    const x = this.ctx, o = x.createOscillator(), g = x.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(max(20, f1), t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(out); if (wet) { const w = x.createGain(); w.gain.value = wet; g.connect(w); w.connect(this.rev); } o.start(t); o.stop(t + d + .02);
  }
  hiss(t, d, v, f, q = 1, type = 'bandpass', out = this.sfx, f2 = f) {
    const x = this.ctx, s = x.createBufferSource(), b = x.createBiquadFilter(), g = x.createGain(); s.buffer = this.noise; s.loop = true; b.type = type; b.frequency.setValueAtTime(f, t); if (f2 !== f) b.frequency.exponentialRampToValueAtTime(f2, t + d); b.Q.value = q;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(b); b.connect(g); g.connect(out); s.start(t, random() * .8); s.stop(t + d + .02);
  }
  babble(kind, mood = 0, n = 3) { // sakin miriltisi
    if (!this.ctx || !this.sfxOn) return; const V = VOICE[kind]; if (!V) return;
    const x = this.ctx; let t = x.currentTime + .01; const [p, f1, f2, d, w] = V;
    for (let i = 0; i < n; i++) {
      const o = x.createOscillator(), a = x.createBiquadFilter(), b = x.createBiquadFilter(), g = x.createGain(), q = p * (1 + (random() - .5) * .22 + mood * .18 * (i / n) + (mood < 0 ? .12 : 0)), D = d * (.8 + random() * .5);
      o.type = w; o.frequency.setValueAtTime(q, t); o.frequency.linearRampToValueAtTime(q * (mood >= 0 ? 1.12 : .82), t + D);
      a.type = b.type = 'bandpass'; const k = .75 + random() * .6; a.frequency.value = f1 * k; b.frequency.value = f2 * (1.5 - k * .5); a.Q.value = 5; b.Q.value = 7;
      const lv = (kind === 'hayalet' ? .22 : .42) * SES_K[kind]; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(lv, t + D * .2); g.gain.linearRampToValueAtTime(.0001, t + D * .95);
      if (w === 'sine') o.connect(g); else { o.connect(a); o.connect(b); a.connect(g); b.connect(g); } g.connect(this.sfx); if (kind === 'hayalet' || kind === 'kont') g.connect(this.rev);
      o.start(t); o.stop(t + D); t += D * .92;
    }
  }
  speed(v) { if (!this.ctx) return; const t = this.ctx.currentTime, m = this.motor; m.g.gain.setTargetAtTime(min(.2, v * .1), t, .06); m.o.frequency.setTargetAtTime(44 + v * 17, t, .08); m.o2.frequency.setTargetAtTime(66 + v * 26, t, .08); m.f.frequency.setTargetAtTime(170 + v * 90, t, .1); }
  // ---- olay sesleri ----
  fx(name, a) {
    if (!this.ctx || !this.sfxOn) return; const out = this.sfx, g = this.ctx.createGain(); g.gain.value = FX_K[name] || 1; g.connect(out); this.sfx = g; try { this.olay(name, a); } finally { this.sfx = out; }
  }
  olay(name, a = 0) {
    const t = this.ctx.currentTime, S = this.sfx, T = TUNES[this.tune] || TUNES.mahalle;
    const deg = d => { const n = T.scale.length; return T.root + 12 + T.scale[((d % n) + n) % n] + 12 * floor(d / n); };
    switch (name) {
      case 'pick': this.pluck(this.telHi, 76, t, .5, S, 0, .15); this.hiss(t, .05, .12, 2600, 2); break;
      case 'slot': this.hiss(t, .03, .6, 1500, 4); break;
      case 'drop': this.tone('sine', 190, 62, t, .14, .75); this.hiss(t, .05, .32, 700, 1.4); this.hiss(t + .05, .04, .12, 2200, 3); break;
      case 'nope': this.tone('triangle', 170, 120, t, .13, .5); this.tone('triangle', 130, 92, t + .11, .18, .5); break;
      case 'over': for (let i = 0; i < 3; i++) this.tone('square', 196, 190, t + i * .1, .07, .2); this.tone('sine', 80, 52, t, .4, .6); break;
      case 'press': this.hiss(t, .025, .4, 3200, 4); this.tone('sine', 520, 380, t, .07, .32); this.hiss(t + .05, .02, .18, 1900, 5); break;
      case 'doorclose': this.hiss(t, .26, .22, 900, 1.2, 'bandpass', S, 2600); for (let i = 0; i < 5; i++) this.hiss(t + i * .045, .02, .16, 2400 + i * 300, 9); this.tone('sine', 120, 60, t + .27, .1, .5); break;
      case 'dooropen': this.hiss(t, .2, .18, 2400, 1.2, 'bandpass', S, 800); for (let i = 0; i < 4; i++) this.hiss(t + i * .04, .02, .13, 3200 - i * 300, 9); break;
      case 'ding': for (const [m, v] of [[1, .3], [2.76, .12], [5.4, .05]]) this.tone('sine', hz(84 + a) * m, hz(84 + a) * m, t, 1.1 / m + .25, v, S, .7); break;
      case 'tick': this.hiss(t, .02, .45, 1300, 6); break;
      case 'coin': { const m = deg(7 + min(a, 14)); this.pluck(this.telHi, m, t, .5, S, .2, .4); this.tone('sine', hz(m + 12), hz(m + 12), t + .03, .3, .12, S, .5); this.tone('sine', hz(m + 19), hz(m + 19), t + .09, .35, .08, S, .5); break; }
      case 'harmony': { const k = min(a, 12); [0, 2, 4, 7].forEach((d, i) => this.pluck(this.telHi, deg(d + (k >> 1)), t + i * .055, .55, S, -.3 + i * .2, .8)); this.dum(t, .6, S); break; }
      case 'cay': for (let i = 0; i < 5; i++) for (const [m, v] of [[1, .2], [2.4, .09]]) this.tone('sine', hz(91 + (i % 2) * 3) * m, hz(91 + (i % 2) * 3) * m, t + i * .09, .28 / m, v, S, .5); [0, 2, 4, 7].forEach((d, i) => this.pluck(this.tel, deg(d + 7), t + .42 + i * .07, .45, S, 0, .8)); break;
      case 'demlendi': [4, 7].forEach((d, i) => this.tone('sine', hz(deg(d + 7)), hz(deg(d + 7)), t + i * .1, .5, .2, S, .7)); this.hiss(t, .5, .07, 5200, 1, 'highpass'); break;
      case 'love': [4, 6, 9].forEach((d, i) => this.tone('triangle', hz(deg(d)), hz(deg(d)), t + i * .09, .5, .16, S, .8)); break;
      case 'chaos': this.hiss(t, .7, .8, 3400, .4, 'bandpass', S, 300); this.tone('sawtooth', 700, 70, t, .55, .35); for (let i = 0; i < 9; i++) { this.hiss(t + .08 + i * .11 + random() * .05, .06, .45, 400 + random() * 2400, 3); this.pluck(this.tel, 40 + random() * 34, t + i * .09, .45, S, random() * 2 - 1, .5); } for (let i = 0; i < 3; i++) this.tone('sine', 160 + i * 60, 420 + i * 80, t + .2 + i * .28, .2, .3); break;
      case 'balik': this.babble2(t, [620, 980, 700, 1200], .1, 'sawtooth'); break;
      case 'patladi': for (let i = 0; i < 3; i++) { this.hiss(t + i * .16, .09, .5, 1800, .4, 'highpass'); this.tone('sine', 900, 200, t + i * .16, .08, .5); } break;
      case 'korku': this.tone('sine', 420, 1250, t, .7, .24, S, 1); this.tone('sine', 428, 1180, t, .8, .2, S, 1); break;
      case 'ayna': for (let i = 0; i < 10; i++) this.tone('sine', 1800 + random() * 3800, 1700 + random() * 3000, t + i * .035, .4, .09, S, .6); break;
      case 'uyandi': this.tone('sawtooth', 58, 55, t, .5, .5); this.tone('sawtooth', 500, 920, t + .3, .35, .2); break;
      case 'quit': this.tone('triangle', hz(deg(4)), hz(deg(4)) * .97, t, .2, .3); this.tone('triangle', hz(deg(1)), hz(deg(1)) * .9, t + .18, .4, .3); break;
      case 'warn': this.tone('sine', hz(79), hz(79), t, .12, .16, S, .3); this.tone('sine', hz(78), hz(78), t + .12, .16, .16, S, .3); break;
      case 'clock': this.hiss(t, .03, 1.2, a ? 2600 : 1900, 8); this.tone('sine', a ? 1100 : 860, 700, t, .05, .16); break;
      case 'star': [0, 4, 7, 9].forEach((d, i) => this.pluck(this.telHi, deg(d + a * 2), t + i * .06, .6, S, 0, .9)); this.hiss(t, .5, .1, 6000, 1, 'highpass'); this.dum(t, .8, S); break;
      case 'buy': this.hiss(t, .03, .4, 2800, 4); [0, 2, 4, 7, 9].forEach((d, i) => this.pluck(this.tel, deg(d), t + .05 + i * .05, .5, S, 0, .6)); break;
      case 'page': this.hiss(t, .16, .2, 1800, .8, 'bandpass', S, 4200); break;
      case 'curtain': this.hiss(t, .4, .16, 500, .7, 'bandpass', S, 1700); break;
      case 'end': [7, 6, 4, 2, 1, 0].forEach((d, i) => this.pluck(this.tel, deg(d), t + i * .11, .55, S, 0, .8)); this.dum(t + .66, .9, S); break;
      case 'puff': this.hiss(t, .5, .4, 700, .8, 'lowpass', S, 120); break;
    }
  }
  babble2(t, fs, d, w) { fs.forEach((f, i) => this.tone(w, f, f * 1.3, t + i * d, d, .14, this.sfx, .3)); }
  dum(t, v, out) { this.tone('sine', 150, 64, t, .24, v, out); this.hiss(t, .03, v * .3, 420, 1, 'bandpass', out); }
  tek(t, v, out) { this.hiss(t, .045, v, 3100, 1.6, 'bandpass', out); this.tone('triangle', 620, 420, t, .035, v * .4, out); }
  // ---- muzik ----
  play(name) { if (!this.ctx) { this.want = name; return; } if (this.tune === name) return; this.tune = name; this.pos16 = 0; this.next = this.ctx.currentTime + .15; }
  stop() { this.tune = null; this.want = null; }
  muffle(v) { if (this.ctx) this.lp.frequency.setTargetAtTime(v ? 600 : 9000, this.ctx.currentTime, .12); }
  sched() {
    if (!this.tune || this.ctx.state !== 'running') return; const T = TUNES[this.tune], now = this.ctx.currentTime; if (this.next < now - .3) this.next = now + .05;
    const deg = d => { const n = T.scale.length; return T.root + T.scale[((d % n) + n) % n] + 12 * floor(d / n); };
    while (this.next < now + .2) {
      const st = this.pos16 % 16, bar = floor(this.pos16 / 16), sec = floor(bar / 8), dur = 15 / (T.bpm * this.rush), sw = st % 2 ? dur * .12 : 0, t = this.next + sw, h = this.heat, M = this.mus;
      // duyek: dum tek . tek dum . tek .
      if (st === 0 || st === 8) this.dum(t, .55, M); if (st === 2 || st === 6 || st === 12) this.tek(t, .2 + h * .1, M); if (h > .35 && st % 2 === 1 && random() < h * .6) this.tek(t, .06, M); if (h > .6 && (st === 14 || st === 15)) this.tek(t, .13, M);
      const b = T.bass[bar % 4]; if (st === 0 || st === 6 || st === 8 || (h > .4 && st === 14)) this.pluck(this.bas, deg(b + (st === 6 ? 4 : 0)) - 12 - (T.root > 54 ? 12 : 0), t, .75, M, -.1, .1);
      const rest = sec % 4 === 3 && h < .5; let n = T.mel[bar % 4][st];
      if (n !== null && !rest) { if (sec % 2 && st % 4 === 2 && random() < .3) n += 1; this.pluck(this.tel, deg(n) + (sec % 4 === 2 ? 12 : 0), t, .5, M, .18, .5); if (n !== null && random() < .18) this.pluck(this.tel, deg(n + 1) + (sec % 4 === 2 ? 12 : 0), t - .045 > now ? t - .045 : t, .2, M, .18, .2); if (h > .7) this.pluck(this.telHi, deg(n) + 12, t, .16, M, -.35, .5); }
      if (st % 4 === 2 && h > .2) this.pluck(this.telHi, deg(b + [2, 4, 7, 4][(st - 2) / 4]) + 12, t, .13 + h * .08, M, -.4, .6);
      if (this.tune === 'hayalet' && st === 0 && bar % 2 === 0) { const x = this.ctx, o = x.createOscillator(), g = x.createGain(), f = hz(deg(T.mel[bar % 4][0]) + 12); o.frequency.setValueAtTime(f * .94, t); o.frequency.linearRampToValueAtTime(f, t + .4); o.frequency.linearRampToValueAtTime(hz(deg(T.mel[bar % 4][8]) + 12), t + 1.6); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.05, t + .4); g.gain.linearRampToValueAtTime(0, t + 2.4); o.connect(g); g.connect(M); g.connect(this.rev); o.start(t); o.stop(t + 2.5); }
      this.next += dur; this.pos16++;
    }
  }
}
export const audio = new Audio();
void exp; void sin; void PI;
