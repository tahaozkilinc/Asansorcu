// Sahne: kabin (perde), koridorlar, kuyu, mum, karsi agirlik, koruklu kapi.
import { INK, TAU, canvas, circle, rr, P2, clamp, lerp, text } from './kit.js';
import { glow } from './light.js';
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
  if (id === 'deniz') { // katmanli Bogaz: uzaktakiler solgun, yakindakiler koyu
    c.globalAlpha = 1; const u = h * .56, sx = w * .7, sy = h * .37, sehir = (y, al, col, hs) => { c.globalAlpha = al; c.fillStyle = col; c.beginPath(); c.moveTo(0, u); c.lineTo(0, y); for (const [x, q] of hs) c.quadraticCurveTo((x - .06) * w, y - q * h, x * w, y - q * h * .5); c.lineTo(w, u); c.fill(); };
    c.save(); c.globalCompositeOperation = 'overlay'; glow(c, sx, sy, w * .5, '255,170,110', 1); c.restore(); c.globalAlpha = .95; circle(c, sx, sy, 25); let g = c.createLinearGradient(0, sy - 25, 0, sy + 25); g.addColorStop(0, '#ffcf7a'); g.addColorStop(1, '#e8553f'); c.fillStyle = g; c.fill();
    sehir(h * .49, .4, '#c97a6a', [[.2, .05], [.42, .02], [.66, .06], [.86, .03], [1, .05]]); sehir(h * .52, .5, '#8f4c66', [[.12, .02], [.38, .05], [.6, .02], [.82, .05], [1, .02]]);
    const cami = (x, s, al, col) => { c.save(); c.globalAlpha = al; c.translate(x, h * .545); c.scale(s, s); c.fillStyle = col; c.fill(P2('M-46 0 L-46 -20 L-34 -20 Q-32 -30 -22 -30 Q-20 -48 0 -50 L0 -56 L1.4 -56 L1.4 -50 Q21 -48 23 -30 Q33 -30 35 -20 L47 -20 L47 0Z M-60 0 L-60 -62 L-61.5 -62 L-61.5 -65 L-60 -65 L-57.5 -80 L-55 -65 L-53.5 -65 L-53.5 -62 L-55 -62 L-55 0Z M56 0 L56 -62 L54.5 -62 L54.5 -65 L56 -65 L58.5 -80 L61 -65 L62.5 -65 L62.5 -62 L61 -62 L61 0Z')); c.fillStyle = '#ffd98a'; for (const X of [-38, -26, -14, -2, 10, 22, 34]) { circle(c, X + 2.5, -9, 1.8); c.fill(); } c.restore(); }; cami(w * .27, 1, .72, '#6d3358'); cami(w * .93, .5, .4, '#8f4c66');
    g = c.createLinearGradient(0, u - 6, 0, h); g.addColorStop(0, '#e79a63'); g.addColorStop(.2, '#5fa3a0'); g.addColorStop(1, '#17566e'); c.globalAlpha = .88; c.fillStyle = g; c.fillRect(0, u - 6, w, h - u + 6);
    for (let j = 0; j < 6; j++) { const y = u + 5 + j * j * 2.6 + j * 6; c.fillStyle = '#ffd9a0'; c.globalAlpha = .5 - j * .05; for (let i = 0; i < 3; i++) { const q = ((i * 47 + j * 31) % 40 - 20) * (.5 + j * .2); c.beginPath(); c.ellipse(sx + q, y + i * 3, 13 - i * 3, 1.3, 0, 0, TAU); c.fill(); } c.globalAlpha = .28; c.strokeStyle = '#d8f3e6'; c.lineWidth = 1.5; c.beginPath(); for (let x = -((j * 17) % 30); x < w; x += 34) { c.moveTo(x, y + 6); c.quadraticCurveTo(x + 8, y + 1, x + 17, y + 6); } c.stroke(); }
    c.save(); c.translate(w * .47, h * .62); c.globalAlpha = .85; c.fillStyle = '#4a1f3a'; c.fill(P2('M-24 0 L26 0 L18 9 L-16 9Z')); c.fillStyle = '#fff0d0'; c.fill(P2('M2 -2 L2 -38 L22 -3Z')); c.fillStyle = '#e4573d'; c.fill(P2('M-1 -2 L-1 -30 L-15 -3Z')); c.globalAlpha = .25; c.fillStyle = '#17263f'; c.beginPath(); c.ellipse(0, 12, 26, 2.6, 0, 0, TAU); c.fill(); c.restore();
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
    if (e) { this.cache.delete(key); this.cache.set(key, e); } // en son kullanilan en sona: ekrandaki hicbir resim atilmaz
    else { if (this.cache.size > 34) this.cache.delete(this.cache.keys().next().value); const cv = canvas(w * this.res, h * this.res), c = cv.getContext('2d'); c.scale(this.res, this.res); c.lineJoin = c.lineCap = 'round'; fn(c); e = cv; this.cache.set(key, e); }
    return e;
  }
  // sacagin tekrari: lamba ile biblo onun arkasindan sarkar
  sacak(c, x, y, w, h) { const b = sacakBoy(h) * 1.25 + 12; c.drawImage(this.bake(`sacak${w | 0}x${h | 0}`, w, b, k => sacak(k, w, h)), x, y, w, b); }
  // Kabin ici: arkadan aydinlanan perde
  cabinBack(c, x, y, W, H, d, light = 1, [w, h] = [W, H]) { // son iki sayi: pisirme boyu (buyuyup kuculen sahnede her karede yeniden boyanmasin)
    const b = this.bake(`cab${w | 0}x${h | 0}${d.duvar}${d.zemin}`, w, h, k => {
      const F = h > 200 ? 44 : 26, g = k.createRadialGradient(w / 2, h * .36, 10, w / 2, h * .45, max(w, h) * .72);
      g.addColorStop(0, '#fff3c4'); g.addColorStop(.3, '#ffd98a'); g.addColorStop(.62, '#ee9c4e'); g.addColorStop(1, '#8a3436');
      k.fillStyle = g; k.fillRect(0, 0, w, h); wallPattern(k, d.duvar, w, h - F); floorPattern(k, d.zemin, w, h - F, F); cabinDress(k, w, h, F);
    });
    c.drawImage(b, x, y, W, H);
    if (light < 1) { c.fillStyle = `rgba(40,8,45,${(1 - light) * .8})`; c.fillRect(x, y, W, H); }
  }
  cabinFrame(c, x, y, W, H, zone, [w, h] = [W, H]) {
    const m = 13, b = this.bake(`frame${w | 0}x${h | 0}z${zone}`, w + m * 2, h + m * 2 + 18, k => {
      k.translate(m, m + 18);
      const dis = new Path2D(`M${-m} ${h + m} L${-m} -4 Q${-m} ${-m} -2 ${-m} L${w * .3} ${-m} Q${w * .36} -30 ${w * .5} -30 Q${w * .64} -30 ${w * .7} ${-m} L${w + 2} ${-m} Q${w + m} ${-m} ${w + m} -4 L${w + m} ${h + m}Z`), ic = new Path2D(`M0 ${h} L${w} ${h} L${w} 14 Q${w} 0 ${w - 14} 0 L14 0 Q0 0 0 14Z`), hep = new Path2D(dis); hep.addPath(ic);
      const g = k.createLinearGradient(0, -30, 0, h + m); g.addColorStop(0, '#b0394c'); g.addColorStop(.12, '#84283f'); g.addColorStop(1, '#4d1730'); k.fillStyle = g; k.fill(hep, 'evenodd');
      k.save(); k.clip(hep, 'evenodd'); // oyma: disi aydinlik, ici golgeli
      k.lineWidth = 7; k.strokeStyle = 'rgba(255,170,130,.35)'; k.save(); k.translate(0, 1.4); k.stroke(dis); k.restore(); k.lineWidth = 9; k.strokeStyle = 'rgba(25,0,20,.42)'; k.stroke(ic);
      const al = k.createLinearGradient(0, -20, 0, h); al.addColorStop(0, '#fff0b4'); al.addColorStop(.25, '#e9b04a'); al.addColorStop(.6, '#b87324'); al.addColorStop(1, '#f0c565'); k.strokeStyle = '#3a1020'; k.lineWidth = 7.4; k.stroke(ic); k.strokeStyle = al; k.lineWidth = 5; k.stroke(ic); k.restore();
      k.strokeStyle = INK; k.lineWidth = 3; k.stroke(dis); k.lineWidth = 1.6; k.stroke(ic);
      const civi = (X, Y) => { circle(k, X, Y + .8, 2.4); k.fillStyle = 'rgba(20,0,16,.6)'; k.fill(); circle(k, X, Y, 2.1); k.fillStyle = GOLD; k.fill(); circle(k, X - .6, Y - .7, .8); k.fillStyle = '#fff4cc'; k.fill(); };
      for (let i = 1; i < 19; i++) { const yy = 12 + i * (h - 10) / 19; civi(-m / 2 - 1.5, yy); civi(w + m / 2 + 1.5, yy); }
      for (let i = 1; i < 23; i++) civi(8 + i * (w - 16) / 23, h + m / 2 + 1);
      for (let i = 1; i < 6; i++) { civi(16 + i * w * .045, -m / 2 - 1.5); civi(w - 16 - i * w * .045, -m / 2 - 1.5); }
      for (const [X, Y] of [[-m / 2, -1], [w + m / 2, -1], [-m / 2, h + m / 2], [w + m / 2, h + m / 2]]) { k.save(); k.translate(X, Y); for (let i = 0; i < 6; i++) { k.rotate(PI / 3); k.beginPath(); k.ellipse(0, -4.4, 2.5, 3.6, 0, 0, TAU); k.fillStyle = '#f3c25c'; k.fill(); k.strokeStyle = INK; k.lineWidth = 1; k.stroke(); } circle(k, 0, 0, 2.6); k.fillStyle = '#cf2f3a'; k.fill(); k.stroke(); k.restore(); }
    });
    const u = W / w, v = H / h; c.drawImage(b, x - m * u, y - (m + 18) * v, (w + m * 2) * u, (h + m * 2 + 18) * v);
  }
  mirror(c, x, y, h, hot, t) { // sag duvarda, yandan gorunen ayna
    c.save(); c.translate(x, y); c.lineWidth = 2.6; c.strokeStyle = INK;
    c.beginPath(); c.ellipse(-7, h * .47, 10, h * .29, 0, 0, TAU); c.fillStyle = GOLD; c.fill(); c.stroke();
    c.beginPath(); c.ellipse(-9, h * .47, 6, h * .25, 0, 0, TAU); c.fillStyle = hot ? '#ff9d8a' : '#c9f0ee'; c.fill(); c.stroke();
    c.save(); c.clip(); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 3; const q = (t * .25 % 1) * h; c.beginPath(); c.moveTo(-18, q + 20); c.lineTo(2, q - 6); c.moveTo(-18, q + 32); c.lineTo(2, q + 6); c.stroke(); c.restore();
    c.fillStyle = GOLD; for (const s of [-1, 1]) { circle(c, -7, h * .47 + s * h * .3, 5); c.fill(); c.stroke(); } c.restore();
  }
  gate(c, x, y, w, h, open) { // koruklu kapi iki yandan
    if (open >= .99) { // katlanmis koruk: pirinc cubuklar
      const b = this.bake(`koruk${h | 0}`, 9, h, k => { for (let i = 0; i < 3; i++) { const g = k.createLinearGradient(i * 3, 0, i * 3 + 3, 0); g.addColorStop(0, '#5e3212'); g.addColorStop(.4, '#f3cd77'); g.addColorStop(1, '#7a4516'); k.fillStyle = g; k.fillRect(i * 3, 0, 3, h); } for (let yy = 14; yy < h; yy += h / 7) { k.fillStyle = 'rgba(40,8,20,.7)'; k.fillRect(0, yy, 9, 1.6); circle(k, 4.5, yy + .8, 2); k.fillStyle = '#ffe9a8'; k.fill(); } k.fillStyle = INK; k.fillRect(8, 0, 1, h); });
      c.drawImage(b, x, y, 9, h); c.save(); c.translate(x + w, y); c.scale(-1, 1); c.drawImage(b, 0, 0, 9, h); c.restore(); return;
    }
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
    glow(c, 0, 30, 78, '255,248,205', .9 * light);
    if (id === 'ampul') { c.fillStyle = INK; c.fillRect(-4, 14, 8, 7); circle(c, 0, 28, 8); c.fillStyle = light > .5 ? '#fffbe0' : '#b98'; c.fill(); c.stroke(); }
    if (id === 'fener') { c.fillStyle = '#e4573d'; c.beginPath(); c.ellipse(0, 32, 19, 16, 0, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = 'rgba(28,15,32,.5)'; c.lineWidth = 1.2; for (const r of [6, 13]) { c.beginPath(); c.ellipse(0, 32, r, 16, 0, 0, TAU); c.stroke(); } c.fillStyle = GOLD; c.fillRect(-7, 14, 14, 4); c.fillRect(-7, 46, 14, 4); c.strokeStyle = '#e4573d'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 50); c.lineTo(sin(t * 2) * 2, 62); c.stroke(); }
    if (id === 'avize') { c.fillStyle = GOLD; c.beginPath(); c.moveTo(-34, 22); c.quadraticCurveTo(0, 46, 34, 22); c.quadraticCurveTo(0, 34, -34, 22); c.fill(); c.stroke(); for (let i = -2; i <= 2; i++) { const a = i * 16, b = 24 - abs(i) * -1 + (2 - abs(i)) * 5; c.fillStyle = '#fffbe0'; c.beginPath(); c.ellipse(a, b - 10, 4, 7 + sin(t * 9 + i) * .7, 0, 0, TAU); c.fill(); c.lineWidth = 1.5; c.stroke(); c.fillStyle = '#bfeceb'; c.beginPath(); c.moveTo(a, b + 4); c.lineTo(a + 3.5, b + 11); c.lineTo(a, b + 17 + sin(t * 3 + i)); c.lineTo(a - 3.5, b + 11); c.fill(); c.stroke(); } }
    if (id === 'ay') { c.fillStyle = '#fff3b0'; c.fill(P2('M4 14 Q-20 16 -18 36 Q-14 56 10 54 Q-6 46 -5 33 Q-4 20 4 14Z')); c.stroke(P2('M4 14 Q-20 16 -18 36 Q-14 56 10 54 Q-6 46 -5 33 Q-4 20 4 14Z')); for (const [a, b] of [[10, 26], [17, 38]]) { circle(c, a, b, 2 + sin(t * 4 + a) * .7); c.fill(); } }
    c.restore();
  }
  charm(c, id, x, y, t, sway) {
    c.save(); c.translate(x, y); c.lineWidth = 2; c.strokeStyle = INK; c.rotate(sway * 1.6); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 16); c.stroke();
    if (id === 'yok') for (const [col, lw] of [[INK, 4.4], [GOLD, 2]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 15); c.arc(0, 19, 4, -PI / 2, PI * .8); c.stroke(); }
    if (id === 'boncuk') { for (const [r, f] of [[13, '#1d4fa8'], [8.5, '#f7f4e6'], [5.5, '#5cb7e0'], [2.6, INK]]) { circle(c, 0, 29, r); c.fillStyle = f; c.fill(); if (r === 13) c.stroke(); } }
    if (id === 'kus') { c.strokeStyle = GOLD2; c.beginPath(); c.arc(0, 32, 16, PI, 0); c.lineTo(16, 50); c.lineTo(-16, 50); c.closePath(); c.fillStyle = 'rgba(255,240,180,.3)'; c.fill(); const hop = max(0, sin(t * 5)) * 3; c.save(); c.translate(0, 42 - hop); c.fillStyle = '#f6c21c'; c.strokeStyle = INK; c.lineWidth = 1.6; c.beginPath(); c.ellipse(0, 0, 7, 5.5, -.3, 0, TAU); c.fill(); c.stroke(); circle(c, 5, -5, 4); c.fill(); c.stroke(); c.fillStyle = '#e4573d'; c.beginPath(); c.moveTo(8.5, -6); c.lineTo(13, -4.5); c.lineTo(8.5, -3); c.fill(); circle(c, 6, -6, 1); c.fillStyle = INK; c.fill(); c.restore(); c.strokeStyle = INK; c.lineWidth = 1.5; c.beginPath(); c.arc(0, 32, 16, PI, 0); c.lineTo(16, 50); c.lineTo(-16, 50); c.closePath(); for (const a of [-8, 0, 8]) { c.moveTo(a, 18); c.lineTo(a, 50); } c.stroke(); }
    if (id === 'saat') { c.fillStyle = '#7a4526'; c.fill(P2('M-15 28 L0 13 L15 28 L15 52 L-15 52Z')); c.stroke(P2('M-15 28 L0 13 L15 28 L15 52 L-15 52Z')); circle(c, 0, 39, 9); c.fillStyle = KREM; c.fill(); c.stroke(); c.beginPath(); c.moveTo(0, 39); c.lineTo(cos(t) * 6, 39 + sin(t) * 6); c.moveTo(0, 39); c.lineTo(cos(t * .1) * 4, 39 + sin(t * .1) * 4); c.stroke(); c.save(); c.translate(0, 52); c.rotate(sin(t * 4) * .4); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 15); c.stroke(); circle(c, 0, 17, 4); c.fillStyle = GOLD; c.fill(); c.stroke(); c.restore(); }
    c.restore();
  }
  // mum: kalan sure
  candle(c, x, top, bottom, frac, t, hurry) {
    const H = bottom - top, h = max(5, (H - 26) * frac), y = bottom - h; c.save(); c.lineWidth = 2; c.strokeStyle = INK; c.lineJoin = 'round';
    c.fillStyle = GOLD; c.beginPath(); c.moveTo(x - 11, bottom); c.lineTo(x + 11, bottom); c.lineTo(x + 7, bottom + 7); c.lineTo(x - 7, bottom + 7); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = KREM; c.beginPath(); c.moveTo(x - 6.5, bottom); c.lineTo(x - 6.5, y + 3); c.quadraticCurveTo(x - 3, y - 2, x, y + 1); c.quadraticCurveTo(x + 4, y - 2, x + 6.5, y + 3); c.lineTo(x + 6.5, bottom); c.fill(); c.fillStyle = 'rgba(150,70,60,.3)'; c.fillRect(x + 1.5, y + 3, 5, h - 3); c.fillStyle = 'rgba(255,190,90,.5)'; c.fillRect(x - 6.5, y + 2, 13, min(h - 2, 12)); c.stroke();
    c.strokeStyle = '#d9b98a'; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 3, y + 5); c.lineTo(x - 3, y + min(h * .6, 16)); c.moveTo(x + 3, y + 5); c.lineTo(x + 3, y + min(h * .5, 9)); c.stroke();
    const f = sin(t * 13) * .5 + sin(t * 21.7) * .5, S = hurry ? 1.25 + sin(t * 18) * .25 : 1;
    glow(c, x, y - 9, (72 + f * 4) * S, '255,150,60', .5); glow(c, x, y - 9, 30 * S, '255,224,130', .8);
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
const b = this.bake(`kuyu${z}:${w | 0}x${h | 0}`, w, h + 28, k => { k.fillStyle = '#1b0f22'; k.fillRect(0, 0, w, h + 28); for (let j = 0; j * 14 < h + 28; j++) for (let i = -1; i * 26 < w; i++) { const bx = i * 26 + (j & 1) * 13 + 1, by = j * 14 + 1, q = ((i + 9) * 37 + ((j & 1) + 3) * 91) % 17 / 17; rr(k, bx, by, 24, 12, 2); k.fillStyle = TINTS[z].dark; k.fill(); k.fillStyle = q > .5 ? `rgba(255,220,180,${(q - .5) * .2})` : `rgba(15,0,30,${(.5 - q) * .6})`; k.fill(); k.fillStyle = 'rgba(255,225,190,.13)'; k.fillRect(bx + 2, by + .6, 20, 1.4); k.fillStyle = 'rgba(10,0,20,.3)'; k.fillRect(bx + 2, by + 10, 20, 1.8); } });
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.drawImage(b, x, y - 28 + (((pos * 260) % 28) + 28) % 28, w, h + 28); c.restore();
  }
  panel(c, W, y, h) { c.drawImage(this.bake(`panel${h | 0}`, W, h + 2, k => { k.translate(0, 2); k.fillStyle = '#3a1730'; k.fillRect(0, 0, W, h); k.fillStyle = '#5b2338'; k.fillRect(0, 0, W, 8); k.strokeStyle = INK; k.lineWidth = 3; k.beginPath(); k.moveTo(0, 0); k.lineTo(W, 0); k.moveTo(0, 8); k.lineTo(W, 8); k.stroke(); k.fillStyle = GOLD; for (let x = 7; x < W; x += 12.5) { circle(k, x, 4, 1.5); k.fill(); } }), 0, y - 2, W, h + 2); }
  // Koridor: kat numarasi duvara boyali
  hall(z, n, i, w, h) {
    const zz = zoneOfFloor(z, n), T = TINTS[zz];
    return this.bake(`hall${zz}:${n}:${h | 0}`, w, h, c => {
      const fy = h - 46, wy = fy - 44, R = this.res, H = min(150, h * .56), golge = (a, b, y) => { c.shadowColor = `rgba(24,4,34,${a})`; c.shadowBlur = b * R; c.shadowOffsetY = y * R; }, yok = () => { c.shadowColor = 'transparent'; };
      const g = c.createLinearGradient(0, 0, 0, fy); g.addColorStop(0, T.dark); g.addColorStop(.45, T.wall); g.addColorStop(1, T.wall); c.fillStyle = g; c.fillRect(0, 0, w, fy);
      // kabartma duvar kagidi: once golge, sonra isik
      for (const [dy, col, al] of [[1.2, '#1c0320', .2], [0, T.trim, .2]]) { c.save(); c.translate(0, dy); c.globalAlpha = al; c.fillStyle = c.strokeStyle = col; c.lineWidth = 1.5; for (let y = 24, j = 0; y < wy; y += 26, j++) for (let x = (j % 2) * 17 + 8; x < w + 10; x += 34) motif(c, zz, x, y, j); if (zz === 3) for (let x = 8; x < w; x += 17) c.fillRect(x, 0, 1.6, wy); c.restore(); }
      // isik: ortada genis hale, kapi ustu lambalarindan asagi sizan
      c.save(); c.globalCompositeOperation = 'overlay'; glow(c, w / 2, h * .52, w * .52, '255,236,190', .85); for (const x of [34, w - 34]) glow(c, x, fy - H - 6, 96, '255,226,160', .9); c.restore();
      zemin(c, T, zz, w, fy, h);
      // lambri: kabartma panolar
      const lg = c.createLinearGradient(0, wy, 0, fy); lg.addColorStop(0, T.panel); lg.addColorStop(1, T.dark); c.fillStyle = lg; c.fillRect(0, wy, w, fy - wy);
      for (let x = -9; x < w; x += 48) { rr(c, x + 5, wy + 12, 38, 21, 3); c.fillStyle = 'rgba(20,0,30,.22)'; c.fill(); rr(c, x + 5, wy + 13.4, 38, 21, 3); c.strokeStyle = 'rgba(255,240,210,.2)'; c.lineWidth = 1.2; c.stroke(); rr(c, x + 9, wy + 16, 30, 13, 2); c.fillStyle = T.panel; c.fill(); }
      c.fillStyle = T.trim; c.fillRect(0, wy - 1, w, 6); c.fillStyle = 'rgba(40,5,40,.42)'; c.fillRect(0, wy + 2.4, w, 2.6); c.fillStyle = T.panel; c.fillRect(0, fy - 7, w, 7); c.fillStyle = 'rgba(255,240,210,.28)'; c.fillRect(0, fy - 7, w, 1.4);
      c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(0, wy - 1.6); c.lineTo(w, wy - 1.6); c.moveTo(0, fy); c.lineTo(w, fy); c.stroke();
      // kat numarasi: duvara asili, altindan golge verir
      golge(.5, 7, 4); text(c, floorLabel(n), w / 2, h * .36, h * .42, T.dark, { st: T.dark, lw: 11 }); yok(); const ng = c.createLinearGradient(0, h * .18, 0, h * .54); ng.addColorStop(0, '#fff4d2'); ng.addColorStop(.35, T.trim); ng.addColorStop(1, T.trim); text(c, floorLabel(n), w / 2, h * .36, h * .42, ng);
      golge(.45, 6, 4); props(c, zz, i, w, fy, h, T); door(c, 34, fy, T, h, i); door(c, w - 34, fy, T, h, i + 1); yok();
      for (const x of [34, w - 34]) aplik(c, x, fy - H - 17);
      // koseler ve kenarlar
      const kose = (x0, y0, x1, y1, a) => { const q = c.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, `rgba(24,4,36,${a})`); q.addColorStop(1, 'rgba(24,4,36,0)'); c.fillStyle = q; c.fillRect(0, 0, w, h); }; kose(0, 9, 0, 46, .5); kose(0, 0, 40, 0, .34); kose(w, 0, w - 40, 0, .34); kose(0, h, 0, h - 20, .5);
      // tavan kornisi
      c.fillStyle = '#2a1430'; c.fillRect(0, 0, w, 10); c.fillStyle = '#5b2338'; c.fillRect(0, 0, w, 7); c.fillStyle = 'rgba(255,190,150,.3)'; c.fillRect(0, 0, w, 1.4); for (let x = 6; x < w; x += 14) { circle(c, x, 4, 1.8); c.fillStyle = GOLD; c.fill(); circle(c, x - .5, 3.4, .6); c.fillStyle = '#fff4cc'; c.fill(); }
    });
  }
  // pirinc kat dugmesi: durumlari bir kez pisirilir
  button(c, x, y, r, st) {
    const m = 5, q = this.bake(`dugme${r.toFixed(1)}${st}`, r * 2 + m * 2, r * 2 + m * 2 + 4, k => { k.translate(r + m, r + m); const [a, b, d] = { hedef: ['#fffbe0', '#ffe88c', '#f0b23a'], yanik: ['#fff3b0', '#ffc93f', '#d98420'], burada: ['#fffaf0', '#dccbad', '#a08a72'], bos: ['#f0c27a', '#b97f35', '#74451c'] }[st];
      circle(k, 0, 3.4, r + 1.5); k.fillStyle = 'rgba(10,0,14,.75)'; k.fill(); let g = k.createLinearGradient(0, -r, 0, r); g.addColorStop(0, '#ffe6a4'); g.addColorStop(.5, '#a8671f'); g.addColorStop(1, '#5e3212'); circle(k, 0, 0, r); k.fillStyle = g; k.fill(); k.strokeStyle = INK; k.lineWidth = 2.6; k.stroke();
      g = k.createRadialGradient(-r * .25, -r * .45, r * .1, 0, 0, r * .95); g.addColorStop(0, a); g.addColorStop(.5, b); g.addColorStop(1, d); circle(k, 0, 0, r - 4.4); k.fillStyle = g; k.fill(); k.strokeStyle = 'rgba(50,14,20,.75)'; k.lineWidth = 1.6; k.stroke();
      k.beginPath(); k.ellipse(0, -r * .5, r * .5, r * .2, 0, 0, TAU); k.fillStyle = 'rgba(255,255,255,.34)'; k.fill(); for (let i = 0; i < 16; i++) { circle(k, cos(i / 16 * TAU) * (r - 2.3), sin(i / 16 * TAU) * (r - 2.3), .9); k.fillStyle = 'rgba(50,14,20,.65)'; k.fill(); } });
    c.drawImage(q, x - r - m, y - r - m, r * 2 + m * 2, r * 2 + m * 2 + 4);
  }
  // bina cephesi: 120 birimlik tugla dosemesi
  brick(col, w) { return this.bake(`tugla${col}`, w, 120, k => { k.fillStyle = col; k.fillRect(0, 0, w, 120); k.fillStyle = 'rgba(30,8,36,.3)'; k.fillRect(0, 0, w, 120); for (let j = 0; j < 8; j++) for (let i = -1; i < w / 36; i++) { const x = i * 36 + (j & 1) * 18 + 1, y = j * 15 + 1, q = (i * 29 + j * 53 + 60) % 13 / 13; rr(k, x, y, 34, 13, 2); k.fillStyle = col; k.fill(); k.fillStyle = q > .5 ? `rgba(255,235,200,${(q - .5) * .26})` : `rgba(40,0,50,${(.5 - q) * .3})`; k.fill(); k.fillStyle = 'rgba(255,240,210,.2)'; k.fillRect(x + 2, y + .6, 30, 1.3); k.fillStyle = 'rgba(40,5,40,.16)'; k.fillRect(x + 2, y + 11, 30, 1.6); } for (const [a, b] of [[0, 46], [w, w - 46]]) { const g = k.createLinearGradient(a, 0, b, 0); g.addColorStop(0, 'rgba(28,4,44,.55)'); g.addColorStop(1, 'rgba(28,4,44,0)'); k.fillStyle = g; k.fillRect(0, 0, w, 120); } }); }
}
function motif(c, z, x, y, j) {
  if (z === 0) { for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(x + cos(i * PI / 2) * 4, y + sin(i * PI / 2) * 4, 3.2, 1.7, i * PI / 2, 0, TAU); c.fill(); } }
  else if (z === 1) { c.beginPath(); c.moveTo(x, y - 9); c.quadraticCurveTo(x + 8, y, x, y + 9); c.quadraticCurveTo(x - 8, y, x, y - 9); c.stroke(); circle(c, x, y, 2); c.fill(); }
  else if (z === 2) { c.beginPath(); for (let i = 0; i < 8; i++) { const r = i & 1 ? 1.6 : j & 1 ? 4 : 6; c.lineTo(x + cos(i * PI / 4) * r, y + sin(i * PI / 4) * r); } c.fill(); }
  else if (z === 3) { if (j & 1) { circle(c, x + 1, y, 2.4); c.fill(); } }
  else { c.beginPath(); c.arc(x, y + 4, 9, PI, 0); c.moveTo(x + 5, y + 4); c.arc(x, y + 4, 5, 0, PI, true); c.stroke(); }
}
// perspektif doseme, hali ve isik yansimasi
function zemin(c, T, z, w, fy, h) {
  const X = (k, y) => w / 2 + k * lerp(32, 50, (y - fy) / (h - fy)); c.fillStyle = T.floor; c.fillRect(0, fy, w, h - fy); const m = fy + 17;
  for (let k = -7; k < 7; k++) for (const [a, b, s] of [[fy, m, 0], [m, h, 5]]) { const q = ((k + 8) * 31 + s * 17) % 11 / 11; c.beginPath(); c.moveTo(X(k, a), a); c.lineTo(X(k + 1, a), a); c.lineTo(X(k + 1, b), b); c.lineTo(X(k, b), b); c.closePath(); c.fillStyle = q > .5 ? `rgba(255,240,200,${(q - .5) * .34})` : `rgba(60,10,50,${(.5 - q) * .4})`; c.fill(); c.strokeStyle = 'rgba(50,10,40,.32)'; c.lineWidth = 1.2; c.stroke(); }
  const y0 = fy + 7, y1 = h - 7, q = (d, a) => { c.beginPath(); c.moveTo(X(-3.7 + d, y0), y0 + d * 14); c.lineTo(X(3.7 - d, y0), y0 + d * 14); c.lineTo(X(3.7 - d, y1), y1 - d * 14); c.lineTo(X(-3.7 + d, y1), y1 - d * 14); c.closePath(); c.fillStyle = a; c.fill(); };
  q(-.04, 'rgba(30,4,36,.35)'); q(0, T.trim); q(.12, T.dark); q(.2, T.door); c.save(); c.globalAlpha = .3; c.fillStyle = T.trim; for (let k = -3; k < 4; k++) { const x = X(k, h - 23), y = fy + 23; c.beginPath(); c.moveTo(x - 11, y); c.lineTo(x, y - 6); c.lineTo(x + 11, y); c.lineTo(x, y + 6); c.fill(); } c.restore();
  c.save(); c.globalCompositeOperation = 'overlay'; c.beginPath(); c.rect(0, fy, w, h - fy); c.clip(); c.translate(w / 2, fy + 16); c.scale(1, .22); glow(c, 0, 0, w * .56, '255,240,200', 1); c.restore();
  const g = c.createLinearGradient(0, fy, 0, fy + 12); g.addColorStop(0, 'rgba(30,4,36,.45)'); g.addColorStop(1, 'rgba(30,4,36,0)'); c.fillStyle = g; c.fillRect(0, fy, w, 12);
}
function aplik(c, x, y) { // kapi ustu lambasi
  c.save(); c.globalCompositeOperation = 'screen'; glow(c, x, y + 4, 52, '255,190,90', .75); c.restore(); c.lineWidth = 1.8; c.strokeStyle = INK; c.fillStyle = GOLD; rr(c, x - 7, y - 9, 14, 4, 2); c.fill(); c.stroke(); c.beginPath(); c.moveTo(x - 5, y - 5); c.quadraticCurveTo(x - 10, y + 5, x, y + 8); c.quadraticCurveTo(x + 10, y + 5, x + 5, y - 5); c.closePath(); c.fillStyle = '#fff3c0'; c.fill(); c.stroke();
}
// kabin ici: kadife sacak, supurgelik, kose golgeleri
function cabinDress(k, w, h, F) {
  const kose = (x0, y0, x1, y1, a) => { const g = k.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, `rgba(66,8,40,${a})`); g.addColorStop(1, 'rgba(66,8,40,0)'); k.fillStyle = g; k.fillRect(0, 0, w, h); };
  kose(0, 0, w * .13, 0, .55); kose(w, 0, w * .87, 0, .55); kose(0, 0, 0, h * .2, .5); kose(0, h, 0, h - F * .6, .3);
  let g = k.createLinearGradient(0, h - F - 14, 0, h - F); g.addColorStop(0, 'rgba(66,8,40,0)'); g.addColorStop(1, 'rgba(66,8,40,.4)'); k.fillStyle = g; k.fillRect(0, h - F - 14, w, 14);
  k.save(); k.globalCompositeOperation = 'overlay'; k.beginPath(); k.rect(0, h - F, w, F); k.clip(); k.translate(w / 2, h - F * .5); k.scale(1, .2); glow(k, 0, 0, w * .5, '255,244,205', 1); k.restore();
  sacak(k, w, h);
}
const sacakBoy = h => min(20, h * .07);
function sacak(k, w, h) {
  let g; const n = 9, s = w / n, H = sacakBoy(h); k.save(); k.shadowColor = 'rgba(50,0,30,.55)'; k.shadowBlur = 8; k.shadowOffsetY = 6; k.beginPath(); k.moveTo(0, 0); k.lineTo(0, H * .55); for (let i = 0; i < n; i++) k.quadraticCurveTo((i + .5) * s, H * 1.7, (i + 1) * s, H * .55); k.lineTo(w, 0); k.closePath(); k.fillStyle = '#a3203a'; k.fill(); k.shadowColor = 'transparent'; k.clip();
  for (let i = 0; i < n; i++) { g = k.createLinearGradient(i * s, 0, (i + 1) * s, 0); g.addColorStop(0, 'rgba(50,0,35,.6)'); g.addColorStop(.42, 'rgba(255,130,100,.34)'); g.addColorStop(1, 'rgba(50,0,35,.6)'); k.fillStyle = g; k.fillRect(i * s, 0, s + .5, H * 2); } k.restore();
  k.lineWidth = 3.6; for (const [col, lw] of [[INK, 4], [GOLD, 2.2]]) { k.strokeStyle = col; k.lineWidth = lw; k.beginPath(); k.moveTo(0, H * .55); for (let i = 0; i < n; i++) k.quadraticCurveTo((i + .5) * s, H * 1.7, (i + 1) * s, H * .55); k.stroke(); } for (let i = 1; i < n; i++) { circle(k, i * s, H * .55 + 2, 2.8); k.fillStyle = '#ffdf8c'; k.fill(); k.strokeStyle = INK; k.lineWidth = 1.2; k.stroke(); }
}
function door(c, x, fy, T, h, i) {
  const H = min(150, h * .56), w = 50, isik = i % 2 === 0, el = x < 100 ? 18 : -18; c.save(); c.translate(x, fy); c.lineWidth = 2.6; c.strokeStyle = INK; c.fillStyle = T.trim; rr(c, -w / 2 - 6, -H - 6, w + 12, H + 6, [15, 15, 0, 0]); c.fill(); c.shadowColor = 'transparent'; c.fillStyle = 'rgba(50,5,45,.45)'; rr(c, -w / 2 - 3, -H - 3, w + 6, H + 3, [12, 12, 0, 0]); c.fill(); rr(c, -w / 2 - 6, -H - 6, w + 12, H + 6, [15, 15, 0, 0]); c.stroke();
  rr(c, -w / 2, -H, w, H, [10, 10, 0, 0]); c.fillStyle = T.door; c.fill(); let g = c.createLinearGradient(0, -H, 0, 0); g.addColorStop(0, 'rgba(255,235,190,.32)'); g.addColorStop(.4, 'rgba(255,235,190,0)'); g.addColorStop(1, 'rgba(30,0,40,.42)'); c.fillStyle = g; c.fill(); c.stroke();
  // ust: buzlu cam, alt: kabartma pano
  const y1 = -H + 12, ph = H * .34, y2 = -H * .46; rr(c, -w / 2 + 8, y1, w - 16, ph, [9, 9, 3, 3]); g = c.createLinearGradient(0, y1, 0, y1 + ph); g.addColorStop(0, isik ? '#ffe9a6' : '#6b5a86'); g.addColorStop(1, isik ? '#e08f3c' : '#33264f'); c.fillStyle = g; c.fill(); c.lineWidth = 1.8; c.stroke(); c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, y1); c.lineTo(0, y1 + ph); c.moveTo(-w / 2 + 8, y1 + ph * .55); c.lineTo(w / 2 - 8, y1 + ph * .55); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.moveTo(-w / 2 + 11, y1 + ph * .5); c.lineTo(-w / 2 + 19, y1 + ph * .2); c.stroke();
  rr(c, -w / 2 + 8, y2, w - 16, ph, 3); c.fillStyle = 'rgba(30,0,40,.3)'; c.fill(); rr(c, -w / 2 + 12, y2 + 4, w - 24, ph - 8, 2); c.fillStyle = T.door; c.fill(); c.strokeStyle = 'rgba(255,240,210,.35)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-w / 2 + 12, y2 + 4.5); c.lineTo(w / 2 - 12, y2 + 4.5); c.moveTo(-w / 2 + 8, y2 + ph + 1); c.lineTo(w / 2 - 8, y2 + ph + 1); c.stroke();
  c.strokeStyle = INK; c.lineWidth = 1.8; circle(c, el, -H * .5, 3.6); c.fillStyle = GOLD; c.fill(); c.stroke(); circle(c, el - 1, -H * .5 - 1.2, 1.1); c.fillStyle = '#fff6d8'; c.fill();
  c.fillStyle = ['#d99a3c', '#a9b58c', '#a34a63'][i % 3]; c.beginPath(); c.moveTo(-w / 2 + 3, 0); c.lineTo(w / 2 - 3, 0); c.lineTo(w / 2 + 2, 8); c.lineTo(-w / 2 - 2, 8); c.closePath(); c.fill(); c.stroke(); c.restore();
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
  if (z === 5) { c.shadowColor = 'transparent'; const cx = w / 2, cy = h * .36, wy = fy - 45; c.save(); c.beginPath(); c.rect(0, 9, w, wy - 9); c.clip(); const g = c.createRadialGradient(cx, cy, 10, cx, cy, w * .56); g.addColorStop(0, 'rgba(255,248,205,.95)'); g.addColorStop(.45, 'rgba(255,232,160,.5)'); g.addColorStop(1, 'rgba(255,225,150,0)'); c.fillStyle = g; for (let k = 0; k < 24; k++) { const a = k / 24 * TAU; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + cos(a) * w, cy + sin(a) * w); c.lineTo(cx + cos(a + .13) * w, cy + sin(a + .13) * w); c.fill(); } c.restore(); glow(c, cx, cy, h * .42, '255,246,205', .9);
    for (const s of [-1, 1]) { const X = cx + s * h * .36; c.strokeStyle = '#7a3a1c'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(cx + s * h * .1, cy + h * .27); c.quadraticCurveTo(X + s * 8, cy + h * .2, X, cy - h * .16); c.stroke(); for (let k = 0; k < 6; k++) { const q = k / 5, lx = lerp(cx + s * h * .16, X, Math.sqrt(q)) + s * 3 * sin(q * PI), ly = cy + h * (.26 - q * .4); c.save(); c.translate(lx, ly); c.rotate(s * (.9 - q * .8)); c.beginPath(); c.ellipse(s * 5, -5, 4, 9, s * .5, 0, TAU); c.fillStyle = k % 2 ? '#2f7a4c' : '#4f9d4a'; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.4; c.stroke(); c.restore(); } } // defne dallari
    text(c, '50', cx, cy, h * .42, '#c4202f', { st: INK, lw: 13 }); const y = c.createLinearGradient(0, h * .18, 0, h * .54); y.addColorStop(0, '#ff6a4a'); y.addColorStop(1, '#a3203a'); text(c, '50', cx, cy, h * .42, y, { st: '#ffe9b0', lw: 6 }); }
  c.restore();
}
void holes;
export { holes };
