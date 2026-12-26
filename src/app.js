// Uygulama iskeleti: ekran olcegi, dokunma, dugmeler, perde gecisi, parcaciklar.
import { Rig, INK, TAU, clamp, circle, rr, text, ease } from './gfx/kit.js';
import { bakeAll } from './gfx/puppets.js';
import { Stage, GOLD, GOLD2, KREM } from './gfx/stage.js';
import { icon } from './gfx/icons.js';
import { audio } from './audio.js';
import { haptics } from './haptics.js';
import { load, store } from './core/save.js';
import { setLang } from './core/dil.js';
const { sin, cos, random, min, max, PI } = Math;

export class App {
  constructor() {
    this.cv = document.createElement('canvas'); document.body.append(this.cv); this.c = this.cv.getContext('2d', { alpha: false });
    this.save = load(); this.audio = audio; this.t = 0; this.hits = []; this.parts = []; this.shake = 0; this.curtain = 0; this.scene = null; this.bump = {};
    this.applySet(); this.resize(); addEventListener('resize', () => this.resize());
    // iOS guvenli alani sayfa acildiktan sonra bildirebilir; 'resize' olayi gelmez
    if (globalThis.ResizeObserver) new ResizeObserver(() => this.resize()).observe(document.getElementById('safe'), { box: 'border-box' });
    const pt = e => [(e.clientX - this.ox) / this.k, (e.clientY - this.oy) / this.k]; let id = null;
    addEventListener('pointerdown', e => { audio.unlock(); if (id !== null) return; id = e.pointerId; this.down(...pt(e)); });
    addEventListener('pointermove', e => { if (e.pointerId === id) this.move(...pt(e)); });
    const up = e => { audio.unlock(); if (e.pointerId === id) { id = null; this.up(...pt(e), e.type === 'pointercancel'); } };
    addEventListener('pointerup', up); addEventListener('pointercancel', up);
    addEventListener('touchmove', e => e.preventDefault(), { passive: false }); addEventListener('contextmenu', e => e.preventDefault());
    document.addEventListener('visibilitychange', () => { audio.sleep(document.hidden); if (document.hidden) this.scene?.background?.(); });
    globalThis.__background = () => { this.scene?.background?.(); };
  }
  applySet() { const s = this.save.set, l = setLang(s.dil); if (this.stage && l !== this.lang) this.stage.cache.clear(); this.lang = l; audio.set(s.ses, s.muzik); haptics.on = !!s.titresim; }
  store() { store(this.save); }
  resize() {
    const iw = innerWidth, ih = innerHeight, w = min(iw, ih * .6), k = w / 390; this.k = k; this.W = 390; this.H = ih / k; this.ox = (iw - w) / 2; this.oy = 0;
    const dpr = min(devicePixelRatio || 1, this.cap ??= 3), cs = getComputedStyle(document.getElementById('safe')); this.st = max(10, parseFloat(cs.paddingTop) / k || 0); this.sb = max(8, (parseFloat(cs.paddingBottom) / k || 0) * .7);
    this.cv.width = w * dpr; this.cv.height = ih * dpr; this.cv.style.width = w + 'px'; this.cv.style.height = ih + 'px'; const res = min(3, k * dpr);
    if (res !== this.res) { this.res = res; this.rig = new Rig(min(3, res * 1.12)); bakeAll(this.rig); this.stage = new Stage(res); } else this.stage.cache.clear();
    this.dk = k * dpr; this.scene?.layout?.();
  }
  // ---- sahneler ----
  go(make) { if (this.pending) return; this.pending = make; this.curT = 0; audio.fx('curtain'); }
  set(scene) { this.scene = scene; this.hits = []; this.press = null; this.parts = []; scene.layout?.(); scene.enter?.(); }
  // Cihaz yetismiyorsa cozunurlugu bir kademe dusurur (en az 2x)
  pace(dt) { this.ema = (this.ema ?? .016) * .97 + dt * .03; this.lag = this.ema > .024 ? (this.lag || 0) + dt : 0; if (this.lag > 3 && this.cap > 2 && devicePixelRatio > 2) { this.cap = 2; this.lag = 0; this.resize(); } }
  frame(dt) {
    this.pace(dt);
    this.t += dt; this.shake = max(0, this.shake - dt * 2.6); for (const k in this.bump) if ((this.bump[k] -= dt * 4) <= 0) delete this.bump[k];
    if (this.pending) { this.curT += dt / .34; if (this.curT >= 1) { const m = this.pending; this.pending = null; this.set(m()); this.curtain = 1; } else this.curtain = ease(this.curT); }
    else if (this.curtain > 0) this.curtain = max(0, this.curtain - dt / .42);
    this.scene.update?.(this.pending ? 0 : dt); this.tickParts(dt);
    const c = this.c; c.setTransform(this.dk, 0, 0, this.dk, 0, 0); this.hits = [];
    if (this.shake > 0 && this.save.set.sarsinti) c.translate((random() - .5) * this.shake * 16, (random() - .5) * this.shake * 16);
    const ust = this.scene.res || this.scene.defter; this.scene.draw(c); if (!ust) this.drawParts(c); this.scene.over?.(c); if (ust) this.drawParts(c); c.setTransform(this.dk, 0, 0, this.dk, 0, 0); if (this.curtain > 0) this.drawCurtain(c, ease(this.curtain));
  }
  drawCurtain(c, q) {
    const w = this.W / 2 * q + 2; for (const s of [0, 1]) { c.save(); if (s) { c.translate(this.W, 0); c.scale(-1, 1); } c.beginPath(); c.moveTo(-2, -2); c.lineTo(w, -2); c.quadraticCurveTo(w - 30 * (1 - q), this.H * .6, w, this.H + 2); c.lineTo(-2, this.H + 2); c.fillStyle = '#8f1d38'; c.fill(); c.clip(); for (let i = 0; i < 7; i++) { const x = w * i / 7; const g = c.createLinearGradient(x, 0, x + w / 7, 0); g.addColorStop(0, 'rgba(30,0,25,.5)'); g.addColorStop(.5, 'rgba(255,120,90,.16)'); g.addColorStop(1, 'rgba(30,0,25,.5)'); c.fillStyle = g; c.fillRect(x, 0, w / 7 + 1, this.H); } c.fillStyle = GOLD; for (let y = 12; y < this.H; y += 17) { circle(c, w - 9, y, 2.6); c.fill(); } c.restore(); }
  }
  // ---- dokunma ----
  down(x, y) {
    if (this.pending) return; this.sx = x; this.sy = y; this.moved = false;
    for (let i = this.hits.length - 1; i >= 0; i--) { const h = this.hits[i]; if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) { if (h.fn) { this.press = h; if (h.now) { h.fn(); this.press = { ...h, fn: () => {} }; } } else this.press = h; if (h.fn) return; break; } }
    this.scene.down?.(x, y);
  }
  move(x, y) { if (Math.hypot(x - this.sx, y - this.sy) > 9) { this.moved = true; if (this.press && this.scene.scrolls) this.press = null; } this.scene.move?.(x, y); }
  up(x, y, cancel) { const h = this.press; this.press = null; if (h && h.fn && !cancel && !this.pending && x >= h.x - 14 && x <= h.x + h.w + 14 && y >= h.y - 14 && y <= h.y + h.h + 14) h.fn(); this.scene.up?.(x, y, cancel); }
  btn(id, x, y, w, h, fn, draw, o = {}) {
    this.hits.push({ id, x, y, w, h, fn, now: o.now }); const c = this.c, p = this.press?.id === id, q = (p ? .93 : 1) + (this.bump[id] || 0) * .16;
    c.save(); c.translate(x + w / 2, y + h / 2); c.scale(q, q); c.translate(-w / 2, -h / 2); draw(c, w, h, p); c.restore();
  }
  // delikli deri etiket: butun dugmelerin govdesi
  tag(c, w, h, col = '#cf2f3a', o = {}) {
    const r = o.r ?? min(16, h * .32); rr(c, 0, 4, w, h, r); c.fillStyle = 'rgba(15,4,20,.55)'; c.fill(); rr(c, 0, 0, w, h, r); c.fillStyle = col; c.fill(); this.sheen(c, h); c.strokeStyle = INK; c.lineWidth = 2.6; c.stroke(); rr(c, 2.6, 2.6, w - 5.2, h - 5.2, max(1, r - 2.6)); c.strokeStyle = 'rgba(255,240,205,.24)'; c.lineWidth = 1.3; c.stroke();
    if (o.dots !== false) { c.fillStyle = 'rgba(255,226,150,.85)'; const n = Math.floor((w - 20) / 9); for (let i = 0; i <= n; i++) { const X = 10 + i * (w - 20) / n; circle(c, X, 6.5, 1.3); c.fill(); circle(c, X, h - 6.5, 1.3); c.fill(); } }
  }
  // son cizilen yola ustten isik, alttan golge
  sheen(c, h, a = 1) { c.save(); c.globalAlpha *= a; const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,240,200,.3)'); g.addColorStop(.45, 'rgba(255,240,200,.03)'); g.addColorStop(1, 'rgba(30,0,40,.32)'); c.fillStyle = g; c.fill(); c.restore(); }
  label(id, x, y, w, h, s, fn, col, o = {}) { this.btn(id, x, y, w, h, () => { this.click(); fn(); }, c => { this.tag(c, w, h, col, o); text(c, s, w / 2, h / 2 + 2, o.size || 22, o.fg || KREM, { max: w - 22 }); }); }
  click() { audio.fx('press'); haptics.play('press'); }
  plank(c, x, y, w, h, col = '#3b1a40') { c.save(); c.translate(x, y); rr(c, 0, 5, w, h, 20); c.fillStyle = 'rgba(10,2,16,.5)'; c.fill(); rr(c, 0, 0, w, h, 20); c.fillStyle = col; c.fill(); this.sheen(c, h, .45); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); rr(c, 6, 6, w - 12, h - 12, 15); c.setLineDash([.1, 9]); c.lineCap = 'round'; c.strokeStyle = GOLD; c.lineWidth = 2.6; c.stroke(); c.setLineDash([]); c.restore(); }
  wallet(c, x, y) { const n = String(Math.round(this.showW ??= this.save.wallet)); this.showW += (this.save.wallet - this.showW) * .12; if (Math.abs(this.showW - this.save.wallet) < .6) this.showW = this.save.wallet; c.save(); c.font = '24px Rakkas'; const w = c.measureText(n).width + 48; rr(c, x, y, w, 36, 18); c.fillStyle = 'rgba(28,10,34,.85)'; c.fill(); c.strokeStyle = GOLD2; c.lineWidth = 2; c.stroke(); icon.coin(c, x + 19, y + 18, 11); text(c, n, x + 36, y + 20, 24, KREM, { a: 'left' }); c.restore(); return w; }
  // ---- parcaciklar ----
  puff(x, y, n, o = {}) { for (let i = 0; i < n; i++) { const a = o.a ?? random() * TAU, v = (o.v || 120) * (.4 + random() * .8); this.parts.push({ k: o.k || 'dot', x, y, vx: cos(a) * v + (o.vx || 0), vy: sin(a) * v + (o.vy || 0), g: o.g ?? 420, r: (o.r || 4) * (.6 + random() * .7), col: Array.isArray(o.col) ? o.col[i % o.col.length] : o.col || GOLD, l: (o.l || .7) * (.7 + random() * .6), t: 0, rot: random() * TAU, vr: (random() - .5) * 12, d: o.d ? o.d * i : 0 }); } }
  fly(x, y, tx, ty, n, fn) { for (let i = 0; i < n; i++) this.parts.push({ k: 'fly', x, y, x0: x, y0: y, tx, ty, cx: x + (random() - .5) * 130, cy: min(y, ty) + (y - ty) * .5 - random() * 50, t: -i * .055, l: .55, fn: i === n - 1 ? fn : null, each: i }); }
  float(x, y, s, col = KREM, size = 26, icn) { this.parts.push({ k: 'txt', x, y, s, col, size, icn, t: 0, l: 1.1 }); }
  tickParts(dt) { for (const p of this.parts) { if (p.d > 0) { p.d -= dt; continue; } p.t += dt; if (p.k === 'fly' || p.k === 'txt') continue; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; } const dead = this.parts.filter(p => p.t >= p.l); this.parts = this.parts.filter(p => p.t < p.l); for (const p of dead) if (p.k === 'fly') { this.bump.tips = 1; p.fn?.(); } }
  drawParts(c) {
    // duman: once butun murekkep cemberleri, sonra dolgular; boylece tek bulut gibi kenar cizgisi olur
    const sm = this.parts.filter(p => p.k === 'smoke' && !(p.d > 0)), rad = p => { const q = p.t / p.l; return p.r * (1 + q * .9) * (1 - q * q * q); };
    if (sm.length) { c.fillStyle = INK; for (const p of sm) { circle(c, p.x, p.y, rad(p) + 2.4); c.fill(); } for (const p of sm) { circle(c, p.x, p.y, rad(p)); c.fillStyle = p.col; c.fill(); } }
    for (const p of [...this.parts.filter(p => p.k !== 'txt'), ...this.parts.filter(p => p.k === 'txt')]) {
      if (p.k === 'smoke' || p.d > 0 || p.t < 0) continue; const q = p.t / p.l; c.save();
      if (p.k === 'fly') { const e = q * q * (3 - 2 * q), a = (1 - e) * (1 - e), b = 2 * (1 - e) * e, d = e * e; icon.coin(c, p.x0 * a + p.cx * b + p.tx * d, p.y0 * a + p.cy * b + p.ty * d, 8); }
      else if (p.k === 'txt') { const s = q < .15 ? q / .15 * 1.25 : q < .25 ? 1.25 - (q - .15) * 2.5 : 1; c.globalAlpha = q > .7 ? (1 - q) / .3 : 1; c.translate(p.x, p.y - q * 34); c.scale(s, s); text(c, p.s, 0, 0, p.size, p.col, { st: INK }); }
      else { c.globalAlpha = clamp((1 - q) * 2.2); c.translate(p.x, p.y); c.rotate(p.rot); if (p.k === 'heart') icon.heart(c, 0, 0, p.r * 2); else if (p.k === 'note') icon.note(c, 0, 0, p.r * 2.4, p.col); else if (p.k === 'scrap') { c.fillStyle = p.col; c.strokeStyle = INK; c.lineWidth = 1.3; c.beginPath(); c.moveTo(-p.r, -p.r * .6); c.lineTo(p.r, -p.r * .4); c.lineTo(p.r * .7, p.r * .7); c.lineTo(-p.r * .8, p.r * .5); c.closePath(); c.fill(); c.stroke(); } else { circle(c, 0, 0, p.r * (1 - q * .5)); c.fillStyle = p.col; c.fill(); } }
      c.restore();
    }
  }
  head(c, k, x, y, s, o = {}) { // yalniz bas
    const r = this.rig, id = k === 'burhan' ? 'kelle' : k; r.use(c, id); r.at(x, y, 0, () => { r.p('head'); if (!o.flat) r.eye(8, -13, 5, { blink: 0, mood: o.mood ?? .5, fear: 0, gx: 0, gy: 0 }, { closed: k === 'pakize' }); }, s, s);
  }
}
void PI;
