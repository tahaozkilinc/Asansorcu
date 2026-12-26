// Vardiya: simulasyonu sahneye koyar, parmagi okur, olaylari sese ve titresime cevirir.
import { Shift } from '../core/sim.js';
import { SHIFTS, KINDS, ZONES, STORY_AT, ENDLESS } from '../core/data.js';
import { INK, TAU, clamp, lerp, circle, rr, text, outBack, ease } from '../gfx/kit.js';
import { PUPPETS, EN, drawPuppet } from '../gfx/puppets.js';
import { glow, beam, motes, vignette, ShadowLayer } from '../gfx/light.js';
const golgeK = new ShadowLayer(), golgeS = new ShadowLayer(); // kabin ve salon ayri boyda
import { TINTS, GOLD, GOLD2, KREM, floorLabel } from '../gfx/stage.js';
import { icon, plate } from '../gfx/icons.js';
import { ruleCard } from '../gfx/card.js';
import { audio } from '../audio.js';
import { haptics } from '../haptics.js';
import { T, ondalik, vardiyaAdi } from '../core/dil.js';
import { gunluk, gunBitti, isle, doldur } from '../core/gorev.js';
import { gorevMetni } from './defter.js';
const { sin, cos, abs, min, max, round, random, PI, hypot } = Math;

export class Play {
  constructor(app, idx, nav) { this.app = app; this.idx = idx; this.nav = nav; this.endless = idx === 'sonsuz'; this.gunluk = idx === 'gunluk'; }
  config() {
    if (this.gunluk) return gunluk(this.app.save); if (!this.endless) return SHIFTS[this.idx];
    const zs = this.app.save.zones.filter(z => z < 5), z = zs[Math.floor(random() * zs.length)], mix = new Map();
    for (const s of SHIFTS) if (zs.includes(s.z)) for (const [k, w] of s.mix) mix.set(k, max(mix.get(k) || 0, w > 1 ? 2 : .5));
    return { ...ENDLESS, z, mix: [...mix] };
  }
  enter() {
    const a = this.app; this.cfg = this.config(); this.sim = new Shift(this.cfg, a.save.up, (Date.now() ^ (random() * 1e9)) >>> 0); this.actors = new Map(); this.held = null; this.layout(); this.light = 1; this.jolt = 0; this.doorSnd = 0; this.weightV = 0; this.finT = 0; this.res = null; this.shownTips = 0; this.goalsHit = 0; this.lastSec = 99; this.chaosT = 0; this.marks = null; this.idle = 0; this.phase = 'intro'; this.phT = 0; this.paused = false; this.swayV = 0; this.sway = 0; this.fishes = []; this.asama = 0; this.senlik = 0; doldur(a.save);
    this.news = this.cfg.yeni.filter(k => !a.save.hint[k]); this.cards = this.news.length > 1 && this.news.includes('muzeyyen') ? ['muzeyyen'] : this.news.slice();
    for (const e of this.sim.drain()) this.on(e); for (const x of this.actors.values()) x.ox = 0;
    audio.play(TINTS[this.cfg.z].tune); audio.heat = 0; audio.rush = 1;
  }
  leave() { audio.speed(0); audio.rush = 1; }
  background() { if (this.phase === 'play' && !this.sim.over && !this.res) { this.paused = true; this.drop(true); audio.speed(0); } }
  layout() {
    const { W, H, st, sb } = this.app; this.cabX = 34; this.cabW = W - 68; this.cabY = st + 80; this.panH = 104 + sb; this.panY = H - this.panH;
    const R = this.panY - this.cabY - 14; this.cabH = R * .53; this.hallY = this.cabY + this.cabH + 14; this.hallH = this.panY - this.hallY; this.isinan = null;
    if (this.sim) { this.slotW = this.cabW / this.sim.slots; this.sc = min(1, (this.cabH - 48) / 196, this.slotW / 74); this.hsc = min(1, (this.hallH - 34) / 190); }
  }
  // ---- oyuncular ----
  actor(p) { return this.actors.get(p.id); }
  base(a) { // hedef ekran yeri
    const s = this.sim, p = a.p;
    if (a.mode === 'cabin') return [this.icerde(a, this.cabX + ((a.pslot ?? p.slot) + s.w(p) / 2) * this.slotW), this.cabY + this.cabH - 31, this.sc];
    return [a.hx ?? 195, this.hallY + this.hallH - 27 + (s.pos - p.floor) * this.hallH, this.hsc];
  }
  icerde(a, x) { // kenardaki yolcu burnuyla, kutusuyla kabinin icinde kalsin
    const [arka, on] = EN[a.k] || [40, 40], q = (a.flip + 1) / 2, sol = lerp(on, arka, q) * this.sc, sag = lerp(arka, on, q) * this.sc, lo = this.cabX + 9 + sol, hi = this.cabX + this.cabW - (this.cfg.mirror ? 15 : 9) - sag; return lo > hi ? x : clamp(clamp(x, lo, hi), x - 24, x + 24);
  }
  size(k) { return k === 'piyano' ? 300 : k === 'hilmi' ? 128 : k === 'bahtiyar' ? 92 : 80; }
  arrange() {
    const by = {}; for (const a of this.actors.values()) if (a.mode === 'hall' && a !== this.held?.a) (by[a.p.floor] ||= []).push(a);
    for (const f in by) { const l = by[f].sort((x, y) => x.ord - y.ord), tot = l.reduce((s, a) => s + this.size(a.k), 0) * this.hsc, q = min(1, 374 / tot); let x = 195 - tot * q / 2; for (const a of l) { const w = this.size(a.k) * this.hsc * q; const nx = x + w / 2; if (a.hx != null && abs(nx - a.hx) > 1) a.ox += a.hx - nx; a.hx = nx; x += w; } }
  }
  spawnActor(p, from) { const a = { p, k: p.k, mode: p.where, seed: random() * 20, ord: p.id, ox: 0, oy: 0, rot: 0, vr: 0, flip: 1, face: 1, blink: 0, bt: random() * 3, walk: 0, talk: 0, mood: .6, fear: 0, x: 0, y: 0, sc: 1, et: 0, sq: 0, gl: 'walk' }; this.actors.set(p.id, a); this.arrange(); if (from) a.ox = from; return a; }
  relocate(a, mode) { const { x, y } = a; a.mode = mode; a.pslot = null; if (mode === 'hall') a.hx = null; this.arrange(); const [bx, by] = this.base(a); a.ox = x - bx; a.oy = y - by; a.gl = 'snap'; }
  on(e) {
    const A = this.app, a = e.p && this.actor(e.p), V = k => KINDS[k].voice;
    switch (e.type) {
      case 'spawn': { const n = this.spawnActor(e.p, (random() < .5 ? -1 : 1) * 260); n.face = n.ox < 0 ? 1 : -1; if (this.phase === 'play') { A.bump['f' + e.p.floor] = 1; audio.fx('slot'); } break; }
      case 'board': this.relocate(a, 'cabin'); a.sq = 1; audio.fx('drop'); haptics.play('drop', clamp(KINDS[e.p.k].kg / 160, .3, 1)); this.jolt = e.over ? 1.6 : clamp(KINDS[e.p.k].kg / 110, .1, 2); if (e.fresh) audio.babble(V(e.p.k), .4, 2); if (e.over) { audio.fx('over'); haptics.play('nope'); } break;
      case 'unboard': this.relocate(a, 'hall'); audio.fx('drop'); haptics.play('drop', .4); break;
      case 'full': audio.fx('nope'); haptics.play('nope'); A.shake = .15; break;
      case 'overweight': audio.fx('over'); haptics.play('nope'); this.jolt = 2; this.wob = 1; break;
      case 'press': audio.fx('press'); haptics.play('press'); A.bump['f' + e.floor] = 1; break;
      case 'reopen': audio.fx('dooropen'); haptics.play('press'); A.bump['f' + this.sim.floor] = 1; break;
      case 'same': audio.fx('ding'); break;
      case 'doorclose': audio.fx('doorclose'); break;
      case 'go': haptics.play('tick'); this.jolt = -.8; break;
      case 'tick': audio.fx('tick'); haptics.play('tick', .4); break;
      case 'arrive': audio.fx('ding', e.dede ? -5 : 0); audio.fx('dooropen'); haptics.play('arrive'); this.jolt = .9; if (e.dede) for (const x of this.actors.values()) if (x.k === 'rifat' && x.mode === 'cabin') { x.press = 1; audio.babble('dede', .3, 2); } break;
      case 'drift': a.ox -= 0; { const [bx] = this.base(a); a.ox = a.x - bx; a.gl = 'walk'; } break;
      case 'harmony': audio.fx('harmony', e.combo); haptics.play('harmony'); A.bump.combo = 1; this.glow = 1; if (e.full) A.float(195, this.cabY + 58, 'Tam kabin!', '#ffe27a', 30); A.puff(195, this.cabY + 30, 14, { col: ['#ffe27a', '#ff8a5c', '#8fe0d0'], v: 190, r: 3.4 }); break;
      case 'deliver': {
        a.mode = 'exit'; a.et = -.13 * e.order; a.dir = a.x < 195 ? -1 : 1; a.sx = a.x; a.sy = a.y; a.p.floor = this.sim.floor; const x = a.x, y = a.y - 90; a.tip = () => { A.float(x, y, '+' + e.tip, e.loved ? '#ffb3c0' : '#ffe27a', e.tip > 30 ? 32 : 26); A.fly(x, y + 20, 34, A.st + 24, clamp(round(e.tip / 6), 2, 9)); audio.fx('coin', e.combo); haptics.play('coin', min(1, .4 + e.tip / 60)); audio.babble(V(e.p.k), .9, 2); if (e.loved) { A.puff(x, y + 30, 5, { k: 'heart', v: 110, g: -60, r: 5, l: 1 }); audio.fx('love'); haptics.play('love'); } A.bump.combo = 1; }; break; }
      case 'kelle': { const h = this.spawnActor(e.p); h.mode = 'cabin'; h.gl = 'snap'; h.oy = -60; A.float(this.base(h)[0], this.cabY + this.cabH - 90, '!', '#ffe27a', 34); audio.fx('puff'); break; }
      case 'impatient': audio.fx('warn'); haptics.play('warn', .5); audio.babble(V(e.p.k), -.8, 3); break;
      case 'quit': case 'storm': { a.mode = 'exit'; a.angry = 1; a.et = 0; a.dir = a.x < 195 ? -1 : 1; a.sx = a.x; a.sy = a.y; a.fromHall = e.type === 'quit'; a.p.floor = e.p.floor; audio.fx('quit'); haptics.play('nope'); audio.babble(V(e.p.k), -1, 4); break; }
      case 'furious': audio.babble(V(e.p.k), -1, 4); A.puff(a.x, a.y - 120, 6, { k: 'smoke', col: '#4a3550', g: -120, v: 50, r: 6 }); break;
      case 'combolost': this.asama = 0; A.float(330, A.st + 62, 'x1', '#ff8a6a', 22); break;
      case 'demlendi': audio.fx('demlendi'); haptics.play('coin', .8); A.bump.cay = 1.6; break;
      case 'cay': audio.fx('cay'); haptics.play('harmony'); A.bump.cay = 1; this.cayT = .8; e.ps.forEach((p, i) => { const x = this.actor(p); if (x) x.cay = 1.9 + i * .06; }); break;
      case 'chaos': this.chaos(e); break;
      case 'timebonus': A.float(195, this.cabY + 90, '+' + e.tip, '#ffe27a', 38); break;
      case 'over': this.finT = .001; this.drop(true); audio.speed(0); audio.fx('end'); haptics.play('arrive'); break;
    }
  }
  chaos(e) {
    const A = this.app; this.chaosT = 1.5; this.chaosWhy = e.why; A.shake = 1; this.drop(true); audio.fx('chaos'); audio.fx(e.why); haptics.play('chaos'); const cx = e.b ? (this.actor(e.a).x + this.actor(e.b).x) / 2 : this.actor(e.a).x, cy = this.cabY + this.cabH * .55;
    A.float(195, this.cabY + 66, 'Kaos!', '#ff6a4a', 46);
    for (const a of this.actors.values()) if (a.mode === 'cabin') { const [bx, by] = this.base(a); a.ox = a.x - bx + (random() - .5) * 90; a.oy = a.y - by - 30 - random() * 70; a.vr = (random() - .5) * 16; a.gl = 'fall'; a.fear = 1; }
    A.puff(cx, cy, 26, { k: 'smoke', col: ['#fbeed2', '#e8c79a', '#c78d6a'], v: 150, g: -30, r: 17, l: 1 });
    if (e.why === 'balik') for (let i = 0; i < 4; i++) this.fishes.push({ t: 0, ph: random() * 6, y: cy - 20 - random() * 60, d: i % 2 ? 1 : -1 });
    if (e.why === 'patladi') { A.puff(cx, cy - 70, 30, { k: 'scrap', col: ['#cf2f3a', '#efa92e', '#6d3a78'], v: 330, r: 7, l: 1.2 }); const o = e.a.k === 'ozan' ? e.a : e.b; const oa = this.actor(o); if (oa) oa.popped = 4; }
    if (e.why === 'uyandi') A.puff(cx, cy - 40, 12, { k: 'note', col: ['#efa92e', '#cf2f3a', '#1f8f8a'], v: 230, r: 6, l: 1.2 });
    if (e.why === 'ayna' || e.why === 'korku') for (let i = 0; i < 6; i++) this.fishes.push({ bat: 1, t: -i * .05, ph: random() * 6, y: cy - random() * 90, d: random() < .5 ? 1 : -1, pale: e.why === 'korku' });
  }
  // ---- dongu ----
  update(dt) {
    const A = this.app, s = this.sim; this.phT += dt; if (this.paused) return;
    if (this.phase === 'intro' && !this.cards.length && this.phT > (this.endless ? 1.5 : 2.1) && dt) this.start();
    if (this.phase === 'play' && !s.over && dt) { s.step(dt); for (const e of s.drain()) this.on(e); if (this.held && this.held.p.where === 'gone') { this.held = null; s.dragging = null; } }
    if (s.over && !this.res) { this.finT += dt; if (this.finT > 1.5) this.finish(); }
    if (this.res) this.res.t += dt;
    this.idle += dt; this.chaosT = max(0, this.chaosT - dt); this.glow = max(0, (this.glow || 0) - dt * 1.4); this.wob = max(0, (this.wob || 0) - dt * 2); this.jolt = lerp(this.jolt, 0, min(1, dt * 9)); this.weightV = lerp(this.weightV, s.weight() / s.cap, min(1, dt * 8));
    this.swayV += (-this.sway * 60 - this.swayV * 5 + (this.lastVel - s.vel || 0) * 1.1 / max(dt, .001) * .02) * dt; this.sway += this.swayV * dt; this.lastVel = s.vel;
    if (this.phase === 'play' && !s.over) { audio.speed(abs(s.vel)); audio.heat = clamp(s.combo / 9 + (s.time < 15 ? .35 : 0)); audio.rush = s.time < 12 && !s.cfg.tut ? 1.16 : 1; const sec = Math.ceil(s.time); if (sec !== this.lastSec) { this.lastSec = sec; if (sec <= 10 && sec > 0) { audio.fx('clock', sec % 2); haptics.play('tick', .7); } } }
    const cur = s.over || this.chaosT > 0 ? (.45 + random() * .5) : s.time < 10 ? .72 + sin(A.t * 17) * .12 : 1; this.light = lerp(this.light, s.over ? .25 : cur, min(1, dt * 14));
    if (this.phase === 'play' && !this.endless) while (this.goalsHit < 3 && s.tips >= s.cfg.goals[this.goalsHit]) { this.goalsHit++; A.bump.goal = 1; audio.fx('star', this.goalsHit); haptics.play('star'); A.puff(this.goalsHit * 30 - 6, A.st + 58, 10, { v: 90, r: 3 }); }
    const as = s.combo >= 15 ? 3 : s.combo >= 10 ? 2 : s.combo >= 5 ? 1 : 0; if (as > this.asama && this.phase === 'play') { A.float(195, this.cabY + this.cabH * .34, ['Güzel!', 'Harika!', 'Şahane!'][as - 1], ['#8fe0d0', '#ffe27a', '#ff9a6a'][as - 1], 34 + as * 5); A.puff(195, this.cabY + 40, 14 + as * 10, { k: 'scrap', col: ['#ffe27a', '#ff8a5c', '#8fe0d0', '#d98ac0'], v: 240, r: 4.4, l: 1.3 }); audio.fx('star', as - 1); haptics.play('star'); } this.asama = as; this.senlik = lerp(this.senlik, clamp((s.combo - 3) / 9), min(1, dt * 3)); this.cayT = max(0, (this.cayT || 0) - dt);
    this.relate(); for (const a of this.actors.values()) this.tick(a, dt); for (const f of this.fishes) f.t += dt; this.fishes = this.fishes.filter(f => f.t < 1.5);
    this.arrange();
  }
  start() { this.phase = 'play'; this.phT = 0; audio.fx('dooropen'); for (const k of this.news) this.app.save.met[k] = this.app.save.hint[k] = 1; this.app.store(); }
  relate() { // onizleme dahil iliskiler
    const s = this.sim, h = this.held; let map = null; for (const a of this.actors.values()) a.pslot = null;
    if (h && h.drop != null) { map = s.layout(h.p, h.drop); if (map) for (const [p, sl] of map) if (p !== h.p) { const a = this.actor(p); if (a && sl !== p.slot) a.pslot = sl; } }
    this.preview = map; this.rel = map ? s.relations(map) : h && h.p.where === 'cabin' ? s.relations(new Map(s.inCabin().filter(p => p !== h.p).map(p => [p, p.slot]))) : s.relations();
    for (const a of this.actors.values()) { a.bad = 0; a.good = 0; a.mate = null; }
    for (const b of this.rel.bad) for (const [p, q] of [[b.a, b.b], [b.b, b.a]]) { const a = p && this.actor(p); if (a) { a.bad = 1; a.mate = q; } }
    for (const g of this.rel.good) for (const [p, q] of [[g.a, g.b], [g.b, g.a]]) { const a = this.actor(p); if (a) { a.good = 1; a.mate ??= q; } }
    for (const w of this.rel.wet) { const a = this.actor(w.p); if (a) a.wet = .3; }
  }
  tick(a, dt) {
    const s = this.sim, p = a.p; a.t = this.app.t + a.seed; a.bt -= dt; if (a.bt < 0) { a.blink = 1; a.bt = 1.6 + random() * 3.4; } a.blink = max(0, a.blink - dt * 8); a.sq = max(0, a.sq - dt * 4); if (a.cay) a.cay = max(0, a.cay - dt); a.wet = max(0, (a.wet || 0) - dt); if (a.popped) a.popped = max(0, a.popped - dt); if (a.press) a.press = max(0, a.press - dt * .9);
    const target = a.good ? 1 : a.bad ? -.9 : lerp(-1, .8, clamp(p.patience * 1.5)), scare = a.bad && !['sabri', 'nermin', 'hilmi', 'defne'].includes(a.k) || this.chaosT > 0 && a.mode === 'cabin' ? 1 : 0; a.mood = lerp(a.mood, a.angry ? -1 : a.mode === 'exit' ? 1 : target, min(1, dt * 7)); a.fear = lerp(a.fear, scare, min(1, dt * 9));
    let walking = 0;
    if (a === this.held?.a) {
      const h = this.held; h.vx = lerp(h.vx, (h.fx - h.lx) / max(dt, .001), .3); h.lx = h.fx; a.swayV = ((a.swayV || 0) + (-(a.sw || 0) * 130 - h.vx * .055 * 10) * dt) * .93; a.sw = clamp((a.sw || 0) + a.swayV * dt, -.55, .55); const sc = max(this.sc, this.hsc) * 1.06, q = min(1, dt * 26); a.x = lerp(a.x, h.fx - h.gx, q); a.y = lerp(a.y, h.fy - h.gy - 22, q); a.sc = lerp(a.sc, sc, .3); a.rot = a.sw; a.ox = a.oy = 0;
    } else if (a.mode === 'exit') {
      a.et += dt; if (a.et < 0) { const [, by] = [0, a.sy]; a.x = a.sx; a.y = by; return; } if (a.tip) { a.tip(); a.tip = null; }
      const fy = this.hallY + this.hallH - 27 + (s.pos - p.floor) * this.hallH, q = a.fromHall ? 1 : clamp(a.et / .34); a.y = lerp(a.sy, fy, q * q) - sin(q * PI) * 26; if (a.fromHall) a.y = fy; const w = max(0, a.et - (a.fromHall ? 0 : .28)); a.x = a.sx + a.dir * w * (a.angry ? 330 : 250) * (a.k === 'cino' ? 1.5 : a.k === 'rifat' ? .75 : 1); a.sc = lerp(a.sc, this.hsc, .2); a.rot = 0; a.face = a.dir; walking = w > 0; if (a.x < -170 || a.x > 560) this.actors.delete(p.id);
    } else {
      const [bx, by, sc] = this.base(a); if (a.gl === 'walk') { const v = (a.k === 'cino' ? 420 : a.k === 'rifat' ? 170 : 230) * dt; if (abs(a.ox) > v) { a.ox -= Math.sign(a.ox) * v; walking = 1; a.face = a.ox < 0 ? 1 : -1; } else a.ox = 0; a.oy = lerp(a.oy, 0, min(1, dt * 16)); }
      else if (a.gl === 'fall') { a.vy = (a.vy || -120) + 900 * dt; a.oy += a.vy * dt; if (a.oy > 0) { a.oy = 0; a.vy *= -.35; if (abs(a.vy) < 40) { a.vy = 0; if (abs(a.ox) < 2) a.gl = 'snap'; } } a.ox = lerp(a.ox, 0, min(1, dt * 5)); a.rot += a.vr * dt; a.vr *= .97; if (this.chaosT < .7) a.rot = lerp(a.rot, 0, min(1, dt * 10)); }
      else { const q = min(1, dt * 17); a.ox = lerp(a.ox, 0, q); a.oy = lerp(a.oy, 0, q); a.rot = lerp(a.rot, 0, q); if (abs(a.ox) + abs(a.oy) < .5) { a.ox = a.oy = 0; if (a.mode === 'hall') a.gl = 'walk'; } }
      a.x = bx + a.ox; a.y = by + a.oy; a.sc = lerp(a.sc, sc, min(1, dt * 14));
      if (!walking && !(this.chaosT > 0)) { const m = a.mate && this.actor(a.mate); a.face = m ? (m.x > a.x ? 1 : -1) : a.mode === 'cabin' ? (a.k === 'nizam' || p.slot === 0 ? 1 : p.slot + s.w(p) === s.slots ? -1 : p.id % 3 ? 1 : -1) : p.id % 2 ? 1 : -1; if (a.k === 'piyano') a.face = 1; }
    }
    a.walk = walking ? (a.walk || .01) + dt * (a.k === 'cino' ? 19 : a.k === 'rifat' ? 8 : 12) : 0; a.flip += clamp(a.face - a.flip, -dt * 11, dt * 11);
  }
  // ---- cizim ----
  drawActor(c, a, ince) {
    if (a.x < -170 || a.x > 560) return; const lift = a === this.held?.a, t = a.t, sq = a.sq * .16 * sin(a.sq * 9), sc = a.sc, moving = abs(this.sim.vel) > .1 && a.mode === 'cabin';
    if (!lift && !ince && !PUPPETS[a.k].ghost) { const w = this.size(a.k) * .5 * sc; c.save(); c.translate(a.x, a.y + 1); c.scale(1, .16); glow(c, 0, 0, w * 1.35, '34,4,30', .8); c.restore(); }
    c.save(); c.translate(a.x, a.y); if (lift) { c.translate(0, -120 * sc); c.rotate(a.rot); c.translate(0, 120 * sc); } else if (a.rot) { c.translate(0, -70 * sc); c.rotate(a.rot); c.translate(0, 70 * sc); }
    const f = abs(a.flip) < .12 ? .12 * (a.flip < 0 ? -1 : 1) : a.flip; c.scale(sc * f * (1 + sq), sc * (1 - sq));
    const h = this.held, look = h && h.a !== a ? clamp((h.a.x - a.x) / 120, -1, 1) * Math.sign(f) : 0;
    drawPuppet(this.app.rig, c, a.k, { t, mood: a.mood, fear: a.fear, blink: a.blink > .5 ? 1 : 0, gx: look, gy: lift ? .7 : h ? -.3 : 0, patience: a.p.patience, talk: 0, walk: a.walk || (lift ? t * 9 : 0), sway: (lift ? -a.rot : this.sway) * Math.sign(f), play: a.k === 'piyano' ? (moving ? 1 : .15) : moving ? 1 : .35, press: a.press ? 1 : 0, awake: a.bad && a.k === 'pakize' ? 1 : 0, cat: a.bad && a.k === 'sabri' ? 1 : 0, happy: a.good, boo: a.bad ? 1 : 0, lost: a.mode === 'exit', popped: a.popped > 0 }); c.restore();
    if (a.wet > 0 && !lift && !ince) for (let i = 0; i < 2; i++) { const q = (t * 1.6 + i * .5) % 1; c.globalAlpha = 1 - q; if (this.sim.inCabin().some(p => p.k === 'yagmur')) icon.drop(c, a.x - 14 + i * 28, a.y - 120 * sc + q * 60, 6); else icon.note(c, a.x - 14 + i * 28, a.y - 110 * sc - q * 26, 11, '#cf2f3a'); c.globalAlpha = 1; }
  }
  balon(c, a) { // sabri biten: titreyen saatli balon; cay icen: bardak
    if (a.mode === 'exit' || this.phase !== 'play') return; const t = this.app.t, y = a.y - min(a.k === 'piyano' ? 168 : 156, PUPPETS[a.k].h) * a.sc - (a.k === 'sabri' ? 14 + 52 * a.sc : 14);
    if (a.cay > 0) { const q = a.cay > 1.7 ? (1.9 - min(1.9, a.cay)) / .2 : min(1, a.cay / .3); icon.tea(c, a.x, y + sin(t * 5 + a.seed) * 2, 15 * q, clamp(a.cay / 1.9) * .99, t); return; }
    const p = a.p.patience; if (p >= .3 || this.sim.over) return; const son = p < .12, X = a.x + sin(t * (son ? 46 : 30)) * (son ? 1.8 : .9), q = 1 + sin(t * 8) * .05; c.save(); c.translate(X, y); c.scale(q, q); c.beginPath(); c.moveTo(-5, 10); c.lineTo(0, 19); c.lineTo(5, 10); c.closePath(); c.fillStyle = son ? '#ff5a3c' : '#fff3d4'; c.strokeStyle = INK; c.lineWidth = 2.2; c.stroke(); circle(c, 0, 0, 13); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-5, 10); c.lineTo(0, 19); c.lineTo(5, 10); c.fill();
    circle(c, 0, 0, 8.4); c.fillStyle = '#fff'; c.fill(); c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 8.4, -PI / 2, -PI / 2 + TAU * max(.04, p / .3)); c.closePath(); c.fillStyle = son ? '#c4202f' : '#f0932b'; c.fill(); circle(c, 0, 0, 8.4); c.lineWidth = 1.6; c.stroke(); c.restore();
  }
  drawPlate(c, a) { if (a.mode === 'exit' || a.k === 'hayali') return; const p = a.p, glow = this.sim.open && p.where === 'cabin'; plate(c, a.x + (a.k === 'piyano' ? -4 : 0), a.y + 12, 13, floorLabel(this.sim.floors[p.to]), p.patience, this.app.t, glow); }
  draw(c) {
    const A = this.app, s = this.sim, { W, H } = A, t = A.t, z = this.cfg.z, { cabX, cabW, cabH, hallY, hallH } = this; const cabY = this.cabY + clamp(this.jolt, -2, 2) * 4 + (this.wob ? sin(t * 50) * this.wob * 3 : 0) + (abs(s.vel) > .2 ? sin(t * 31) * .5 : 0);
    A.stage.shaft(c, 0, 0, W, hallY, s.pos, z);
    if (this.phase === 'intro') { const f = s.floors.findIndex((n, i) => !(this.isinan ??= new Set()).has(i)); if (f >= 0) { this.isinan.add(f); A.stage.hall(z, s.floors[f], f, W, hallH); } } // katlar girerken teker teker boyanir, oyunda takilma olmaz
    const vg = c.createLinearGradient(0, 0, 0, this.cabY); vg.addColorStop(0, 'rgba(18,8,24,.92)'); vg.addColorStop(1, 'rgba(18,8,24,.25)'); c.fillStyle = vg; c.fillRect(0, 0, W, this.cabY);
    // halatlar
    c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(188, 0); c.lineTo(188, cabY - 30); c.moveTo(202, 0); c.lineTo(202, cabY - 30); c.stroke();
    // kabin
    const d = A.save.decor; A.stage.cabinBack(c, cabX, cabY, cabW, cabH, d, this.light); c.save(); c.beginPath(); c.rect(cabX, cabY, cabW, cabH); c.clip();
    if (this.glow > 0) { c.fillStyle = `rgba(255,250,200,${this.glow * .5})`; c.fillRect(cabX, cabY, cabW, cabH); }
    A.stage.lamp(c, d.lamba, 195, cabY + 12, t, this.sway * 1.3, this.light); A.stage.charm(c, d.biblo, cabX + 34, cabY + 10, t, this.sway); A.stage.sacak(c, cabX, cabY, cabW, cabH);
    const h = this.held, cab = [...this.actors.values()].filter(a => a.mode === 'cabin' && a !== h?.a);
    // hedef yer isareti
    if (h && h.drop != null) { const ok = !!this.preview, w = s.w(h.p) * this.slotW, sl = this.preview ? this.preview.get(h.p) : clamp(h.drop, 0, s.slots - s.w(h.p)); c.fillStyle = ok ? 'rgba(255,255,235,.55)' : 'rgba(210,40,40,.4)'; rr(c, cabX + sl * this.slotW + 3, cabY + 28, w - 6, cabH - 36, 12); c.fill(); c.setLineDash([6, 6]); c.lineDashOffset = -t * 24; c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); c.setLineDash([]); }
    if (h && h.drop == null && h.p.where === 'hall' && s.state === 'open') for (let i = 0; i < s.slots; i++) { if (cab.some(a => i >= a.p.slot && i < a.p.slot + s.w(a.p))) continue; rr(c, cabX + i * this.slotW + 5, cabY + 30, this.slotW - 10, cabH - 40, 12); c.strokeStyle = `rgba(80,20,40,${.35 + sin(t * 5) * .15})`; c.setLineDash([6, 7]); c.lineWidth = 2; c.stroke(); c.setLineDash([]); }
    const hot = this.rel.bad.find(b => b.why === 'ayna'); if (this.cfg.mirror) { A.stage.mirror(c, cabX + cabW, cabY, cabH, !!hot, t); if (hot) { const a = this.actor(hot.a); if (a) { c.strokeStyle = 'rgba(226,50,47,.8)'; c.setLineDash([6, 7]); c.lineDashOffset = -t * 40; c.lineWidth = 3; c.beginPath(); c.moveTo(cabX + cabW - 16, cabY + cabH * .46); c.lineTo(a.x + 14, a.y - 130 * a.sc); c.stroke(); c.setLineDash([]); } } }
    c.save(); c.translate(195, cabY); c.rotate(this.sway * .5); beam(c, 0, 42, cabH - 16, .8 * this.light, t); c.restore();
    const golgeli = cab.filter(a => !KINDS[a.k].ghost); if (golgeli.length) golgeK.cast(c, cabX, cabY, cabW, cabH, 195, cabY + 20, 1.05, '#4a0f30', .42 * this.light, l => { for (const a of golgeli) this.drawActor(l, a, true); });
    c.save(); c.translate(0, cabY - this.cabY); for (const a of cab.sort((x, y) => (KINDS[x.k].ghost ? 1 : 0) - (KINDS[y.k].ghost ? 1 : 0))) this.drawActor(c, a); c.restore();
    c.save(); c.translate(195, cabY); c.rotate(this.sway * .5); beam(c, 0, 42, cabH - 16, .2 * this.light, t); c.restore(); motes(c, cabX, cabY + 20, cabW, cabH - 50, t, .8 * this.light);
    c.save(); c.translate(0, cabY - this.cabY); for (const a of cab) { this.drawPlate(c, a); this.balon(c, a); } c.restore();
    for (const f of this.fishes) if (f.t > 0) { c.save(); const q = f.t / 1.5; c.translate(195 + f.d * sin(q * 7 + f.ph) * 130, f.y + cos(q * 13 + f.ph) * 34); c.rotate(sin(f.t * 16) * .8 + 1.3); c.globalAlpha = q > .7 ? (1 - q) / .3 : 1; if (f.bat) { c.rotate(-1.3); const w = 10 + abs(sin(f.t * 26)) * 12; c.beginPath(); c.moveTo(0, 5); c.quadraticCurveTo(-w * .6, -3, -w, -8); c.quadraticCurveTo(-w * .7, 3, -w * .3, 3); c.lineTo(0, -4); c.lineTo(w * .3, 3); c.quadraticCurveTo(w * .7, 3, w, -8); c.quadraticCurveTo(w * .6, -3, 0, 5); c.fillStyle = f.pale ? '#eefaf0' : '#2b2350'; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.6; c.stroke(); } else { A.rig.use(c, 'muzeyyen'); A.rig.p('fish', 0, 16); } c.restore(); }
    c.restore();
    if (this.phase !== 'intro' || !this.cards.length) A.stage.gate(c, cabX, cabY, cabW, cabH, this.phase === 'intro' ? 0 : s.door);
    A.stage.cabinFrame(c, cabX, cabY, cabW, cabH, z); this.relMarks(c, cabY - this.cabY); if (this.senlik > .02) this.isiklar(c, cabY);
    if (this.cayT > 0) glow(c, 195, cabY + cabH, 260 * (1.2 - this.cayT), '255,150,80', this.cayT);
    // koridorlar
    c.save(); c.beginPath(); c.rect(0, hallY, W, hallH); c.clip(); const lo = Math.floor(s.pos), fr = [lo, lo + 1]; for (const i of fr) { const y = hallY + (s.pos - i) * hallH; if (y >= hallY + hallH || y <= hallY - hallH) continue; if (i >= 0 && i < s.floors.length) c.drawImage(A.stage.hall(z, s.floors[i], i, W, hallH), 0, y, W, hallH); else { c.fillStyle = '#1b0f22'; c.fillRect(0, y, W, hallH); } }
    const hall = [...this.actors.values()].filter(a => a.mode === 'hall' && a !== h?.a && abs(a.p.floor - s.pos) < 1.2); const hg = hall.filter(a => !KINDS[a.k].ghost); if (hg.length) golgeS.cast(c, 0, hallY, W, hallH, 195, hallY + hallH * .2, 1.045, '#1e0630', .4, l => { for (const a of hg) this.drawActor(l, a, true); }); for (const a of hall) this.drawActor(c, a); for (const a of hall) { this.drawPlate(c, a); this.balon(c, a); } c.restore();
    const dim = c.createLinearGradient(0, hallY, 0, hallY + 22); dim.addColorStop(0, 'rgba(20,5,25,.6)'); dim.addColorStop(1, 'rgba(20,5,25,0)'); c.fillStyle = dim; c.fillRect(0, hallY, W, 22);
    vignette(c, W, this.panY, .62);
    // yanlar
    const tf = this.endless ? min(1, s.time / 75) : s.time / s.cfg.time; A.stage.candle(c, 10.5, this.cabY + 30, this.cabY + cabH - 4, tf, t, s.time < 12); if (this.weightV > 0 || 1) A.stage.counter(c, W - 10.5, this.cabY + 4, this.cabY + cabH, this.weightV, t);
    c.save(); c.beginPath(); c.rect(0, 0, W, this.panY); c.clip(); for (const a of this.actors.values()) if (a.mode === 'exit') { this.drawActor(c, a); if (a.angry) { c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 26; i++) c.lineTo(a.x + cos(i * 1.1 + t * 6) * (6 + i * .7), a.y - 165 * a.sc + sin(i * 1.4) * 9); c.stroke(); } } c.restore();
    this.panel(c); this.hud(c); if (this.cfg.tut && this.phase === 'play') this.hints(c);
    if (h) { const a = h.a; c.strokeStyle = INK; c.lineWidth = 5; c.lineCap = 'round'; const bx = a.x - 2, by = a.y - 88 * a.sc, ex = lerp(h.fx, 195, .25), ey = H + 20; c.beginPath(); c.moveTo(bx, by); c.lineTo(ex, ey); c.stroke(); c.strokeStyle = GOLD; c.lineWidth = 2.2; c.stroke(); this.drawActor(c, a); this.drawPlate(c, a); }
    void H;
  }
  isiklar(c, y) { // kombo buyudukce cercevenin ampulleri yanar, sirayla kosar
    const t = this.app.t, { cabX: x, cabW: w, cabH: h } = this, q = this.senlik, R = 15 + q * 8, hiz = 5 + q * 7, yak = (i, X, Y) => { const v = .35 + .65 * max(0, sin(t * hiz - i * .9)); glow(c, X, Y, R, i % 2 ? '255,214,110' : '255,120,80', q * v); c.globalAlpha = min(1, q * 1.6); circle(c, X, Y, 3.6); c.fillStyle = v > .6 ? '#fffbe0' : i % 2 ? '#e9a23a' : '#d8553a'; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.3; c.stroke(); c.globalAlpha = 1; };
    let i = 0; for (let k = 1; k < 10; k++) yak(i++, x - 7, y + h - k * h / 10); for (let k = 0; k < 9; k++) if (k < 3 || k > 5) yak(i++, x + 12 + k * (w - 24) / 8, y - 7); for (let k = 1; k < 10; k++) yak(i++, x + w + 7, y + k * h / 10);
  }
  relMarks(c, dy) {
    const t = this.app.t, h = this.held, pos = p => { const a = this.actor(p); if (a === h?.a && this.preview) return this.cabX + (this.preview.get(p) + this.sim.w(p) / 2) * this.slotW; return a ? a.x : 195; }, y = this.cabY + this.cabH * .2 + dy, tl = this.sim.tensionLevel();
    for (const g of this.rel.good) icon.heart(c, (pos(g.a) + pos(g.b)) / 2, y, 13 + sin(t * 6) * 1.6);
    if (this.chaosT > 0) return; for (const b of this.rel.bad) { const x = b.b ? (pos(b.a) + pos(b.b)) / 2 : (pos(b.a) + this.cabX + this.cabW) / 2 + 4; const q = 15 + sin(t * 12) * 1.5 + tl * 13; icon.burst(c, x + (random() - .5) * tl * 5, y, q, t); }
  }
  dugmeler() { const n = this.sim.open.length, yer = this.cfg.cay ? 64 : 0, W = this.app.W, bw = min(74, (W - 12 - yer) / n); return { bw, x0: (W - yer) / 2 - bw * n / 2 }; }
  cayOcagi(c, y) {
    const A = this.app, s = this.sim, t = A.t, hazir = s.cay >= 1; c.strokeStyle = 'rgba(233,176,74,.35)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(A.W - 65, y + 40); c.lineTo(A.W - 65, y + 100); c.stroke();
    A.btn('cay', A.W - 63, y + 11, 60, 92, () => { if (this.phase !== 'play' || this.paused || this.res || this.held) return; this.idle = 0; if (s.cayDagit()) { A.save.hint.cay = 1; for (const e of s.drain()) this.on(e); } else { audio.fx('slot'); haptics.play('tick'); } }, (c, w) => {
      const cx = w / 2, cy = 60, r = 25; if (hazir) glow(c, cx, cy, 52 + sin(t * 5) * 4, '255,150,70', .9); circle(c, cx, cy + 3, r); c.fillStyle = 'rgba(10,0,14,.7)'; c.fill(); circle(c, cx, cy, r); c.fillStyle = hazir ? '#1f8f8a' : '#4a2a55'; c.fill(); A.sheen(c, cy * 2, .8); c.strokeStyle = INK; c.lineWidth = 2.6; c.stroke();
      c.beginPath(); c.arc(cx, cy, r - 3.4, -PI / 2, -PI / 2 + TAU * max(.001, s.cay)); c.strokeStyle = hazir ? '#ffe27a' : GOLD; c.lineWidth = 3; c.stroke(); icon.tea(c, cx, cy - 1, hazir ? 15 + sin(t * 5) * .8 : 13.5, s.cay, t);
    }, { now: true });
    if (hazir && !A.save.hint.cay && this.phase === 'play' && !s.over && !this.held) { const q = (t * 1.1) % 1; icon.hand(c, A.W - 31, y + 78 + (q < .3 ? 10 - q * 33 : 0), 40, q > .3 ? (q - .3) / .7 : 0); }
  }
  panel(c) {
    const A = this.app, s = this.sim, { W } = A, y = this.panY, n = s.open.length, t = A.t; A.stage.panel(c, W, y, A.H - y); if (this.cfg.cay) this.cayOcagi(c, y);
    const { bw, x0 } = this.dugmeler(), dest = new Set(s.inCabin().map(p => p.to)), H = 92; if (this.held && this.held.p) dest.add(this.held.p.to);
    s.open.forEach((f, i) => { const x = x0 + i * bw, by = y + 11, here = s.state === 'open' && s.floor === f, lit = dest.has(f), wait = [...this.actors.values()].filter(a => a.mode === 'hall' && a.p.floor === f && a !== this.held?.a);
      A.btn('f' + f, x, by, bw, H, () => { if (this.phase === 'play' && !this.paused && !this.res && !this.held) { this.idle = 0; s.tapFloor(f); for (const e of s.drain()) this.on(e); } }, (c, w) => { const cx = w / 2, cy = 62, r = min(27, w * .43);
        if (lit) glow(c, cx, cy, r * 2.1, '255,190,70', .8 + sin(t * 6) * .2);
        A.stage.button(c, cx, cy, r, s.target === f ? 'hedef' : lit ? 'yanik' : here ? 'burada' : 'bos'); c.strokeStyle = INK; c.lineWidth = 2; const L = floorLabel(s.floors[f]); text(c, L, cx, cy + 2, L.length > 1 ? r * .95 : r * 1.2, INK);
        if (here) { c.fillStyle = GOLD; c.beginPath(); c.moveTo(cx - 6, cy + r + 2); c.lineTo(cx + 6, cy + r + 2); c.lineTo(cx, cy + r - 5); c.fill(); c.stroke(); }
        if (!here) wait.slice(0, 3).forEach((a, j, l) => { const hx = cx + (j - (l.length - 1) / 2) * min(19, (w - 28) / max(1, l.length - 1)), hy = 17, pt = a.p.patience, k = pt < .3 ? sin(t * 40) * 1.4 : 0; circle(c, hx + k, hy, 13); c.fillStyle = '#ffe0a0'; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.6; c.stroke(); c.save(); circle(c, hx + k, hy, 12); c.clip(); A.head(c, a.k, hx + k - 1.5, hy + 5, a.k === 'piyano' ? .34 : .43, { mood: a.mood }); c.restore(); c.beginPath(); c.arc(hx + k, hy, 13, -PI / 2, -PI / 2 + TAU * max(.01, pt)); c.strokeStyle = pt > .6 ? '#6fc05a' : pt > .3 ? '#f2b632' : '#ff4a34'; c.lineWidth = 3.4; c.stroke(); });
      }, { now: true }); });
  }
  hud(c) {
    const A = this.app, s = this.sim, t = A.t, y = A.st, W = A.W; this.shownTips += (s.tips - this.shownTips) * .16; if (abs(s.tips - this.shownTips) < .6) this.shownTips = s.tips;
    const b = 1 + (A.bump.tips || 0) * .18; c.save(); c.translate(24, y + 20); c.scale(b, b); icon.coin(c, 0, 0, 13); c.restore(); text(c, String(round(this.shownTips)), 44, y + 22, 30, KREM, { a: 'left', st: INK, lw: 5 });
    if (!this.endless) s.cfg.goals.forEach((g, i) => { const x = 24 + i * 30, on = s.tips >= g, prev = i ? s.cfg.goals[i - 1] : 0, q = clamp((s.tips - prev) / (g - prev)); icon.lamp(c, x, y + 55, 17, on, t + i, q); }); else text(c, T('rekor') + ' ' + (A.save.best || 0), 14, y + 52, 15, GOLD, { a: 'left' });
    A.btn('pause', W - 48, y + 2, 42, 40, () => { if (this.phase === 'play' && !s.over) { A.click(); this.paused = true; audio.speed(0); audio.muffle(1); } }, (c, w, h) => { A.tag(c, w - 4, h - 4, '#5b2338', { dots: false, r: 12 }); icon.pause(c, (w - 4) / 2, (h - 4) / 2, 15); });
    if (s.combo > 0) { const q = 1 + (A.bump.combo || 0) * .3, hot = clamp(s.combo / 12); c.save(); c.translate(W - 82, y + 24); c.scale(q, q); c.rotate(-.07); for (let i = 0; i < 3 + hot * 5; i++) { const f = (t * 1.5 + i * .23) % 1; c.globalAlpha = (1 - f) * hot; circle(c, -20 + i * 6, 6 - f * 30, 5 * (1 - f)); c.fillStyle = '#ff8a2c'; c.fill(); } c.globalAlpha = 1; text(c, 'x' + ondalik(s.mult()), 0, 0, 27 + hot * 5, hot > .6 ? '#ffe27a' : '#ffb84d', { st: INK, lw: 6 }); c.restore(); const n = min(15, s.combo); for (let i = 0; i < 5; i++) { circle(c, W - 104 + i * 11, y + 48, 3.4); c.fillStyle = n >= 15 || i < n % 5 ? '#ffcf4d' : 'rgba(255,220,150,.22)'; c.fill(); } }
    // yarim ay kat gostergesi
    const cx = 195, cy = this.cabY - 20, R = 41, n = s.open.length; c.beginPath(); c.arc(cx, cy, R, PI, 0); c.closePath(); c.fillStyle = '#ffe3a0'; c.fill(); c.strokeStyle = INK; c.lineWidth = 3.4; c.stroke(); c.beginPath(); c.arc(cx, cy, R + 5, PI, 0); c.strokeStyle = GOLD2; c.lineWidth = 3; c.stroke(); const first = s.open[0], last = s.open[n - 1], ang = f => PI + PI * (.09 + .82 * (f - first) / (last - first)); for (const f of s.open) { const a = ang(f); text(c, floorLabel(s.floors[f]), cx + cos(a) * (R - 10), cy + sin(a) * (R - 10) + 1, 11.5, INK); } const a = ang(s.pos); c.beginPath(); c.moveTo(cx, cy - 2); c.lineTo(cx + cos(a) * (R - 18), cy + sin(a) * (R - 18)); c.strokeStyle = '#c4202f'; c.lineWidth = 3.6; c.lineCap = 'round'; c.stroke(); circle(c, cx, cy - 2, 5); c.fillStyle = GOLD; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
    if (s.time < 11 && !s.over && this.phase === 'play') { const q = s.time % 1; c.save(); c.globalAlpha = .25 + q * .5; text(c, String(Math.ceil(s.time)), 195, this.cabY + this.cabH * .42, 90 + q * 40, '#e2322f', { st: '#fff0c4', lw: 7 }); c.restore(); }
  }
  hints(c) { // hayalet el: yazisiz ogretim
    const s = this.sim, t = this.app.t, h = this.held; if (s.over || this.res || s.delivered > 2) return; const { bw, x0 } = this.dugmeler(), bx = f => x0 + (s.open.indexOf(f) + .5) * bw, by = this.panY + 73, cab = s.inCabin();
    if (h || (this.idle < 1 && s.delivered)) return; const tap = f => { const q = (t * 1.1) % 1; icon.hand(c, bx(f) + 2, by + 6 + (q < .3 ? 10 - q * 33 : 0), 44, q > .3 ? (q - .3) / .7 : 0); };
    if (s.state !== 'open') return; const w = s.inHall(s.floor);
    if (cab.length) { tap(cab[0].to); return; } if (w.length) { const a = this.actor(w[0]); if (abs(a.ox) > 4) return; const q = (t * .55) % 1, e = ease(clamp((q - .15) / .6)), x = lerp(a.x, this.cabX + this.slotW * 1.5, e), y = lerp(a.y - 60, this.cabY + this.cabH * .6, e); c.globalAlpha = q > .85 ? (1 - q) / .15 : 1; if (e > 0) { c.strokeStyle = 'rgba(255,240,180,.8)'; c.lineWidth = 5; c.setLineDash([2, 11]); c.lineCap = 'round'; c.beginPath(); c.moveTo(a.x, a.y - 60); c.lineTo(x, y); c.stroke(); c.setLineDash([]); } icon.hand(c, x, y, 46, 0); c.globalAlpha = 1; return; }
    const f = s.open.find(f => s.inHall(f).length); if (f != null) tap(f);
  }
  over(c) {
    const A = this.app, s = this.sim, { W, H } = A;
    if (this.phase === 'intro') this.introCard(c);
    if (this.paused) { c.fillStyle = 'rgba(20,6,26,.78)'; c.fillRect(0, 0, W, H); A.hits = []; const y = H / 2 - 180; A.plank(c, 45, y, 300, 350); [['ses', 'Ses'], ['muzik', 'Müzik'], ['titresim', 'Titreşim']].forEach(([k, n], i) => { const on = A.save.set[k]; A.label('m' + k, 65 + i * 90, y + 276, 80, 46, n, () => { A.save.set[k] = on ? 0 : 1; A.applySet(); A.store(); }, on ? '#4f9d4a' : '#5a4468', { size: 18, dots: false, fg: on ? KREM : '#a98fa8' }); }); text(c, 'Mola', 195, y + 48, 44, GOLD); A.label('devam', 75, y + 88, 240, 54, 'Devam', () => { this.paused = false; audio.muffle(0); }, '#2f8a5a'); A.label('bastan', 75, y + 152, 240, 48, 'Baştan', () => { audio.muffle(0); A.go(() => new Play(A, this.idx, this.nav)); }, '#8b3350'); A.label('cik', 75, y + 210, 240, 48, 'Binaya dön', () => { audio.muffle(0); this.leave(); A.go(() => this.nav.home()); }, '#4b4d92'); }
    if (s.over && this.finT > .2 && !this.res) { const q = outBack(clamp((this.finT - .2) / .4)); c.save(); c.translate(195, this.cabY + this.cabH * .5); c.scale(q, q); c.rotate(-.05); text(c, 'Paydos!', 0, 0, 66, '#ffe27a', { st: INK, lw: 12 }); c.restore(); }
    if (this.res) this.result(c);
  }
  introCard(c) {
    const A = this.app, { W, H } = A, q = clamp(this.phT / .35), z = this.cfg.z; A.hits = []; if (!this.cards.length) { const son = this.endless ? 1.15 : 1.75, k = this.phT < son ? outBack(q) : 1 - clamp((this.phT - son) / .3); c.save(); c.translate(195, this.cabY + this.cabH * .5); c.scale(k, k); c.rotate(-.03); text(c, this.endless ? 'Bitmeyen Vardiya' : this.gunluk ? 'Günün vardiyası' : this.cfg.finale ? 'Herkes 50\'ye!' : ZONES[z].name, 0, -26, 36, KREM, { st: INK, lw: 9 }); if (!this.endless) { text(c, this.gunluk ? this.cfg.kural.name : vardiyaAdi(this.idx + 1), 0, 22, 30, '#ffcf4d', { st: INK, lw: 8, max: 300 }); if (this.gunluk) text(c, this.cfg.kural.desc, 0, 50, 17, KREM, { st: INK, lw: 5, font: 'Alegreya', w: 800, max: 310 }); const Y = this.gunluk ? 82 : 66; this.cfg.goals.forEach((g, i) => { const X = (i - 1) * 92; icon.lamp(c, X - 22, Y, 20, true, A.t + i); text(c, String(g), X - 6, Y + 2, 24, KREM, { a: 'left', st: INK, lw: 6 }); }); } c.restore(); return; }
    c.fillStyle = `rgba(20,6,26,${.8 * q})`; c.fillRect(0, 0, W, H); const k = this.cards[0], ph = min(410, H - 120), y = (H - ph) / 2 - 10, e = outBack(q); c.save(); c.translate(0, (1 - e) * 200); A.plank(c, 20, y, 350, ph, '#4a1c3c'); const names = k === 'muzeyyen' && this.news.includes('sabri') ? ['muzeyyen', 'sabri'] : [k]; text(c, names.map(n => T(KINDS[n].name)).join('  ·  '), 195, y + 40, 30, GOLD, { max: 310 }); ruleCard(A, c, k, 36, y + 70, 318, ph - 170, A.t); c.restore();
    A.label('tamam', 105, y + ph - 82, 180, 56, 'Anladım', () => { this.cards.shift(); this.phT = 0; if (!this.cards.length) this.start(); audio.babble(KINDS[k].voice, .6, 3); }, '#2f8a5a', { size: 25 });
  }
  finish() {
    const A = this.app, S = A.save, s = this.sim, stars = this.endless ? 0 : s.stars(), first = this.endless || this.gunluk ? 0 : S.stars[this.idx] || 0; S.wallet += s.tips; const stories = [];
    for (const k in s.carried) { if (k === 'kelle') continue; const a = S.carried[k] || 0, b = a + s.carried[k]; S.carried[k] = b; S.met[k] = 1; STORY_AT.forEach((n, i) => { if (a < n && b >= n) stories.push([k, i]); }); }
    let record = false; if (this.endless) { if (s.tips > (S.best || 0)) { S.best = s.tips; record = true; } } else { if (!this.gunluk) { S.stars[this.idx] = max(first, stars); if (stars > 0) S.next = max(S.next, this.idx + 1); } const ad = this.gunluk ? 'gun' + this.cfg.gun : this.idx, eski = S.rek[ad] || 0; record = eski > 0 && s.tips > eski; if (this.gunluk) for (const k in S.rek) if (k.startsWith('gun') && k !== ad) delete S.rek[k]; S.rek[ad] = max(eski, s.tips); }
    const ek = isle(S, { tasinan: s.delivered, sakin: s.carried, tam: s.tam, sevgi: s.sevgi, kombo: s.bestCombo, kaos: s.chaosCount, fener: stars, bahsis: s.tips, cay: s.cayKac }).map(g => ({ g })); if (this.gunluk && stars > 0) { const o = gunBitti(S, this.cfg.gun); if (o) ek.unshift({ gun: S.gun.seri, o }); }
    const end = this.cfg.finale && stars > 0; this.res = { t: 0, stars, stories, record, snd: 0, end, win: stars > 0 || this.endless, satir: [...ek, ...stories.map(([k]) => ({ k }))].slice(0, 3) }; A.store(); audio.heat = 0; audio.rush = 1;
  }
  result(c) {
    const A = this.app, { W, H } = A, r = this.res, s = this.sim, q = clamp(r.t / .4); A.hits = []; c.fillStyle = `rgba(20,6,26,${.82 * q})`; c.fillRect(0, 0, W, H); const hs = r.satir.length * 54, ph = 376 + hs, y = max(A.st + 4, (H - ph) / 2), e = outBack(q); c.save(); c.translate(0, (1 - e) * H * .5); A.plank(c, 24, y, 342, ph);
    if (this.endless) { text(c, r.record ? 'Yeni rekor!' : 'Vardiya bitti', 195, y + 52, 38, r.record ? '#ffe27a' : KREM); icon.lamp(c, 195, y + 110, 52, r.record, A.t); }
    else for (let i = 0; i < 3; i++) { const at = .55 + i * .38, on = r.stars > i && r.t > at, k = on ? outBack(clamp((r.t - at) / .3)) : 1, X = 105 + i * 90, Y = y + 84 - (i === 1 ? 18 : 0); if (on && r.snd <= i) { r.snd = i + 1; audio.fx('star', i); haptics.play('star'); A.puff(X, Y, 16, { v: 170, r: 4, col: ['#ffe27a', '#ff8a5c'] }); if (i === 2) for (const yan of [-20, 410]) A.puff(yan, H * .55, 34, { k: 'scrap', col: ['#cf2f3a', '#efa92e', '#1f8f8a', '#d98ac0', '#fbeed2'], v: 260, vx: yan < 0 ? 260 : -260, vy: -420, r: 6, l: 2.4 }); } icon.lamp(c, X, Y, 46 * (on ? .6 + k * .4 : 1), on, A.t + i); text(c, String(s.cfg.goals[i]), X, Y + 62, 18, on ? '#ffe27a' : '#a98fa8'); }
    const n = round(s.tips * clamp((r.t - .3) / 1)); icon.coin(c, 195 - String(s.tips).length * 11 - 20, y + 176, 16); text(c, '+' + n, 195 + 12, y + 178, 46, KREM); const kalan = !this.endless && r.stars < 3 ? s.cfg.goals[r.stars] - s.tips : 0; if (r.t > 1.3) { if (r.record && r.stars) text(c, 'Yeni rekor!', 195, y + 212, 20, '#ffe27a'); else if (kalan) text(c, T('sonraki fenere {n} bahşiş kaldı').replace('{n}', kalan), 195, y + 211, 17, '#d9bfd0', { font: 'Alegreya', w: 500, max: 300 }); }
    const stat = [[s.delivered, 'taşınan'], ['x' + ondalik(1 + min(s.bestCombo, 15) * .1), 'en iyi kombo'], [s.chaosCount, 'kaos']]; stat.forEach(([a, b], i) => { text(c, String(a), 90 + i * 105, y + 242, 25, GOLD); text(c, b, 90 + i * 105, y + 265, 15, '#d9bfd0', { font: 'Alegreya', w: 500 }); });
    r.satir.forEach((e, i) => { const Y = y + 284 + i * 54, k = e.k; if (!k) { rr(c, 44, Y, 302, 48, 12); c.fillStyle = 'rgba(110,220,170,.16)'; c.fill(); if (e.g) { icon.tick(c, 70, Y + 24, 14); text(c, 'Görev tamam', 96, Y + 16, 17, KREM, { a: 'left' }); text(c, gorevMetni(e.g), 96, Y + 35, 15, GOLD, { a: 'left', font: 'Alegreya', w: 500, max: 170 }); } else { icon.lamp(c, 70, Y + 26, 26, true, A.t); text(c, 'Günün vardiyası', 96, Y + 16, 17, KREM, { a: 'left' }); text(c, T('{n} gün üst üste').replace('{n}', e.gun), 96, Y + 35, 15, GOLD, { a: 'left', font: 'Alegreya', w: 500 }); } if (e.o) { icon.coin(c, 288, Y + 24, 9); text(c, '+' + e.o, 301, Y + 26, 19, '#ffe27a', { a: 'left' }); } return; } rr(c, 44, Y, 302, 48, 12); c.fillStyle = 'rgba(255,214,120,.16)'; c.fill(); circle(c, 72, Y + 24, 19); c.fillStyle = '#ffe0a0'; c.fill(); c.save(); c.clip(); A.head(c, k, 70, Y + 33, .62); c.restore(); text(c, KINDS[k].name, 100, Y + 17, 18, KREM, { a: 'left' }); text(c, 'Yeni hikâye', 100, Y + 36, 15, GOLD, { a: 'left', font: 'Alegreya', w: 500 }); });
    const by = y + ph - 78, next = this.idx + 1, z = !this.endless && !this.gunluk && SHIFTS[next]?.z, can = !this.endless && !this.gunluk && r.stars > 0 && SHIFTS[next] && A.save.zones.includes(z);
    A.btn('tekrar', 44, by, 92, 54, () => { A.click(); A.go(() => new Play(A, this.idx, this.nav)); }, (c, w, h) => { A.tag(c, w, h, r.win ? '#4b4d92' : '#2f8a5a'); text(c, 'Tekrar', w / 2, h / 2 + 2, 21, KREM); });
    A.label('bina', 144, by, can || r.end ? 84 : 202, 54, 'Bina', () => { this.leave(); A.go(() => this.nav.home()); }, '#8b3350'); if (r.end) A.label('son', 236, by, 110, 54, 'Kapıyı aç', () => { this.leave(); A.go(() => this.nav.ending()); }, '#d08a35'); else if (can) A.label('sonraki', 236, by, 110, 54, 'Devam', () => A.go(() => new Play(A, next, this.nav)), '#2f8a5a'); c.restore();
  }
  // ---- parmak ----
  down(x, y) {
    if (this.phase !== 'play' || this.paused || this.res || this.sim.over || this.chaosT > .5) return; const s = this.sim; let best = null;
    for (const a of this.actors.values()) { if (a.mode === 'exit' || !s.canBoard(a.p) || (a.mode === 'hall' && a.p.floor !== s.floor)) continue; const w = a.mode === 'cabin' ? s.w(a.p) * this.slotW : this.size(a.k) * this.hsc, top = a.y - max(110, min(190, PUPPETS[a.k].h)) * a.sc - 12, d = abs(x - a.x); if (d < w / 2 + 6 && y > top && y < a.y + 34 && (!best || d < best.d)) best = { d, a }; }
    if (!best) return; const a = best.a; this.held = { a, p: a.p, fx: x, fy: y, lx: x, gx: clamp(x - a.x, -26, 26), gy: clamp(y - a.y, -120, 0), vx: 0, t0: this.app.t, x0: x, y0: y, drop: null }; a.sw = 0; a.swayV = 0; s.dragging = a.p; audio.fx('pick'); haptics.play('pick'); audio.babble(KINDS[a.k].voice, .2, 1); this.idle = 0;
  }
  move(x, y) { const h = this.held; if (!h) return; h.fx = x; h.fy = y; const s = this.sim, over = y < this.hallY + 34 && hypot(x - h.x0, y - h.y0) > 10; const sl = over ? round((x - h.gx * .5 - this.cabX) / this.slotW - s.w(h.p) / 2) : null, v = sl == null ? null : clamp(sl, 0, s.slots - s.w(h.p)); if (v !== h.drop) { h.drop = v; if (v != null) { audio.fx('slot'); haptics.play('slot'); } } }
  up(x, y) { const h = this.held; if (!h) return; this.move(x, y); const s = this.sim, tap = this.app.t - h.t0 < .28 && hypot(x - h.x0, y - h.y0) < 12; if (tap && h.p.where === 'hall') { let sl = 0; for (let i = 0; i < s.slots; i++) if (!s.inCabin().some(o => i >= o.slot && i < o.slot + s.w(o))) { sl = i; break; } h.drop = sl; } this.drop(false, tap); }
  drop(cancel, tap) {
    const h = this.held; if (!h) return; const s = this.sim, a = h.a, dropAt = h.drop; this.held = null; s.dragging = null; this.idle = 0; let ok = false;
    if (!cancel && dropAt != null) ok = s.place(h.p, dropAt); else if (!cancel && !tap && h.p.where === 'cabin' && h.fy > this.hallY + 34) { ok = s.unboard(h.p); if (!ok) { audio.fx('nope'); haptics.play('nope'); } } // yolda inilmez
    for (const e of s.drain()) this.on(e); if (!ok) this.relocate(a, h.p.where === 'cabin' ? 'cabin' : 'hall');
  }
}
