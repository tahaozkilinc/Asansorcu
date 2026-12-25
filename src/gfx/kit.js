// Tasvir atolyesi: parcalar bir kez "deri" olarak kesilip boyanir, delikleri gercekten acilir.
import { T } from '../core/dil.js';
export const INK = '#1c0f20';
export const TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
export const outBack = t => { const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
export const outCubic = t => 1 - Math.pow(1 - t, 3);

export function canvas(w, h) { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; }

const cache = new Map();
export const P2 = d => { let p = cache.get(d); if (!p) { p = new Path2D(d); cache.set(d, p); } return p; };

export function circle(c, x, y, r) { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); }
export function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }

// ---- kesim masasi: bir parcanin cizim yardimcilari ----
class Knife {
  constructor(c) { this.c = c; this.holes = []; this.lw = 2.4; }
  f(d, col, lw = this.lw) { const p = P2(d), c = this.c; c.fillStyle = col; c.fill(p); if (lw) { c.strokeStyle = INK; c.lineWidth = lw; c.stroke(p); } return this; }
  l(d, col = INK, lw = this.lw) { const c = this.c; c.strokeStyle = col; c.lineWidth = lw; c.stroke(P2(d)); return this; }
  o(x, y, r, col, lw = this.lw) { const c = this.c; circle(c, x, y, r); c.fillStyle = col; c.fill(); if (lw) { c.strokeStyle = INK; c.lineWidth = lw; c.stroke(); } return this; }
  e(x, y, rx, ry, col, rot = 0, lw = this.lw) { const c = this.c; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fillStyle = col; c.fill(); if (lw) { c.strokeStyle = INK; c.lineWidth = lw; c.stroke(); } return this; }
  h(...a) { for (let i = 0; i < a.length; i += 3) this.holes.push([a[i], a[i + 1], a[i + 2]]); return this; }
  // delik dizileri: cizgi, cicek
  row(x1, y1, x2, y2, n, r = 1.3) { for (let i = 0; i < n; i++) { const t = n < 2 ? .5 : i / (n - 1); this.holes.push([lerp(x1, x2, t), lerp(y1, y2, t), r]); } return this; }
  flower(x, y, R = 4, n = 6, r = 1.4) { for (let i = 0; i < n; i++) this.holes.push([x + Math.cos(i / n * TAU) * R, y + Math.sin(i / n * TAU) * R, r]); this.holes.push([x, y, r * 1.1]); return this; }
  // eklem percini
  rivet(x, y) { this.o(x, y, 3.1, '#e9c27a', 1.3); this.holes.push([x, y, 1]); return this; }
  limb(len, w, col, skin, hand = 5) {
    this.o(0, len, hand, skin); this.f(`M${-w * .6} -3 Q0 ${-w * .75} ${w * .6} -3 L${w * .42} ${len - 1} Q0 ${len + 3} ${-w * .42} ${len - 1}Z`, col);
    return this;
  }
  leg(len, w, col, shoe, dir = 1) {
    this.f(`M${-w * .5} -2 L${w * .5} -2 L${w * .36} ${len - 4} L${-w * .36} ${len - 4}Z`, col);
    this.f(`M${-w * .5} ${len} Q${-w * .55} ${len - 7} 0 ${len - 7} Q${dir * w * 1.15} ${len - 6} ${dir * w * 1.2} ${len}Z`, shoe);
    return this;
  }
}

let speck = null;
function speckle() {
  if (speck) return speck;
  speck = canvas(256, 256); const c = speck.getContext('2d');
  for (let i = 0; i < 900; i++) { c.fillStyle = Math.random() < .5 ? 'rgba(255,240,200,.09)' : 'rgba(40,5,30,.08)'; circle(c, Math.random() * 256, Math.random() * 256, Math.random() * 3.4); c.fill(); }
  return speck;
}

export class Sprite {
  constructor(x, y, w, h, draw, res, leather = true) {
    this.x = x; this.y = y; this.w = w; this.h = h;
    const cv = canvas(w * res, h * res), c = cv.getContext('2d');
    c.scale(res, res); c.translate(-x, -y); c.lineJoin = c.lineCap = 'round';
    const k = new Knife(c); draw(k, c);
    if (leather) {
      // arkadan gecen isik: renkler solmadan parlar, etek ucu koyulasir
      const asil = canvas(cv.width, cv.height); asil.getContext('2d').drawImage(cv, 0, 0);
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); for (let i = 0; i < 6; i++) c.drawImage(asil, 0, 0); c.restore(); // kenar pikselleri doyar, karisim disari tasmaz; saydamlik sonda geri gelir
      const kat = (dy, col, op, al) => { const m = canvas(cv.width, cv.height), t = m.getContext('2d'); t.drawImage(asil, 0, 0); t.globalCompositeOperation = 'destination-out'; t.drawImage(asil, 0, dy * res); t.globalCompositeOperation = 'source-in'; t.fillStyle = col; t.fillRect(0, 0, m.width, m.height); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = op; c.globalAlpha = al; c.drawImage(m, 0, 0); c.restore(); };
      const m = canvas(cv.width, cv.height), t = m.getContext('2d'); t.drawImage(asil, 0, 0); t.globalCompositeOperation = 'source-in'; t.scale(res, res); t.translate(-x, -y);
      const g = t.createRadialGradient(x + w * .5, y + h * .36, 0, x + w * .5, y + h * .46, Math.max(w, h) * .62);
      g.addColorStop(0, 'rgba(255,240,190,.62)'); g.addColorStop(.5, 'rgba(255,190,120,.2)'); g.addColorStop(.75, 'rgba(120,40,90,.16)'); g.addColorStop(1, 'rgba(50,0,60,.5)'); t.fillStyle = g; t.fillRect(x, y, w, h);
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'overlay'; c.drawImage(m, 0, 0); c.restore();
      kat(-7, '#5a1f5c', 'multiply', .22); kat(-4, '#5a1f5c', 'multiply', .3); // alt kenar golgesi
      kat(5.4, '#ffe9b8', 'overlay', .55); kat(3.2, '#fff6dc', 'overlay', .85);  // ust kenar isigi
      c.globalCompositeOperation = 'source-atop'; c.fillStyle = c.createPattern(speckle(), 'repeat'); c.fillRect(x, y, w, h);
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'destination-in'; c.drawImage(asil, 0, 0); c.restore();
    }
    c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000';
    for (const [hx, hy, r] of k.holes) { circle(c, hx, hy, r); c.fill(); }
    this.cv = cv;
  }
}

// Bir kuklanin pozunu cizen kalem
export class Rig {
  constructor(res) { this.res = res; this.sets = {}; this.c = null; }
  bake(id, parts) { const o = {}; for (const k in parts) { const [x, y, w, h, d] = parts[k]; o[k] = new Sprite(x, y, w, h, d, this.res); } this.sets[id] = o; }
  use(c, id) { this.c = c; this.cur = this.sets[id]; }
  p(name, x = 0, y = 0, rot = 0, sx = 1, sy = 1) {
    const s = this.cur[name], c = this.c;
    c.save(); c.translate(x, y); if (rot) c.rotate(rot); if (sx !== 1 || sy !== 1) c.scale(sx, sy);
    c.drawImage(s.cv, s.x, s.y, s.w, s.h); c.restore();
  }
  at(x, y, rot, fn, sx = 1, sy = 1) { const c = this.c; c.save(); c.translate(x, y); if (rot) c.rotate(rot); if (sx !== 1 || sy !== 1) c.scale(sx, sy); fn(); c.restore(); }
  // --- canli yuz ---
  eye(x, y, r, s, opt = {}) {
    const c = this.c, fear = s.fear || 0, m = s.mood;
    const open = opt.closed ? 0 : clamp((1 - s.blink) * (m < 0 ? 1 + m * .25 : 1) * (1 + fear * .4), 0, 1.4);
    c.lineJoin = c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 1.9;
    if (open < .12) { c.beginPath(); c.moveTo(x - r * 1.15, y); c.quadraticCurveTo(x, y + r * .75, x + r * 1.15, y); c.stroke(); }
    else {
      const h = r * .92 * open;
      c.beginPath(); c.moveTo(x - r * 1.25, y); c.quadraticCurveTo(x - r * .1, y - h * 2, x + r * 1.25, y); c.quadraticCurveTo(x - r * .1, y + h * 1.7, x - r * 1.25, y); c.closePath();
      c.fillStyle = opt.white || '#fff6df'; c.fill(); c.stroke();
      c.save(); c.clip();
      circle(c, x + r * .28 + (s.gx || 0) * r * .45, y + (s.gy || 0) * r * .35, r * (.56 - fear * .22)); c.fillStyle = opt.iris || INK; c.fill();
      circle(c, x + r * .42 + (s.gx || 0) * r * .45, y - r * .2 + (s.gy || 0) * r * .35, r * .17); c.fillStyle = '#fff'; c.fill(); c.restore();
    }
    if (opt.brow !== false) {
      const by = y - r * (1.75 + fear * .7 - (m < 0 ? .35 : 0)), a = m < 0 ? -m * .5 : -fear * .5;
      c.save(); c.translate(x, by); c.rotate(a); c.lineWidth = opt.browW || 2.8; c.strokeStyle = opt.browC || INK;
      c.beginPath(); c.moveTo(-r * 1.2, r * .18); c.quadraticCurveTo(0, -r * .5, r * 1.25, r * .12); c.stroke(); c.restore();
    }
  }
  mouth(x, y, w, s, opt = {}) {
    const c = this.c, m = s.mood, fear = s.fear || 0; c.strokeStyle = INK; c.lineWidth = 2; c.lineCap = 'round';
    const o = Math.max(fear * .9, (s.talk || 0));
    if (o > .15) { c.beginPath(); c.ellipse(x, y + 1, w * .42, w * .5 * o + 1, 0, 0, TAU); c.fillStyle = opt.in || '#6d1230'; c.fill(); c.stroke(); return; }
    c.beginPath(); c.moveTo(x - w * .5, y - m * w * .06); c.quadraticCurveTo(x + w * .1, y + m * w * .55, x + w * .55, y - m * w * .28); c.stroke();
  }
}

export function text(c, s, x, y, size, col, o = {}) {
  s = T(s);
  c.font = `${o.w || ''} ${size}px ${o.font || 'Rakkas'}`; c.textAlign = o.a || 'center'; c.textBaseline = o.b || 'middle';
  if (o.max) { const w = c.measureText(s).width; if (w > o.max) c.font = `${o.w || ''} ${size * o.max / w}px ${o.font || 'Rakkas'}`; }
  if (o.st) { c.strokeStyle = o.st; c.lineWidth = o.lw || size * .22; c.lineJoin = 'round'; c.strokeText(s, x, y); }
  c.fillStyle = col; c.fillText(s, x, y);
}
export function wrap(c, s, w, size, font = 'Alegreya', weight = 500) {
  c.font = `${weight} ${size}px ${font}`; const out = [];
  for (const para of T(s).split('\n')) { let line = ''; for (const word of para.split(' ')) { const t = line ? line + ' ' + word : word; if (c.measureText(t).width > w && line) { out.push(line); line = word; } else line = t; } out.push(line); }
  return out;
}
