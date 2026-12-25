// Isik ve golge: hepsi bir kez pisirilir, karede yalniz resim basilir (gradyan ve blur yok).
import { canvas, TAU } from './kit.js';
const { sin, max } = Math, kap = new Map();
function pis(key, w, h, fn) { let e = kap.get(key); if (!e) { e = canvas(w, h); fn(e.getContext('2d'), w, h); kap.set(key, e); } return e; }

// yumusak isik topu; renk 'r,g,b'
export function glow(c, x, y, r, col = '255,214,120', a = 1) {
  if (a <= 0) return;
  const s = pis('g' + col, 128, 128, k => { const g = k.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [q, v] of [[0, 1], [.18, .72], [.4, .32], [.7, .08], [1, 0]]) g.addColorStop(q, `rgba(${col},${v})`); k.fillStyle = g; k.fillRect(0, 0, 128, 128); });
  const o = c.globalAlpha; c.globalAlpha = o * Math.min(1, a); c.drawImage(s, x - r, y - r, r * 2, r * 2); c.globalAlpha = o;
}
// lambadan asagi inen huzme
export function beam(c, x, y, len, a, t) {
  const s = pis('huzme', 256, 256, (k, w, h) => {
    for (const [mid, yar, v] of [[0, .46, .34], [-.2, .07, .22], [.13, .1, .2], [.3, .05, .16]]) { const g = k.createLinearGradient(0, 0, 0, h); g.addColorStop(0, `rgba(255,246,205,${v})`); g.addColorStop(.55, `rgba(255,232,170,${v * .5})`); g.addColorStop(1, 'rgba(255,220,150,0)'); k.fillStyle = g; k.filter = 'none'; for (let i = 0; i < 5; i++) { const q = yar * (1 - i * .14); k.globalAlpha = .3; k.beginPath(); k.moveTo(w / 2 - 5, 0); k.lineTo(w / 2 + 5, 0); k.lineTo(w * (.5 + mid + q), h); k.lineTo(w * (.5 + mid - q), h); k.fill(); } }
  });
  c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = a * (.93 + sin(t * 2.1) * .07); c.drawImage(s, x - len * .75, y, len * 1.5, len); c.restore();
}
// isikta yuzen tozlar
export function motes(c, x, y, w, h, t, a, n = 14) {
  for (let i = 0; i < n; i++) { const q = (t * (.018 + (i % 5) * .006) + i * .137) % 1, px = x + ((i * 73 % 100) / 100 + sin(t * .4 + i * 2.1) * .05) * w, py = y + h * (1 - q); glow(c, px, py, 2.2 + i % 3, '255,250,215', a * sin(q * Math.PI) * (.5 + .5 * sin(t * 1.3 + i))); }
}
// kenar karartmasi: goz sahnenin ortasina gitsin
export function vignette(c, w, h, a = 1) {
  const s = pis('kenar', 96, 160, (k, W, H) => { k.translate(W / 2, H / 2); k.scale(W / 2, H / 2); const g = k.createRadialGradient(0, 0, .62, 0, 0, 1.42); g.addColorStop(0, 'rgba(24,6,34,0)'); g.addColorStop(1, 'rgba(24,6,34,.72)'); k.fillStyle = g; k.fillRect(-1, -1, 2, 2); });
  c.globalAlpha = a; c.drawImage(s, 0, 0, w, h); c.globalAlpha = 1;
}
// Kuklalarin perdeye dusen golgesi: hepsi kucuk bir tuvale cizilir, tek renge boyanir, buyutulunce yumusar.
export class ShadowLayer {
  constructor() { this.cv = canvas(8, 8); this.c = this.cv.getContext('2d'); }
  // x,y,w,h: bolge; fn(c): kuklalari ciz; (px,py): isigin yeri; k: buyume
  cast(c, x, y, w, h, px, py, k, col, a, fn) {
    const q = .4, W = Math.ceil(w * q), H = Math.ceil(h * q), l = this.c;
    if (this.cv.width !== W || this.cv.height !== H) { this.cv.width = W; this.cv.height = H; } else { l.setTransform(1, 0, 0, 1, 0, 0); l.clearRect(0, 0, W, H); }
    l.setTransform(q, 0, 0, q, -x * q, -y * q); l.lineJoin = l.lineCap = 'round'; fn(l);
    l.setTransform(1, 0, 0, 1, 0, 0); l.globalCompositeOperation = 'source-in'; l.globalAlpha = 1; l.fillStyle = col; l.fillRect(0, 0, W, H); l.globalCompositeOperation = 'source-over';
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(px, py); for (const [s, b] of [[k, .55], [k + .022, .45]]) { c.globalAlpha = a * b; c.drawImage(this.cv, (x - px) * s, (y - py) * s, w * s, h * s); } c.restore();
  }
}
void TAU; void max;
