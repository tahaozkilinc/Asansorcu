// Vardiya simulasyonu. Cizimden ve sesten habersizdir; olaylari this.events'e yazar.
import { KINDS, FEUDS, LOVES, FEARLESS, ZONES, HOMES, UPGRADES } from './data.js';

export function rngFrom(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const feud = (a, b) => FEUDS.find(f => (f[0] === a && f[1] === b) || (f[1] === a && f[0] === b));
export const isLove = (a, b) => LOVES.some(f => (f[0] === a && f[1] === b) || (f[1] === a && f[0] === b));
export const scares = (a, b) => (a === 'nermin' && !FEARLESS.has(b)) || (b === 'nermin' && !FEARLESS.has(a));

const gerginlik = b => b.a.id + ':' + (b.b ? b.b.id : 'ayna');
const TENSION = 1.5;     // celiskili cift kac saniye yolculukta dayanir
const HALL_CAP = 4;      // bir katta bekleyebilecek kisilik yer

export class Shift {
  constructor(cfg, levels = {}, seed = 1) {
    this.cfg = cfg; const K = this.kural = { sabirK: 1, tipK: 1, hizK: 1, yukK: 1, askK: 1.5, ...cfg.kural }; // gunun kurali
    this.cay = 0; this.cayKac = 0; this.tam = 0; this.sevgi = 0;
    this.rng = rngFrom(seed);
    const lv = k => UPGRADES[k].val[levels[k] || 0];
    this.vmax = lv('motor') * K.hizK; this.acc = this.vmax * 4.2;
    this.cap = Math.round(lv('halat') * K.yukK); this.doorTime = lv('kapi'); this.slots = lv('kabin'); this.calm = lv('radyo');
    this.zone = ZONES[cfg.z];
    this.floors = this.zone.floors;                       // butun kat numaralari
    this.open = cfg.floors || this.floors.map((_, i) => i); // bu vardiyada acik kat sirasi
    this.time = cfg.time; this.clock = 0;
    this.pos = cfg.z === 0 ? 1 : 0; this.vel = 0;
    this.floor = this.pos; this.target = null; this.lastStop = this.pos; this.ayrildi = false;
    this.state = 'open'; this.door = 1; this.stun = 0; this.hold = 0; this.grace = 0;
    this.ps = []; this.nextId = 1; this.events = [];
    this.tips = 0; this.combo = 0; this.bestCombo = 0; this.delivered = 0; this.lost = 0; this.chaosCount = 0;
    this.carried = {}; this.tension = new Map(); this.dragging = null;
    this.script = (cfg.script || []).slice(); this.spawnT = cfg.tut ? 14 : 3.5; this.over = false;
    this.boardedNew = false;
    this.runScript();
  }
  emit(type, o = {}) { this.events.push({ type, ...o }); }
  drain() { const e = this.events; this.events = []; return e; }

  w(p) { return KINDS[p.k].w === 'all' ? this.slots : KINDS[p.k].w; }
  inCabin() { return this.ps.filter(p => p.where === 'cabin').sort((a, b) => a.slot - b.slot); }
  inHall(f) { return this.ps.filter(p => p.where === 'hall' && p.floor === f); }
  weight() { return Math.max(0, this.inCabin().reduce((s, p) => s + KINDS[p.k].kg, 0)); }
  overweight() { return this.weight() > this.cap; }
  mult() { return 1 + Math.min(this.combo, 15) * 0.1; }

  // ---- gelisler ----
  runScript() {
    while (this.script.length && this.script[0].t <= this.clock) {
      const s = this.script.shift();
      this.spawn(s.k, s.from, s.to);
    }
  }
  spawn(k, from, to) {
    const p = { id: this.nextId++, k, from, floor: from, to, where: 'hall', slot: -1, patience: 1, born: this.clock, boardT: 0 };
    this.ps.push(p); this.emit('spawn', { p });
    return p;
  }
  hallUse(f) { return this.inHall(f).reduce((s, p) => s + (KINDS[p.k].w === 'all' ? HALL_CAP : KINDS[p.k].w), 0); }
  // Kont aynadan ancak yaninda etten kemikten biri varsa saklanir; binada kimse kalmadiysa cozum yoktur
  yalnizKont() { const c = this.cfg.mirror && this.ps.filter(p => p.where === 'hall' || p.where === 'cabin'); return c && c.some(p => p.k === 'nizam') && !c.some(p => p.k !== 'nizam' && !KINDS[p.k].ghost) ? c.find(p => p.k === 'nizam') : null; }
  randomSpawn() {
    const mix = this.cfg.mix, kont = this.yalnizKont();
    if (kont) { // yol arkadasi gonder, mumkunse Kont'un katina
      const a = mix.filter(([k]) => k !== 'nizam' && !KINDS[k].ghost && KINDS[k].w === 1), f = kont.where === 'hall' ? kont.floor : this.floor;
      if (a.length && this.hallUse(f) < HALL_CAP) { const k = this.pick(a)[0], ev = HOMES[k] ?? 1; this.spawn(k, f, this.open.includes(ev) && ev !== f ? ev : this.pick(this.open.filter(x => x !== f))); return; }
    }
    if (!mix.length) return;
    const waiting = this.ps.filter(p => p.where === 'hall').length;
    if (waiting >= this.cfg.max) return;
    const live = this.ps.filter(p => p.where !== 'gone');
    const cands = mix.filter(([k]) => live.filter(p => p.k === k).length < (mix.length < 4 ? 3 : 2) && !(k === 'piyano' && live.some(p => p.k === k)));
    if (!cands.length) return;
    let r = this.rng() * cands.reduce((s, m) => s + m[1], 0), k = cands[0][0];
    for (const [kk, w] of cands) { r -= w; if (r <= 0) { k = kk; break; } }
    const lobby = this.cfg.z === 0 ? 1 : 0;
    let home = HOMES[k] ?? 1;
    if (!this.open.includes(home) || home === lobby) home = this.pick(this.open.filter(f => f !== lobby));
    const roll = this.rng();
    let from, to;
    if (roll < .5) { from = lobby; to = home; }
    else if (roll < .82) { from = home; to = lobby; }
    else { from = home; to = this.pick(this.open.filter(f => f !== home)); }
    const need = KINDS[k].w === 'all' ? HALL_CAP : KINDS[k].w;
    if (this.hallUse(from) + need > HALL_CAP) {
      if (this.hallUse(home) + need <= HALL_CAP && from !== home) { from = home; to = lobby; } else return;
    }
    this.spawn(k, from, to);
  }
  pick(a) { return a[Math.floor(this.rng() * a.length)]; }

  // ---- yerlesim ----
  // p'yi slot'a koyunca digerleri nereye kayar? Olmuyorsa null.
  layout(p, slot) {
    const pw = this.w(p), N = this.slots;
    slot = Math.max(0, Math.min(N - pw, slot));
    const others = this.inCabin().filter(o => o !== p);
    if (others.reduce((s, o) => s + this.w(o), 0) + pw > N) return null;
    let best = null;
    for (let k = 0; k <= others.length; k++) {
      const res = new Map([[p, slot]]); let ok = true, cost = 0, lim = slot;
      for (let i = k - 1; i >= 0; i--) { const o = others[i], s = Math.min(o.slot, lim - this.w(o)); if (s < 0) { ok = false; break; } res.set(o, s); cost += Math.abs(s - o.slot); lim = s; }
      lim = slot + pw;
      for (let i = k; ok && i < others.length; i++) { const o = others[i], s = Math.max(o.slot, lim); if (s + this.w(o) > N) { ok = false; break; } res.set(o, s); cost += Math.abs(s - o.slot); lim = s + this.w(o); }
      if (ok && (!best || cost < best.cost)) best = { res, cost };
    }
    if (!best) { // tam slot olmadi: komsu slotlari dene
      for (const d of [1, -1, 2, -2, 3, -3, 4, -4]) { const s = slot + d; if (s >= 0 && s + pw <= N) { const r = this.layoutExact(p, s, others, pw, N); if (r) return r; } }
      return null;
    }
    return best.res;
  }
  layoutExact(p, slot, others, pw, N) {
    for (let k = 0; k <= others.length; k++) {
      const res = new Map([[p, slot]]); let ok = true, lim = slot;
      for (let i = k - 1; i >= 0; i--) { const o = others[i], s = Math.min(o.slot, lim - this.w(o)); if (s < 0) { ok = false; break; } res.set(o, s); lim = s; }
      lim = slot + pw;
      for (let i = k; ok && i < others.length; i++) { const o = others[i], s = Math.max(o.slot, lim); if (s + this.w(o) > N) { ok = false; break; } res.set(o, s); lim = s + this.w(o); }
      if (ok) return res;
    }
    return null;
  }
  canBoard(p) {
    if (this.over || p.where === 'gone') return false;
    if (p.where === 'cabin') return true;
    return p.where === 'hall' && this.state === 'open' && p.floor === this.floor;
  }
  place(p, slot) {
    if (!this.canBoard(p)) return false;
    const L = this.layout(p, slot);
    if (!L) { this.emit('full', { p }); return false; }
    const fresh = p.where === 'hall';
    for (const [o, s] of L) o.slot = s;
    p.where = 'cabin';
    if (fresh) { p.boardT = this.clock; if (!p.sayildi) this.boardedNew = p.sayildi = true; } // indir bindir komboyu sisirmesin
    this.yenidenDizildi();
    this.emit('board', { p, fresh, over: this.overweight() });
    return true;
  }
  unboard(p) {
    if (p.where !== 'cabin' || this.state !== 'open') return false;
    p.where = 'hall'; p.floor = this.floor; p.slot = -1;
    this.yenidenDizildi(); this.emit('unboard', { p });
    return true;
  }
  yenidenDizildi() { // ayrilan ciftin gerginligi unutulur; ara durakta kalkis biraz bekler
    const live = new Set(this.relations().bad.map(gerginlik)); for (const k of [...this.tension.keys()]) if (!live.has(k)) this.tension.delete(k);
    if (this.state === 'open' && this.target != null) this.hold = Math.max(this.hold, .6);
  }

  // Bir dizilimdeki sorunlar ve sevgiler. map verilmezse gercek kabin.
  relations(map) {
    const arr = map ? [...map].map(([p, slot]) => ({ p, slot })) : this.inCabin().map(p => ({ p, slot: p.slot }));
    arr.sort((a, b) => a.slot - b.slot);
    const bad = [], good = [], wet = [];
    for (let i = 0; i + 1 < arr.length; i++) {
      const a = arr[i], b = arr[i + 1];
      if (a.slot + this.w(a.p) !== b.slot) continue;
      const f = feud(a.p.k, b.p.k);
      if (f) bad.push({ a: a.p, b: b.p, why: f[2] });
      else if (scares(a.p.k, b.p.k)) bad.push({ a: a.p, b: b.p, why: 'korku' });
      else if (isLove(a.p.k, b.p.k)) good.push({ a: a.p, b: b.p });
      for (const [x, y] of [[a.p, b.p], [b.p, a.p]]) {
        if (x.k === 'yagmur' && y.k !== 'defne' && !KINDS[y.k].ghost) wet.push({ src: x, p: y });
        if (x.k === 'hilmi' && y.k !== 'muzeyyen' && y.k !== 'pakize' && !KINDS[y.k].ghost) wet.push({ src: x, p: y });
      }
    }
    if (this.cfg.mirror && !(this.cfg.finale && this.yalnizKont())) for (const v of arr) { // finalde kimse kalmadiysa ayna affeder
      if (v.p.k !== 'nizam') continue;
      if (!arr.some(o => o.slot > v.slot && !KINDS[o.p.k].ghost)) bad.push({ a: v.p, b: null, why: 'ayna' });
    }
    return { bad, good, wet };
  }

  // ---- komutlar ----
  tapFloor(i) {
    if (this.over || this.stun > 0 || !this.open.includes(i)) return false;
    if (i === this.floor && this.state !== 'moving') { // bu kattayiz: kapi acik kalir, kapaniyorsa geri acilir
      this.target = null; this.hold = 0;
      if (this.state !== 'closing') { this.emit('same'); return false; }
      this.state = 'opening'; this.emit('reopen'); return true;
    }
    if (this.overweight()) { this.emit('overweight'); return false; }
    this.target = i; this.emit('press', { floor: i });
    if (this.state === 'open' || this.state === 'opening') { this.hold = 0; this.depart(); }
    return true;
  }
  depart() {
    if (this.overweight()) { this.emit('overweight'); this.hold = 0; return; }
    this.state = 'closing'; this.emit('doorclose');
    for (const p of this.inCabin()) if (p.k === 'pakize') this.drift(p);
    const cab = this.inCabin(), r = this.relations();
    if (this.boardedNew && cab.length >= 2 && !r.bad.length) {
      const full = cab.reduce((s, p) => s + this.w(p), 0) === this.slots;
      this.combo += full ? 2 : 1; this.bestCombo = Math.max(this.bestCombo, this.combo);
      if (full) this.tam++; this.demle(full ? .16 : .06);
      this.emit('harmony', { full, love: r.good.length, combo: this.combo });
    }
    this.boardedNew = false;
  }
  drift(p) {
    const taken = s => s < 0 || s >= this.slots || this.inCabin().some(o => o !== p && s >= o.slot && s < o.slot + this.w(o));
    const dirs = this.rng() < .5 ? [1, -1] : [-1, 1];
    for (const d of dirs) if (!taken(p.slot + d)) { p.slot += d; this.emit('drift', { p }); return; }
  }

  // ---- zaman ----
  step(dt) {
    if (this.over) return;
    this.clock += dt;
    const started = !this.cfg.tut || this.delivered > 0 || this.clock > 25;
    if (started) this.time -= dt;
    if (this.time <= 0) { this.time = 0; this.finish(); return; }
    this.runScript();
    this.spawnT -= dt;
    if (this.spawnT <= 0) {
      let e = this.cfg.every;
      if (this.cfg.endless) e = Math.max(2.8, e - this.clock / 70);
      this.spawnT = e * (.8 + this.rng() * .4);
      this.randomSpawn();
    }
    // salonda kimse kalmadiysa bekletme
    if (!this.cfg.tut && this.cfg.mix.length && !this.ps.some(p => p.where === 'hall' || p.where === 'cabin')) this.spawnT = Math.min(this.spawnT, .6);
    if (!this.cfg.tut && this.cfg.mix.length && this.yalnizKont()) this.spawnT = Math.min(this.spawnT, 1.2);
    if (this.cfg.finale && !this.script.length && !this.ps.some(p => p.where === 'hall' || p.where === 'cabin')) { this.finish(); return; }

    this.patience(dt);
    if (this.grace > 0) this.grace -= dt;
    if (this.stun > 0) { this.stun -= dt; this.vel = 0; return; }
    this.move(dt);
  }
  patience(dt) {
    const r = this.relations();
    const calmed = new Set(), rushed = new Set(r.wet.map(x => x.p));
    const cab = this.inCabin();
    for (const n of cab) if (n.k === 'saziment') for (const o of cab)
      if (o !== n && (o.slot + this.w(o) === n.slot || n.slot + this.w(n) === o.slot)) calmed.add(o);
    for (const p of this.ps) {
      if (p.where !== 'hall' && p.where !== 'cabin') continue;
      if (this.dragging === p) continue;
      let rate = this.calm * this.kural.sabirK / KINDS[p.k].sabir;
      if (this.cfg.tut) rate *= .45;
      if (this.cfg.finale) rate *= .3;
      if (p.where === 'cabin') rate *= .5;
      if (rushed.has(p)) rate *= 3;
      if (calmed.has(p)) rate = -.02;
      const before = p.patience;
      p.patience = Math.min(1, p.patience - rate * dt);
      if (p.fed && p.patience > .15) p.fed = false; // nine yatistirdi, kusluk bitti
      if (before > .3 && p.patience <= .3) this.emit('impatient', { p });
      if (p.patience <= 0) {
        p.patience = 0;
        if (p.where === 'hall') { p.where = 'gone'; this.lost++; this.breakCombo(); this.emit('quit', { p }); }
        else if (!p.fed) { p.fed = true; this.breakCombo(); this.emit('furious', { p }); }
      }
    }
  }
  breakCombo() { if (this.combo > 0) this.emit('combolost', { was: this.combo }); this.combo = 0; }
  // ---- cay ocagi: tasidikca demlenir, dagitinca herkes yatisir ----
  demle(q) { if (!this.cfg.cay || this.cay >= 1) return; this.cay = Math.min(1, this.cay + q); if (this.cay > .995) { this.cay = 1; this.emit('demlendi'); } }
  cayDagit() {
    if (this.over || this.cay < 1) return false;
    const ic = this.ps.filter(p => p.where === 'hall' || p.where === 'cabin'); if (!ic.length) return false;
    this.cay = 0; this.cayKac++; for (const p of ic) { p.patience = Math.min(1, p.patience + .5); p.fed = false; } this.emit('cay', { ps: ic }); return true;
  }
  hasDede() { return this.ps.some(p => p.where === 'cabin' && p.k === 'rifat'); }
  nextStop() {
    if (this.target == null) return null;
    if (!this.hasDede()) return this.target;
    const d = Math.sign(this.target - this.pos); // yolda yon degisirse gecilen kat da duraktir
    const ara = this.open.filter(f => (f - this.pos) * d >= -.01 && (this.target - f) * d >= 0 && (this.ayrildi || f !== this.lastStop));
    return ara.length ? ara.reduce((a, f) => (f - a) * d < 0 ? f : a) : this.target;
  }
  move(dt) {
    if (this.state === 'opening') {
      this.door = Math.min(1, this.door + dt / this.doorTime);
      if (this.door >= 1) this.state = 'open';
      return;
    }
    if (this.state === 'closing') {
      this.door = Math.max(0, this.door - dt / this.doorTime);
      if (this.door <= 0) { this.state = 'moving'; this.emit('go'); }
      return;
    }
    if (this.state === 'open') {
      if (this.target != null && !this.dragging) { // ara durak: sure dolunca, yuk fazlaysa hafifleyince yola devam
        const once = this.hold; this.hold = Math.max(0, once - dt);
        if (this.hold <= 0 && (once > 0 || !this.overweight())) this.depart();
      }
      return;
    }
    // hareket
    this.tense(dt);
    if (this.stun > 0) return;
    if (Math.abs(this.pos - this.lastStop) > .02) this.ayrildi = true;
    const stop = this.nextStop(), d = stop - this.pos, dir = Math.sign(d);
    const want = dir * Math.min(this.vmax, Math.sqrt(2 * this.acc * Math.abs(d)) + .05);
    const dv = want - this.vel, lim = this.acc * dt * 1.6;
    this.vel += Math.max(-lim, Math.min(lim, dv));
    const np = this.pos + this.vel * dt;
    const a = Math.round(this.pos * 2), b = Math.round(np * 2);
    if (a !== b) this.emit('tick', { pos: np });
    if ((dir > 0 && np >= stop) || (dir < 0 && np <= stop) || Math.abs(d) < .004) { this.pos = stop; this.arrive(stop); }
    else this.pos = np;
  }
  tense(dt) {
    const bad = this.relations().bad, live = new Set();
    for (const b of bad) {
      const key = gerginlik(b); live.add(key);
      if (this.grace > 0) continue;
      const t = (this.tension.get(key) || 0) + dt; this.tension.set(key, t);
      if (t >= TENSION) { this.chaos(b); return; }
    }
    for (const k of [...this.tension.keys()]) if (!live.has(k)) this.tension.delete(k);
  }
  tensionLevel() { let m = 0; for (const v of this.tension.values()) m = Math.max(m, v / TENSION); return m; }
  chaos(b) {
    this.tension.clear(); this.chaosCount++; this.stun = 1.5; this.vel = 0; this.grace = 3;
    this.breakCombo();
    const cab = this.inCabin();
    for (const p of cab) p.patience = Math.max(.04, p.patience - .28);
    // herkes karman corman: rastgele sira, rastgele bosluk
    const order = cab.slice();
    for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(this.rng() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    let free = this.slots - order.reduce((s, p) => s + this.w(p), 0), s = 0;
    for (const p of order) { const gap = free > 0 && this.rng() < .4 ? 1 : 0; free -= gap; s += gap; p.slot = s; s += this.w(p); }
    this.emit('chaos', { why: b.why, a: b.a, b: b.b });
  }
  arrive(f) {
    this.vel = 0; this.floor = f; this.lastStop = f; this.ayrildi = false; this.state = 'opening';
    const dede = this.target != null && f !== this.target;
    if (dede) this.hold = 1.0 + this.doorTime; else { this.target = null; this.hold = 0; }
    this.emit('arrive', { floor: f, dede });
    const r = this.relations(), loved = new Set(r.good.flatMap(g => [g.a, g.b]));
    let n = 0;
    for (const p of this.inCabin()) {
      if (p.to === f && !p.fed) { this.deliver(p, loved.has(p), n++); }
      else if (p.fed) { p.where = 'gone'; p.floor = f; this.lost++; this.emit('storm', { p }); }
    }
  }
  deliver(p, loved, order) {
    const K = KINDS[p.k];
    let tip = K.tip * (.5 + .7 * p.patience) * this.mult() * this.kural.tipK;
    if (loved) { tip *= this.kural.askK; this.sevgi++; }
    this.demle(.11);
    if (p.k === 'cino' && p.patience > .5) tip *= 1.4;
    tip = Math.max(1, Math.round(tip));
    this.tips += tip; this.delivered++; this.carried[p.k] = (this.carried[p.k] || 0) + 1;
    this.combo++; this.bestCombo = Math.max(this.bestCombo, this.combo);
    if (this.cfg.endless) this.time = Math.min(75, this.time + Math.max(1.6, 4.4 - this.clock / 60));
    const slot = p.slot;
    p.where = 'gone'; p.floor = this.floor;
    this.emit('deliver', { p, tip, loved, order, combo: this.combo });
    if (p.k === 'burhan') {
      const to = this.pick(this.open.filter(x => x !== this.floor));
      const h = { id: this.nextId++, k: 'kelle', from: this.floor, floor: this.floor, to: this.cfg.finale ? 5 : to, where: 'cabin', slot, patience: 1, born: this.clock, boardT: this.clock };
      if (h.to !== this.floor) { this.ps.push(h); this.emit('kelle', { p: h }); }
    }
  }
  finish() {
    this.over = true;
    if (this.cfg.finale) { const b = Math.round(this.time * 2); if (b) { this.tips += b; this.emit('timebonus', { tip: b }); } }
    this.emit('over');
  }
  stars() { return this.cfg.goals.filter(g => this.tips >= g).length; }
}
