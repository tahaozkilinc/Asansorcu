// Sahne: kabin (perde), koridorlar, kuyu, mum, karsi agirlik, koruklu kapi.
import { INK, TAU, canvas, circle, rr, P2, clamp, lerp, text } from './kit.js';
const { sin, cos, abs, max, min, PI } = Math;
export const GOLD = '#e9b04a', GOLD2 = '#a8671f', KREM = '#fbeed2';

export const TINTS = [ // bolge renkleri: duvar, koyu, lambri, yer, kapi, vurgu
  { wall: '#3f8d87', dark: '#1d4a52', panel: '#2c6c6e', floor: '#c98a4b', door: '#a8322f', trim: '#f0c265', tune: 'mahalle' },
  { wall: '#b65368', dark: '#5a1f3d', panel: '#8b3350', floor: '#d9a35c', door: '#2f6d66', trim: '#f6cf7a', tune: 'emekli' },
  { wall: '#4b4d92', dark: '#23224f', panel: '#363673', floor: '#7f6aa6', door: '#d08a35', trim: '#f3c764', tune: 'uykusuz' },
  { wall: '#7fae9f', dark: '#35525a', panel: '#5b887f', floor: '#9db59a', door: '#59466f', trim: '#e6f0cf', tune: 'hayalet' },
  { wall: '#f0986b', dark: '#7a3550', panel: '#cf6a5b', floor: '#f3c27d', door: '#27717c', trim: '#fff0c4', tune: 'hava' },
  { wall: '#d9a441', dark: '#6b2f2a', panel: '#b06f2c', floor: '#f0cf86', door: '#8f1d38', trim: '#fff6da', tune: 'sir' },
];
export const floorLabel = n => n === 0 ? 'Z' : n < 0 ? 'B' : String(n);
export const zoneOfFloor = (z, n) => z !== 5 ? z : n >= 50 ? 5 : n >= 30 ? 4 : n >= 20 ? 3 : n >= 10 ? 2 : n >= 5 ? 1 : 0;

function holes(c, pts) { c.save(); c.globalCompositeOperation = 'destination-out'; for (const [x, y, r] of pts) { circle(c, x, y, r); c.fill(); } c.restore(); }

// ---------- duvar desenleri ----------
function wallPattern(c, id, w, h) {
  c.save(); c.globalAlpha = .5; c.lineCap = 'round'; c.lineJoin = 'round';
  if (id === 'sade') { c.globalAlpha = .1; c.strokeStyle = '#7a3a10'; c.lineWidth = 1; for (let y = 4; y < h; y += 5) { c.beginPath(); c.moveTo(0, y + sin(y) * 1.2); c.lineTo(w, y + cos(y) * 1.2); c.stroke(); } for (let x = 4; x < w; x += 5) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + sin(x), h); c.stroke(); } }
  if (id === 'lale') for (let j = 0, y = 26; y < h; y += 52, j++) for (let x = (j % 2) * 29 + 12; x < w + 20; x += 58) { c.save(); c.translate(x, y); c.fillStyle = '#c9303a'; c.fill(P2('M0 6 Q-12 2 -9 -14 L-4 -7 L0 -18 L4 -7 L9 -14 Q12 2 0 6Z')); c.strokeStyle = '#2f7a4c'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, 6); c.lineTo(0, 24); c.moveTo(0, 20); c.quadraticCurveTo(-10, 16, -9, 5); c.moveTo(0, 20); c.quadraticCurveTo(10, 16, 9, 5); c.stroke(); c.restore(); }
  if (id === 'deniz') {
    c.globalAlpha = .55; c.fillStyle = '#d95a48'; circle(c, w * .7, h * .34, 25); c.fill();
    c.fillStyle = '#7b4668'; c.fill(P2(`M0 ${h * .5} L20 ${h * .46} L20 ${h * .36} L24 ${h * .31} L28 ${h * .36} L28 ${h * .45} L60 ${h * .45} Q80 ${h * .3} 100 ${h * .45} L116 ${h * .45} L116 ${h * .3} L119 ${h * .24} L122 ${h * .3} L122 ${h * .46} L170 ${h * .47} L${w} ${h * .44} L${w} ${h * .56} L0 ${h * .56}Z`));
    for (let j = 0; j < 7; j++) { c.fillStyle = ['#2d8f9b', '#1d6d80'][j % 2]; c.beginPath(); const y = h * .53 + j * h * .07; c.moveTo(0, h); c.lineTo(0, y); for (let x = 0; x <= w; x += 26) c.quadraticCurveTo(x + 13, y - 9, x + 26, y); c.lineTo(w, h); c.globalAlpha = .28; c.fill(); }
    c.globalAlpha = .7; c.fillStyle = INK; c.fill(P2(`M${w * .3} ${h * .6} l44 0 l-8 11 l-29 0Z M${w * .3 + 18} ${h * .59} l0 -34 l20 30Z M${w * .3 + 15} ${h * .59} l0 -26 l-13 24Z`));
  }
  if (id === 'yildiz') { c.globalAlpha = .62; const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#31205f'); g.addColorStop(.7, 'rgba(120,50,120,.45)'); g.addColorStop(1, 'rgba(120,50,120,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647; const pts = []; for (let i = 0; i < 90; i++) pts.push([R() * w, R() * h * .8, .6 + R() * 1.6]); for (let i = 0; i < 6; i++) { const x = 20 + R() * (w - 40), y = 16 + R() * h * .5; for (let k = 0; k < 8; k++) pts.push([x + cos(k / 8 * TAU) * 7, y + sin(k / 8 * TAU) * 7, 1.3]); pts.push([x, y, 2.6]); } c.globalAlpha = 1; c.fillStyle = '#fff1b8'; for (const [x, y, r] of pts) { circle(c, x, y, r); c.fill(); } }
  if (id === 'selvi') { c.globalAlpha = .5; for (let i = 0; i < 7; i++) { const x = w * (i + .5) / 7, q = i % 2 ? .82 : 1, H = h * .72 * q; c.fillStyle = i % 2 ? '#4d7a3e' : '#22594a'; c.beginPath(); c.moveTo(x, h * .9 - H); c.quadraticCurveTo(x + 25, h * .62, x + 9, h * .9); c.lineTo(x - 9, h * .9); c.quadraticCurveTo(x - 25, h * .62, x, h * .9 - H); c.fill(); c.fillStyle = '#ffe2a0'; for (let k = 0; k < 6; k++) { circle(c, x + (k % 2 ? 4 : -4), h * .82 - k * H * .11, 1.7); c.fill(); } } }
  c.restore();
}
function floorPattern(c, id, w, y, h) {
  c.save(); c.beginPath(); c.rect(0, y, w, h); c.clip();
  if (id === 'tahta') { c.fillStyle = '#a45d2c'; c.fillRect(0, y, w, h); c.strokeStyle = 'rgba(40,10,20,.45)'; c.lineWidth = 1.6; for (let i = 0; i < 9; i++) { const x = w * i / 8; c.beginPath(); c.moveTo(lerp(w / 2, x, .92), y); c.lineTo(lerp(w / 2, x, 1.12), y + h); c.stroke(); } }
  if (id === 'dama') for (let j = 0; j < 2; j++) for (let i = -1; i < 13; i++) { c.fillStyle = (i + j) % 2 ? KREM : '#2b2350'; const a = w * i / 12, b = w * (i + 1) / 12, k = [.94, 1.02, 1.12]; c.beginPath(); c.moveTo(lerp(w / 2, a, k[j]), y + j * h / 2); c.lineTo(lerp(w / 2, b, k[j]), y + j * h / 2); c.lineTo(lerp(w / 2, b, k[j + 1]), y + (j + 1) * h / 2); c.lineTo(lerp(w / 2, a, k[j + 1]), y + (j + 1) * h / 2); c.fill(); }
  if (id === 'kilim') { c.fillStyle = '#a4262f'; c.fillRect(0, y, w, h); c.fillStyle = '#1f6f70'; c.fillRect(0, y + 3, w, 4); c.fillRect(0, y + h - 7, w, 4); for (let i = 0; i < 13; i++) { const x = w * (i + .5) / 13; c.fillStyle = i % 2 ? GOLD : KREM; c.beginPath(); c.moveTo(x - 11, y + h / 2); c.lineTo(x, y + 8); c.lineTo(x + 11, y + h / 2); c.lineTo(x, y + h - 8); c.fill(); c.fillStyle = '#2b2350'; c.beginPath(); c.moveTo(x - 5, y + h / 2); c.lineTo(x, y + h / 2 - 5); c.lineTo(x + 5, y + h / 2); c.lineTo(x, y + h / 2 + 5); c.fill(); } }
  if (id === 'altin') { const g = c.createLinearGradient(0, y, w, y + h); g.addColorStop(0, '#c98a2c'); g.addColorStop(.35, '#ffe59a'); g.addColorStop(.6, '#d99a35'); g.addColorStop(1, '#fbd983'); c.fillStyle = g; c.fillRect(0, y, w, h); c.fillStyle = 'rgba(90,40,10,.55)'; for (let i = 0; i < 26; i++) for (let j = 0; j < 2; j++) { circle(c, w * (i + (j ? 1 : .5)) / 26, y + h * (j ? .7 : .32), 1.8); c.fill(); } }
  c.fillStyle = 'rgba(255,225,150,.25)'; c.fillRect(0, y, w, 2); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); c.restore();
}

export class Stage {
  constructor(res) { this.res = res; this.cache = new Map(); }
  bake(key, w, h, fn) {
    let e = this.cache.get(key);
    if (!e) { if (this.cache.size > 34) this.cache.delete(this.cache.keys().next().value); const cv = canvas(w * this.res, h * this.res), c = cv.getContext('2d'); c.scale(this.res, this.res); c.lineJoin = c.lineCap = 'round'; fn(c); e = cv; this.cache.set(key, e); }
    return e;
  }
  // Kabin ici: arkadan aydinlanan perde
  cabinBack(c, x, y, w, h, d, light = 1) {
    const b = this.bake(`cab${w | 0}x${h | 0}${d.duvar}${d.zemin}`, w, h, k => {
      const F = h > 200 ? 44 : 26, g = k.createRadialGradient(w / 2, h * .36, 10, w / 2, h * .45, max(w, h) * .72);
      g.addColorStop(0, '#fff4c8'); g.addColorStop(.35, '#ffdd8d'); g.addColorStop(.75, '#f3a24c'); g.addColorStop(1, '#b4552f');
      k.fillStyle = g; k.fillRect(0, 0, w, h); wallPattern(k, d.duvar, w, h - F); floorPattern(k, d.zemin, w, h - F, F);
    });
    c.drawImage(b, x, y, w, h);
    if (light < 1) { c.fillStyle = `rgba(40,8,45,${(1 - light) * .8})`; c.fillRect(x, y, w, h); }
  }
  cabinFrame(c, x, y, w, h, zone) {
    const m = 13, b = this.bake(`frame${w | 0}x${h | 0}z${zone}`, w + m * 2, h + m * 2 + 18, k => {
      k.translate(m, m + 18);
      k.fillStyle = '#6d2436'; k.strokeStyle = INK; k.lineWidth = 3;
      k.beginPath(); k.moveTo(-m, h + m); k.lineTo(-m, -4); k.quadraticCurveTo(-m, -m, -2, -m); k.lineTo(w * .3, -m); k.quadraticCurveTo(w * .36, -30, w * .5, -30); k.quadraticCurveTo(w * .64, -30, w * .7, -m); k.lineTo(w + 2, -m); k.quadraticCurveTo(w + m, -m, w + m, -4); k.lineTo(w + m, h + m); k.closePath();
      k.moveTo(0, h); k.lineTo(w, h); k.lineTo(w, 14); k.quadraticCurveTo(w, 0, w - 14, 0); k.lineTo(14, 0); k.quadraticCurveTo(0, 0, 0, 14); k.closePath(); k.fill('evenodd'); k.stroke();
      k.fillStyle = GOLD; for (let i = 0; i < 20; i++) { const yy = 12 + i * (h - 10) / 19; circle(k, -m / 2, yy, 2); k.fill(); circle(k, w + m / 2, yy, 2); k.fill(); }
      for (let i = 0; i < 24; i++) { circle(k, 8 + i * (w - 16) / 23, h + m / 2, 2); k.fill(); }
      for (let i = 0; i < 6; i++) { circle(k, 16 + i * w * .045, -m / 2, 2); k.fill(); circle(k, w - 16 - i * w * .045, -m / 2, 2); k.fill(); }
    });
    c.drawImage(b, x - m, y - m - 18, w + m * 2, h + m * 2 + 18);
  }
  mirror(c, x, y, h, hot, t) { // sag duvarda, yandan gorunen ayna
    c.save(); c.translate(x, y); c.lineWidth = 2.6; c.strokeStyle = INK;
    c.beginPath(); c.ellipse(-7, h * .47, 10, h * .29, 0, 0, TAU); c.fillStyle = GOLD; c.fill(); c.stroke();
    c.beginPath(); c.ellipse(-9, h * .47, 6, h * .25, 0, 0, TAU); c.fillStyle = hot ? '#ff9d8a' : '#c9f0ee'; c.fill(); c.stroke();
    c.save(); c.clip(); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 3; const q = (t * .25 % 1) * h; c.beginPath(); c.moveTo(-18, q + 20); c.lineTo(2, q - 6); c.moveTo(-18, q + 32); c.lineTo(2, q + 6); c.stroke(); c.restore();
    c.fillStyle = GOLD; for (const s of [-1, 1]) { circle(c, -7, h * .47 + s * h * .3, 5); c.fill(); c.stroke(); } c.restore();
  }
  gate(c, x, y, w, h, open) { // koruklu kapi iki yandan
    if (open >= .99) { this.gateSide(c, x, y, 7, h); this.gateSide(c, x + w - 7, y, 7, h); return; }
    const half = lerp(w / 2, 7, open); this.gateSide(c, x, y, half, h); this.gateSide(c, x + w - half, y, half, h);
  }
  gateSide(c, x, y, w, h) {
    const n = 5, s = w / n; c.save(); c.lineCap = 'round';
    const path = () => { c.beginPath(); for (let i = 0; i < n; i++) { const a = x + i * s, rows = 4, rh = h / rows; for (let j = 0; j < rows; j++) { c.moveTo(a, y + j * rh); c.lineTo(a + s, y + (j + 1) * rh); c.moveTo(a + s, y + j * rh); c.lineTo(a, y + (j + 1) * rh); } } };
    path(); c.strokeStyle = 'rgba(28,15,32,.6)'; c.lineWidth = 3.4; c.stroke(); path(); c.strokeStyle = GOLD; c.lineWidth = 1.5; c.stroke();
    c.beginPath(); for (let i = 0; i <= n; i++) { c.moveTo(x + i * s, y); c.lineTo(x + i * s, y + h); } c.strokeStyle = INK; c.lineWidth = 3.6; c.stroke(); c.strokeStyle = GOLD2; c.lineWidth = 1.8; c.stroke(); c.restore();
  }
  lamp(c, id, x, y, t, sway, light = 1) {
    c.save(); c.translate(x, y); c.rotate(sway); c.lineWidth = 2.4; c.strokeStyle = INK; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(0, -4); c.lineTo(0, 16); c.stroke();
    const gl = c.createRadialGradient(0, 30, 2, 0, 30, 60); gl.addColorStop(0, `rgba(255,250,210,${.75 * light})`); gl.addColorStop(1, 'rgba(255,240,180,0)'); c.fillStyle = gl; circle(c, 0, 30, 60); c.fill();
    if (id === 'ampul') { c.fillStyle = INK; c.fillRect(-4, 14, 8, 7); circle(c, 0, 28, 8); c.fillStyle = light > .5 ? '#fffbe0' : '#b98'; c.fill(); c.stroke(); }
    if (id === 'fener') { c.fillStyle = '#e4573d'; c.beginPath(); c.ellipse(0, 32, 19, 16, 0, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = 'rgba(28,15,32,.5)'; c.lineWidth = 1.2; for (const r of [6, 13]) { c.beginPath(); c.ellipse(0, 32, r, 16, 0, 0, TAU); c.stroke(); } c.fillStyle = GOLD; c.fillRect(-7, 14, 14, 4); c.fillRect(-7, 46, 14, 4); c.strokeStyle = '#e4573d'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 50); c.lineTo(sin(t * 2) * 2, 62); c.stroke(); }
    if (id === 'avize') { c.fillStyle = GOLD; c.beginPath(); c.moveTo(-34, 22); c.quadraticCurveTo(0, 46, 34, 22); c.quadraticCurveTo(0, 34, -34, 22); c.fill(); c.stroke(); for (let i = -2; i <= 2; i++) { const a = i * 16, b = 24 - abs(i) * -1 + (2 - abs(i)) * 5; c.fillStyle = '#fffbe0'; c.beginPath(); c.ellipse(a, b - 10, 4, 7 + sin(t * 9 + i) * .7, 0, 0, TAU); c.fill(); c.lineWidth = 1.5; c.stroke(); c.fillStyle = '#bfeceb'; c.beginPath(); c.moveTo(a, b + 4); c.lineTo(a + 3.5, b + 11); c.lineTo(a, b + 17 + sin(t * 3 + i)); c.lineTo(a - 3.5, b + 11); c.fill(); c.stroke(); } }
    if (id === 'ay') { c.fillStyle = '#fff3b0'; c.fill(P2('M4 14 Q-20 16 -18 36 Q-14 56 10 54 Q-6 46 -5 33 Q-4 20 4 14Z')); c.stroke(P2('M4 14 Q-20 16 -18 36 Q-14 56 10 54 Q-6 46 -5 33 Q-4 20 4 14Z')); for (const [a, b] of [[10, 26], [17, 38]]) { circle(c, a, b, 2 + sin(t * 4 + a) * .7); c.fill(); } }
    c.restore();
  }
  charm(c, id, x, y, t, sway) {
    c.save(); c.translate(x, y); c.lineWidth = 2; c.strokeStyle = INK; c.rotate(sway * 1.6); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 16); c.stroke();
    if (id === 'yok') { c.beginPath(); c.arc(0, 19, 4, -PI / 2, PI * .7); c.stroke(); }
    if (id === 'boncuk') { for (const [r, f] of [[13, '#1d4fa8'], [8.5, '#f7f4e6'], [5.5, '#5cb7e0'], [2.6, INK]]) { circle(c, 0, 29, r); c.fillStyle = f; c.fill(); if (r === 13) c.stroke(); } }
    if (id === 'kus') { c.strokeStyle = GOLD2; c.beginPath(); c.arc(0, 32, 16, PI, 0); c.lineTo(16, 50); c.lineTo(-16, 50); c.closePath(); c.fillStyle = 'rgba(255,240,180,.3)'; c.fill(); const hop = max(0, sin(t * 5)) * 3; c.save(); c.translate(0, 42 - hop); c.fillStyle = '#f6c21c'; c.strokeStyle = INK; c.lineWidth = 1.6; c.beginPath(); c.ellipse(0, 0, 7, 5.5, -.3, 0, TAU); c.fill(); c.stroke(); circle(c, 5, -5, 4); c.fill(); c.stroke(); c.fillStyle = '#e4573d'; c.beginPath(); c.moveTo(8.5, -6); c.lineTo(13, -4.5); c.lineTo(8.5, -3); c.fill(); circle(c, 6, -6, 1); c.fillStyle = INK; c.fill(); c.restore(); c.strokeStyle = INK; c.lineWidth = 1.5; c.beginPath(); c.arc(0, 32, 16, PI, 0); c.lineTo(16, 50); c.lineTo(-16, 50); c.closePath(); for (const a of [-8, 0, 8]) { c.moveTo(a, 18); c.lineTo(a, 50); } c.stroke(); }
    if (id === 'saat') { c.fillStyle = '#7a4526'; c.fill(P2('M-15 28 L0 13 L15 28 L15 52 L-15 52Z')); c.stroke(P2('M-15 28 L0 13 L15 28 L15 52 L-15 52Z')); circle(c, 0, 39, 9); c.fillStyle = KREM; c.fill(); c.stroke(); c.beginPath(); c.moveTo(0, 39); c.lineTo(cos(t) * 6, 39 + sin(t) * 6); c.moveTo(0, 39); c.lineTo(cos(t * .1) * 4, 39 + sin(t * .1) * 4); c.stroke(); c.save(); c.translate(0, 52); c.rotate(sin(t * 4) * .4); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 15); c.stroke(); circle(c, 0, 17, 4); c.fillStyle = GOLD; c.fill(); c.stroke(); c.restore(); }
    c.restore();
  }
  // mum: kalan sure
  candle(c, x, top, bottom, frac, t, hurry) {
    const H = bottom - top, h = max(5, (H - 26) * frac), y = bottom - h; c.save(); c.lineWidth = 2; c.strokeStyle = INK; c.lineJoin = 'round';
    c.fillStyle = GOLD; c.beginPath(); c.moveTo(x - 11, bottom); c.lineTo(x + 11, bottom); c.lineTo(x + 7, bottom + 7); c.lineTo(x - 7, bottom + 7); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = KREM; c.beginPath(); c.moveTo(x - 6.5, bottom); c.lineTo(x - 6.5, y + 3); c.quadraticCurveTo(x - 3, y - 2, x, y + 1); c.quadraticCurveTo(x + 4, y - 2, x + 6.5, y + 3); c.lineTo(x + 6.5, bottom); c.fill(); c.stroke();
    c.strokeStyle = '#d9b98a'; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 3, y + 5); c.lineTo(x - 3, y + min(h * .6, 16)); c.moveTo(x + 3, y + 5); c.lineTo(x + 3, y + min(h * .5, 9)); c.stroke();
    const f = sin(t * 13) * .5 + sin(t * 21.7) * .5, S = hurry ? 1.25 + sin(t * 18) * .25 : 1;
    const g = c.createRadialGradient(x, y - 9, 1, x, y - 9, 30 * S); g.addColorStop(0, 'rgba(255,220,120,.75)'); g.addColorStop(1, 'rgba(255,160,60,0)'); c.fillStyle = g; circle(c, x, y - 9, 30 * S); c.fill();
    c.strokeStyle = INK; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, y + 1); c.lineTo(x, y - 4); c.stroke();
    c.fillStyle = hurry ? '#ff5a36' : '#ffb02e'; c.beginPath(); c.moveTo(x, y - 2); c.quadraticCurveTo(x - 7 * S, y - 8, x + f * 2.4, y - 21 * S); c.quadraticCurveTo(x + 7 * S, y - 8, x, y - 2); c.fill(); c.fillStyle = '#fff6c9'; c.beginPath(); c.moveTo(x, y - 3); c.quadraticCurveTo(x - 3, y - 7, x + f, y - 12); c.quadraticCurveTo(x + 3, y - 7, x, y - 3); c.fill(); c.restore();
  }
  // karsi agirlik: yuk arttikca iner, sinirda kizarir
  counter(c, x, top, bottom, frac, t) {
    const over = frac > 1, H = bottom - top - 34, y = top + 6 + H * clamp(frac, 0, 1.06) + (over ? sin(t * 40) * 1.6 : 0); c.save(); c.lineJoin = 'round';
    c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, top); c.lineTo(x, bottom); c.stroke();
    c.strokeStyle = '#d8442f'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, bottom - 30); c.lineTo(x, bottom); c.stroke();
    c.strokeStyle = GOLD2; c.lineWidth = 2; c.beginPath(); c.moveTo(x, top - 8); c.lineTo(x, y); c.stroke();
    c.fillStyle = over ? '#e2432f' : frac > .8 ? '#f0932b' : '#8f9bb3'; c.strokeStyle = INK; c.lineWidth = 2.2; c.beginPath(); c.moveTo(x - 6, y); c.lineTo(x + 6, y); c.lineTo(x + 10, y + 24); c.lineTo(x - 10, y + 24); c.closePath(); c.fill(); c.stroke(); circle(c, x, y - 2, 3.4); c.fill(); c.stroke(); c.fillStyle = INK; for (const a of [-4, 0, 4]) { circle(c, x + a, y + 15, 1.2); c.fill(); } c.restore();
  }
  shaft(c, x, y, w, h, pos, z) { // kuyu tuglalari
const b = this.bake(`kuyu${z}:${w | 0}x${h | 0}`, w, h + 28, k => { k.fillStyle = '#1b0f22'; k.fillRect(0, 0, w, h + 28); k.fillStyle = TINTS[z].dark; for (let j = 0; j * 14 < h + 28; j++) for (let i = -1; i * 26 < w; i++) { rr(k, i * 26 + (j & 1) * 13 + 1, j * 14 + 1, 24, 12, 2); k.fill(); } });
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.drawImage(b, x, y - 28 + (((pos * 260) % 28) + 28) % 28, w, h + 28); c.restore();
  }
  panel(c, W, y, h) { c.drawImage(this.bake(`panel${h | 0}`, W, h + 2, k => { k.translate(0, 2); k.fillStyle = '#3a1730'; k.fillRect(0, 0, W, h); k.fillStyle = '#5b2338'; k.fillRect(0, 0, W, 8); k.strokeStyle = INK; k.lineWidth = 3; k.beginPath(); k.moveTo(0, 0); k.lineTo(W, 0); k.moveTo(0, 8); k.lineTo(W, 8); k.stroke(); k.fillStyle = GOLD; for (let x = 7; x < W; x += 12.5) { circle(k, x, 4, 1.5); k.fill(); } }), 0, y - 2, W, h + 2); }
  // Koridor: kat numarasi duvara boyali
  hall(z, n, i, w, h) {
    const zz = zoneOfFloor(z, n), T = TINTS[zz];
    return this.bake(`hall${zz}:${n}:${h | 0}`, w, h, c => {
      const fy = h - 46; const g = c.createRadialGradient(w / 2, h * .3, 20, w / 2, h * .4, w * .75); g.addColorStop(0, T.wall); g.addColorStop(1, T.dark); c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.save(); c.globalAlpha = .13; c.fillStyle = T.trim; for (let y = 16, j = 0; y < fy - 40; y += 24, j++) for (let x = (j % 2) * 15 + 6; x < w; x += 30) { if (zz === 0) { circle(c, x, y, 2.6); c.fill(); } else if (zz === 1) c.fill(new Path2D(`M${x} ${y - 6} q5 6 0 12 q-5 -6 0 -12`)); else if (zz === 2) { circle(c, x, y, 1.6); c.fill(); } else if (zz === 3) c.fillRect(x, 0, 2, fy); else { c.beginPath(); c.arc(x, y, 7, PI, 0); c.fill(); } } c.restore();
      // yer
      c.fillStyle = T.floor; c.fillRect(0, fy, w, h - fy); c.strokeStyle = 'rgba(40,10,30,.3)'; c.lineWidth = 1.6; for (let k = -6; k <= 14; k++) { c.beginPath(); c.moveTo(w / 2 + (k - 4) * 34, fy); c.lineTo(w / 2 + (k - 4) * 52, h); c.stroke(); } c.beginPath(); c.moveTo(0, fy + 18); c.lineTo(w, fy + 18); c.stroke();
      const sh = c.createLinearGradient(0, h - 14, 0, h); sh.addColorStop(0, 'rgba(20,5,25,0)'); sh.addColorStop(1, 'rgba(20,5,25,.55)'); c.fillStyle = sh; c.fillRect(0, h - 14, w, 14);
      // lambri
      c.fillStyle = T.panel; c.fillRect(0, fy - 38, w, 38); c.strokeStyle = INK; c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, fy - 38); c.lineTo(w, fy - 38); c.moveTo(0, fy); c.lineTo(w, fy); c.stroke(); c.fillStyle = T.trim; for (let x = 8; x < w; x += 12) { circle(c, x, fy - 32, 1.4); c.fill(); }
      // kat numarasi
      c.globalAlpha = .9; text(c, floorLabel(n), w / 2, h * .36, h * .42, T.trim, { st: T.dark, lw: 10 }); c.globalAlpha = 1;
      door(c, 34, fy, T, h, i); door(c, w - 34, fy, T, h, i + 1); props(c, zz, i, w, fy, h, T);
      // tavan kirisi
      c.fillStyle = '#2a1430'; c.fillRect(0, 0, w, 9); c.fillStyle = GOLD; for (let x = 6; x < w; x += 14) { circle(c, x, 4.5, 1.6); c.fill(); }
    });
  }
}
function door(c, x, fy, T, h, i) {
  const H = min(150, h * .56), w = 50; c.save(); c.translate(x, fy); c.lineWidth = 2.6; c.strokeStyle = INK; c.fillStyle = T.dark; rr(c, -w / 2 - 5, -H - 5, w + 10, H + 5, [14, 14, 0, 0]); c.fill(); c.stroke();
  c.fillStyle = T.door; rr(c, -w / 2, -H, w, H, [10, 10, 0, 0]); c.fill(); c.stroke(); c.lineWidth = 1.8; for (const y of [-H + 12, -H * .46]) { rr(c, -w / 2 + 8, y, w - 16, H * .34, 4); c.stroke(); }
  c.fillStyle = GOLD; circle(c, x < 100 ? 18 : -18, -H * .5, 3.4); c.fill(); c.stroke(); for (let k = 0; k < 6; k++) { circle(c, cos(k / 6 * TAU) * 6, -H + 12 + H * .17 + sin(k / 6 * TAU) * 6, 1.4); c.fill(); }
  c.fillStyle = ['#e9b04a', '#d8e2c0', '#c65b7a'][i % 3]; c.fillRect(-w / 2 + 3, -1, w - 6, 7); c.strokeRect(-w / 2 + 3, -1, w - 6, 7); c.restore();
}
function props(c, z, i, w, fy, h, T) {
  c.save(); c.lineWidth = 2.2; c.strokeStyle = INK; const F = (d, f) => { const p = P2(d); c.fillStyle = f; c.fill(p); c.stroke(p); };
  const at = (x, y, fn, s = 1) => { c.save(); c.translate(x, y); c.scale(s, s); fn(); c.restore(); };
  const frame = (x, y, f) => at(x, y, () => { F('M-17 -21 L17 -21 L17 21 L-17 21Z', GOLD); F('M-12 -16 L12 -16 L12 16 L-12 16Z', f); circle(c, 0, -3, 6); c.fillStyle = T.dark; c.fill(); c.beginPath(); c.arc(0, 14, 9, PI, 0); c.fill(); });
  const pot = (x, col) => at(x, fy, () => { c.strokeStyle = '#2f7a4c'; c.lineWidth = 4; for (const a of [-1, -.4, .3, .9]) { c.beginPath(); c.moveTo(0, -20); c.quadraticCurveTo(a * 12, -44, a * 24, -46 + abs(a) * 8); c.stroke(); } c.strokeStyle = INK; c.lineWidth = 2.2; F('M-12 -22 L12 -22 L9 0 L-9 0Z', col); });
  const L = w * .27, R = w * .73, m = i % 3;
  if (z === 0) { if (m === 0) at(R, fy, () => { c.lineWidth = 3; for (const a of [-17, 17]) { circle(c, a, -13, 12); c.stroke(); } c.strokeStyle = '#d8442f'; c.lineWidth = 4; c.beginPath(); c.moveTo(-17, -13); c.lineTo(-7, -34); c.lineTo(12, -34); c.lineTo(2, -13); c.lineTo(-7, -34); c.moveTo(17, -13); c.lineTo(11, -42); c.lineTo(18, -44); c.stroke(); }); if (m === 1) { pot(L, '#d8442f'); frame(R, h * .3, '#f3d9a4'); } if (m === 2) { at(L, h * .22, () => { c.beginPath(); c.moveTo(-34, 0); c.quadraticCurveTo(0, 14, 34, 0); c.stroke(); F('M-24 4 L-8 8 L-9 30 L-25 26Z', KREM); F('M0 8 L14 7 L12 16 L16 34 L-2 34 L2 16Z', '#e9b04a'); }); pot(R, '#e9b04a'); } }
  if (z === 1) { frame(L, h * .28, '#cfe0c8'); if (m !== 1) frame(R, h * .24, '#f3d9a4'); if (m === 1) at(R, h * .26, () => { circle(c, 0, 0, 17); c.fillStyle = KREM; c.fill(); c.stroke(); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -11); c.moveTo(0, 0); c.lineTo(7, 4); c.stroke(); }); pot(m ? L : R, '#2f6d66'); }
  if (z === 2) { at(L, h * .27, () => { F('M-20 24 L-20 -12 Q0 -36 20 -12 L20 24Z', '#17153a'); circle(c, 5, -6, 8); c.fillStyle = '#ffeeb0'; c.fill(); circle(c, 1, -8, 7); c.fillStyle = '#17153a'; c.fill(); c.beginPath(); c.moveTo(0, -24); c.lineTo(0, 24); c.moveTo(-20, 4); c.lineTo(20, 4); c.stroke(); }); if (m) at(R, fy, () => { F('M-16 0 L-13 -16 L13 -16 L16 0Z', '#d08a35'); F('M-12 -16 Q-14 -40 0 -40 Q14 -40 12 -16Z', '#8a6fc0'); for (const a of [-5, 5]) { circle(c, a, -30, 4.4); c.fillStyle = '#ffeeb0'; c.fill(); c.stroke(); circle(c, a, -30, 1.6); c.fillStyle = INK; c.fill(); } }); else at(R, h * .3, () => { circle(c, 0, 0, 16); c.fillStyle = '#ffeeb0'; c.fill(); c.stroke(); c.beginPath(); c.moveTo(0, 0); c.lineTo(8, -7); c.moveTo(0, 0); c.lineTo(-3, -8); c.stroke(); }); }
  if (z === 3) { c.strokeStyle = 'rgba(240,250,230,.65)'; c.lineWidth = 1.3; for (const [x, s] of [[62, 1], [w - 62, -1]]) { for (let k = 0; k < 5; k++) { c.beginPath(); c.moveTo(x, 9); c.lineTo(x + s * cos(k * .39) * 52, 9 + sin(k * .39) * 52); c.stroke(); } for (const r of [18, 32, 46]) { c.beginPath(); for (let k = 0; k < 5; k++) { const X = x + s * cos(k * .39) * r, Y = 9 + sin(k * .39) * r; k ? c.quadraticCurveTo(x + s * cos(k * .39 - .2) * r * .85, 9 + sin(k * .39 - .2) * r * .85, X, Y) : c.moveTo(X, Y); } c.stroke(); } } c.strokeStyle = INK; c.lineWidth = 2.2; c.save(); c.translate(m ? L : R, h * .34); c.rotate(.22); c.translate(-(m ? L : R), -h * .34); frame(m ? L : R, h * .34, '#a9c9c0'); c.restore(); at(m ? R : L, fy, () => { F('M-3 0 L-3 -46 L3 -46 L3 0Z', GOLD); F('M-18 -42 L18 -42 L18 -37 L-18 -37Z', GOLD); for (const a of [-15, 0, 15]) { F(`M${a - 3} -42 L${a - 3} -56 L${a + 3} -56 L${a + 3} -42Z`, KREM); c.fillStyle = '#9fe6cf'; circle(c, a, -61, 4); c.fill(); } }); }
  if (z === 4) { at(w / 2, h * .33, () => { c.globalCompositeOperation = 'destination-over'; }, 1); for (const [x, y, s] of [[L, h * .2, 1], [R, h * .3, .8]]) at(x, y, () => F('M-24 10 Q-34 6 -28 -4 Q-20 -12 -12 -6 Q-4 -20 10 -10 Q26 -12 26 2 Q26 11 16 10Z', '#fff4dc'), s); pot(m % 2 ? R : L, '#27717c'); if (m === 1) at(L, fy, () => { F('M-3 0 L3 0 L3 -58 L-3 -58Z', KREM); c.save(); c.translate(0, -58); c.fillStyle = '#d8442f'; for (let k = 0; k < 4; k++) { c.rotate(PI / 2); c.beginPath(); c.moveTo(0, 0); c.lineTo(18, -9); c.lineTo(18, 4); c.closePath(); c.fill(); c.stroke(); } c.restore(); }); }
  if (z === 5) { const g = c.createRadialGradient(w / 2, h * .5, 10, w / 2, h * .5, w * .6); g.addColorStop(0, 'rgba(255,255,235,.95)'); g.addColorStop(1, 'rgba(255,240,190,.1)'); c.fillStyle = g; c.fillRect(0, 0, w, h); text(c, '50', w / 2, h * .36, h * .42, '#c8792a'); }
  c.restore();
}
void holes;
export { holes };
