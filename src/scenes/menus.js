// Bina (ana ekran), Atolye, Sakinler defteri, Ayarlar ve 50. kat.
import { SHIFTS, ZONES, KINDS, RESIDENTS, UPGRADES, UP_ORDER, DECOR, STORY_AT } from '../core/data.js';
import { STORIES, RULES, ENDING } from '../core/stories.js';
import { fresh } from '../core/save.js';
import { INK, TAU, clamp, lerp, circle, rr, text, wrap, outBack, ease } from '../gfx/kit.js';
import { drawPuppet } from '../gfx/puppets.js';
import { TINTS, GOLD, GOLD2, KREM } from '../gfx/stage.js';
import { glow, vignette } from '../gfx/light.js';
import { icon } from '../gfx/icons.js';
import { ruleCard } from '../gfx/card.js';
import { audio } from '../audio.js';
import { haptics } from '../haptics.js';
import { Play } from './play.js';
import { defterCiz, defterNokta } from './defter.js';
import { doldur } from '../core/gorev.js';
import { T, getLang, vardiyaAdi } from '../core/dil.js';
const { sin, cos, abs, min, max, round, floor, PI } = Math;
const pose = (t, o = {}) => ({ t, mood: .6, fear: 0, blink: (t * .31 % 1) > .96 ? 1 : 0, gx: 0, gy: 0, patience: 1, talk: 0, ...o });

class Scroller { // atalete sahip dikey kaydirma
  constructor() { this.scrolls = true; this.s = 0; this.v = 0; this.maxS = 0; }
  down(x, y) { this.g = y; this.v = 0; }
  move(x, y) { if (this.g == null) return; const d = this.g - y; this.g = y; this.s += d * (this.s < 0 || this.s > this.maxS ? .4 : 1); this.v = d * 60; }
  up() { this.g = null; }
  glide(dt) { if (this.g != null) { this.v *= .8; return; } this.s += this.v * dt; this.v *= Math.exp(-dt * 3.4); if (this.s < 0) { this.s = lerp(this.s, 0, min(1, dt * 14)); this.v *= .8; } if (this.s > this.maxS) { this.s = lerp(this.s, this.maxS, min(1, dt * 14)); this.v *= .8; } }
}
export const nav = app => { const n = { home: () => new Home(app, n), play: i => new Play(app, i, n), shop: () => new Shop(app, n), folk: () => new Folk(app, n), ending: () => new Ending(app, n) }; return n; };

function header(A, c, title, back) {
  const { W } = A, y = A.st; c.fillStyle = '#5b2338'; c.fillRect(0, 0, W, y + 54); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(0, y + 54); c.lineTo(W, y + 54); c.stroke(); c.fillStyle = GOLD; for (let x = 7; x < W; x += 12.5) { circle(c, x, y + 48, 1.6); c.fill(); }
  A.btn('geri', 6, y, 52, 46, () => { A.click(); back(); }, (c, w, h) => icon.back(c, w / 2, h / 2, 22)); text(c, title, 62, y + 25, 32, KREM, { a: 'left', max: W - 86 - walletW(A, c) }); A.wallet(c, W - 14 - walletW(A, c), y + 5);
}
function walletW(A, c) { c.font = '24px Rakkas'; return c.measureText(String(round(A.showW ?? A.save.wallet))).width + 48; }

// ------------------------------------------------------------------ Bina
const ROW = 84;
export class Home extends Scroller {
  constructor(app, n) { super(); this.app = app; this.nav = n; }
  enter() { audio.play('ev'); audio.heat = .1; audio.rush = 1; audio.speed(0); audio.muffle(0); const Sv = this.app.save; doldur(Sv); if (Sv.next >= 6 && !Sv.hint.yorum && Sv.stars.filter(x => x > 2).length > 3) { Sv.hint.yorum = 1; this.app.store(); globalThis.webkit?.messageHandlers?.review?.postMessage(1); } this.layout(); const kapi = this.siradakiKapi(), y = kapi ? this.rows.find(r => r.gate === kapi).y : this.rowY(min(this.app.save.next, SHIFTS.length - 1)); this.s = clamp(y - this.app.H * .5 + 60, 0, this.maxS); this.carY = null; this.pop = 0; }
  layout() { // asagidan yukari satirlar
    this.rows = []; let y = 210; let z = -1; SHIFTS.forEach((sh, i) => { if (sh.z !== z) { z = sh.z; y += z ? 26 : 34; this.rows.push({ gate: z, y }); y += z ? 112 : 34; } this.rows.push({ i, y }); y += ROW; }); this.top = y + 260; this.maxS = max(0, this.top - this.app.H);
  }
  down(x, y) { if (!this.settings && !this.defter) super.down(x, y); }
  // bolge bitti, siradakinin kapisi kapali: ekranin ortasina o kapi gelir, para yetiyorsa buyuk dugme de onu acar
  siradakiKapi() { const S = this.app.save, z = SHIFTS[S.next]?.z; return z && !S.zones.includes(z) ? z : 0; }
  kapiAc(g) {
    const A = this.app, S = A.save, z = ZONES[g]; if (this.siradakiKapi() !== g || S.wallet < z.price) { audio.fx('nope'); haptics.play('nope'); A.bump['kapi' + g] = .6; return; }
    const y = A.H - this.rows.find(r => r.gate === g).y - 14 + this.s; S.wallet -= z.price; S.zones.push(g); A.store(); audio.fx('buy'); audio.fx('star', 2); haptics.play('star'); A.puff(195, y, 40, { col: ['#ffe27a', '#ff8a5c', '#8fe0d0'], v: 300 }); A.shake = .4;
  }
  rowY(i) { return this.rows.find(r => r.i === i).y; }
  update(dt) { this.glide(dt); this.pop = max(0, this.pop - dt); }
  open(i) { const S = this.app.save; return S.zones.includes(SHIFTS[i].z) && i <= S.next; }
  draw(c) {
    const A = this.app, S = A.save, { W, H } = A, t = A.t, Y = y => H - y + this.s, vis = (y, m) => Y(y) > -m && Y(y) < H + m; const g = c.createLinearGradient(0, Y(this.top), 0, Y(0)); g.addColorStop(0, S.ended ? '#f0a860' : '#1a1140'); g.addColorStop(.35, '#3a2264'); g.addColorStop(.75, '#a0466a'); g.addColorStop(1, '#f09a5c'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 60; i++) { const y = this.top * .42 + (i * 97 % 100) / 100 * this.top * .58; if (!vis(y, 5)) continue; const x = i * 151 % 390; circle(c, x, Y(y), 1 + (i % 3) * .6 + sin(t * 2 + i) * .4); c.fillStyle = '#ffeeb8'; c.fill(); }
    // uzak sehir
    const ay = Y(this.rowY(SHIFTS.length - 1) + 96) * .55 - 40, ax = 326; if (ay > -60 && ay < H) { glow(c, ax, ay, 96, '255,236,190', .7); circle(c, ax, ay, 22); c.fillStyle = '#fff3cf'; c.fill(); for (const [a, b, q] of [[-6, -4, 4], [5, 5, 5.5], [3, -9, 2.6]]) { circle(c, ax + a, ay + b, q); c.fillStyle = 'rgba(214,170,140,.4)'; c.fill(); } }
    for (const [kat, col, pay, boy] of [[.45, '#7a3c74', 260, 46], [.7, '#54265f', 215, 60], [.9, '#331547', 170, 40]]) { const sk = H - pay + this.s * kat; if (sk > H + 160) continue; c.fillStyle = col; c.beginPath(); c.moveTo(0, H + 10); for (let i = 0; i < 16; i++) { const x = i * 27 - 8, h = boy + (i * 53 + pay) % 70; c.lineTo(x, sk - h); if ((i + pay) % 4 === 0) c.lineTo(x + 13, sk - h - 14); c.lineTo(x + 27, sk - h); } c.lineTo(W, H + 10); c.fill(); c.fillStyle = `rgba(255,214,120,${kat * .75})`; for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) if ((i * 7 + j * 5 + pay) % 5 < 2) c.fillRect(i * 27 - 2 + (j & 1) * 9, sk - boy - (i * 53 + pay) % 70 + 10 + j * 15, 4, 6); }
    const bx = 34, bw = W - 68, roof = this.rowY(SHIFTS.length - 1) + 96; let gateNext = null;
    // govde: bolge bolge
    for (let z = 0; z < 6; z++) { const y0 = z ? this.rows.find(r => r.gate === z).y - 34 : 120, nx = this.rows.find(r => r.gate === z + 1), y1 = nx ? nx.y - 34 : roof, T = TINTS[z], un = S.zones.includes(z); if (Y(y1) > H || Y(y0) < 0) continue; const tg = A.stage.brick(un ? T.wall : '#4a3558', bw); c.save(); c.beginPath(); c.rect(bx, Y(y1), bw, y1 - y0); c.clip(); for (let yy = Y(y0) - 120; yy > Y(y1) - 120; yy -= 120) if (yy < H && yy > -120) c.drawImage(tg, bx, yy, bw, 120); c.fillStyle = 'rgba(28,4,44,.3)'; c.fillRect(bx, Y(y1), bw, 7); c.restore(); c.strokeStyle = INK; c.lineWidth = 3.4; c.strokeRect(bx, Y(y1), bw, y1 - y0); }
    // asansor kuyusu
    const cx = 195; c.fillStyle = '#1d0f26'; c.fillRect(cx - 29, Y(roof - 10), 58, roof - 130); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(cx - 29, Y(roof - 10), 58, roof - 130); c.strokeStyle = 'rgba(233,176,74,.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(cx - 21, Y(130)); c.lineTo(cx - 21, Y(roof - 10)); c.moveTo(cx + 21, Y(130)); c.lineTo(cx + 21, Y(roof - 10)); c.stroke();
    const target = this.rowY(min(S.next, SHIFTS.length - 1)); this.carY = this.carY == null ? target : lerp(this.carY, target, .06);
    if (vis(this.carY, 80) || Y(this.carY) > 0) { c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(195, Y(this.carY) - 38); c.lineTo(195, max(-10, Y(roof - 10))); c.stroke(); }
    for (const r of this.rows) {
      if (r.gate != null) { if (r.gate === 0 || !vis(r.y, 90)) continue; const z = ZONES[r.gate], un = S.zones.includes(r.gate), y = Y(r.y + 14); const prevDone = S.next >= SHIFTS.findIndex(s => s.z === r.gate), prevZ = S.zones.includes(r.gate - 1); if (!un && prevZ) gateNext = r;
        const wide = 268; A.btn('kapi' + r.gate, 195 - wide / 2, y - 36, wide, 66, () => { if (un) return; this.kapiAc(r.gate); }, (c, w, h) => { const ready = !un && prevZ && prevDone && S.wallet >= z.price; A.tag(c, w, h, un ? TINTS[r.gate].door : ready ? '#d08a35' : '#3b2348'); text(c, r.gate === 5 && !un ? '50. Kat: ?' : z.name, w / 2, un ? h / 2 + 2 : 23, 25, KREM, { max: w - 30 }); if (!un) { icon.lock(c, 30, h / 2 - 2, 17); if (prevDone && prevZ) { icon.coin(c, w / 2 - 34, 46, 9); text(c, String(z.price), w / 2 - 20, 47, 21, S.wallet >= z.price ? '#fff0b0' : '#c9a0b8', { a: 'left' }); } else text(c, 'önce alttaki kat', w / 2, 46, 15, '#c9a0b8', { font: 'Alegreya', w: 500 }); } }); continue; }
      if (!vis(r.y, 60)) continue; const i = r.i, sh = SHIFTS[i], y = Y(r.y), op = this.open(i), cur = i === min(S.next, SHIFTS.length - 1) && op, st = S.stars[i] || 0, zu = S.zones.includes(sh.z);
      const side = i % 2 ? 1 : -1, X = 195 + side * 88; A.btn('v' + i, X - 44, y - 38, 88, 78, () => { if (op) { A.click(); A.go(() => this.nav.play(i)); } else { audio.fx('nope'); haptics.play('nope'); } }, (c, w, h) => { const ww = 60, x = (w - ww) / 2, k = cur ? 1 + sin(t * 4) * .03 : 1; c.translate(w / 2, h / 2); c.scale(k, k); c.translate(-w / 2, -h / 2); if (op) glow(c, w / 2, 32, cur ? 84 : 70, '255,205,105', cur ? 1 : .7);
        c.beginPath(); c.moveTo(x, 58); c.lineTo(x, 26); c.arc(w / 2, 26, ww / 2, PI, 0); c.lineTo(x + ww, 58); c.closePath(); c.fillStyle = op ? '#ffd98a' : '#2e1c3e'; c.fill(); c.save(); c.clip(); if (op) glow(c, w / 2, 14, 40, '255,250,220', .9); c.fillStyle = 'rgba(70,8,50,.3)'; c.fillRect(x, -6, 5, 70); c.fillRect(x, -6, ww, 5); const who = sh.yeni[0] || sh.script[0].k; if (op) { c.translate(w / 2 - 4, 47); A.head(c, who, 0, 0, .82, { mood: st ? .8 : .2 }); } else if (zu) { icon.lock(c, w / 2, 30, 13); } else { c.strokeStyle = 'rgba(120,90,140,.6)'; c.lineWidth = 3; for (let q = 6; q < 58; q += 7) { c.beginPath(); c.moveTo(x, q); c.lineTo(x + ww, q); c.stroke(); } } c.restore(); c.strokeStyle = INK; c.lineWidth = 3.4; c.stroke(); rr(c, x - 7, 56, ww + 14, 9, 3); c.fillStyle = op ? '#cf2f3a' : '#5a4468'; c.fill(); c.stroke(); if (op) { circle(c, x, 10, 12); c.fillStyle = cur ? '#ffcf4d' : KREM; c.fill(); c.lineWidth = 2.4; c.stroke(); text(c, String(i + 1), x, 11, 15, INK); for (let q = 0; q < 3; q++) icon.lamp(c, w / 2 - 20 + q * 20, 72, 13, st > q, t + q); } });
    }
    // kabin
    if (vis(this.carY, 80)) { const y = Y(this.carY) + sin(t * 1.5) * 1.5; c.lineWidth = 3; rr(c, 171, y - 38, 48, 74, 6); c.fillStyle = '#ffd98a'; c.fill(); c.save(); c.clip(); c.translate(195, y + 33); c.scale(.36, .36); const ks = Object.keys(S.met); drawPuppet(A.rig, c, ks.length ? ks[floor(t / 6) % ks.length].replace('piyano', 'cino') : 'muzeyyen', pose(t)); c.restore(); c.strokeStyle = '#6d2436'; c.lineWidth = 6; c.stroke(); c.strokeStyle = INK; c.lineWidth = 2; rr(c, 168, y - 41, 54, 80, 8); c.stroke(); }
    // cati
    if (vis(roof + 60, 260)) { const y = Y(roof); c.fillStyle = '#6d2436'; c.strokeStyle = INK; c.lineWidth = 3.4; c.beginPath(); c.moveTo(bx - 12, y); c.quadraticCurveTo(110, y - 20, 150, y - 78); c.quadraticCurveTo(195, y - 130, 240, y - 78); c.quadraticCurveTo(280, y - 20, bx + bw + 12, y); c.closePath(); c.fill(); c.stroke(); c.fillStyle = GOLD; for (let i = 0; i < 24; i++) { circle(c, bx - 2 + i * 14.2, y - 7, 2); c.fill(); } const gl = c.createRadialGradient(195, y - 66, 3, 195, y - 66, 70); gl.addColorStop(0, `rgba(255,240,180,${.9 + sin(t * 9) * .1})`); gl.addColorStop(1, 'rgba(255,200,90,0)'); c.fillStyle = gl; circle(c, 195, y - 66, 70); c.fill(); circle(c, 195, y - 66, 17); c.fillStyle = '#fff3c4'; c.fill(); c.stroke(); if (!S.zones.includes(5)) for (const arka of [1, 0]) for (const [ek, dy, col] of [[2.6, 0, INK], [0, 0, arka ? '#8f74ac' : '#b79bcb'], [-5, -4, arka ? '#a78cc0' : '#dcc8e6']]) for (let i = 0; i < 5; i++) { const x = 40 + i * 78 + (arka ? 39 : 0) + sin(t * (arka ? .3 : .4) + i) * 12; c.fillStyle = col; for (const [a, b, q] of [[-28, 5, 18], [0, -6, 26], [29, 6, 19]]) { circle(c, x + a, y + (arka ? -6 : 14) + (i % 2) * 10 + b + dy, q + ek); c.fill(); } } }
    // zemin
    if (Y(120) < H + 130) { const y = Y(120); c.fillStyle = '#4a1f3a'; c.fillRect(0, y, W, H); c.fillStyle = '#6b3050'; c.fillRect(0, y, W, 12); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(-5, y, W + 10, 12); }
    if (vis(212, 90)) { const y = Y(212), k = 1 + (A.bump.logo || 0) * .05; c.save(); c.translate(195, y + 32); c.scale(k, k); c.beginPath(); c.moveTo(-168, -46); c.lineTo(168, -46); c.lineTo(182, 34); for (let i = 0; i < 9; i++) { const a = 182 - i * 364 / 9; c.quadraticCurveTo(a - 20, 56, a - 364 / 9, 34); } c.closePath(); c.fillStyle = '#cf2f3a'; c.fill(); c.save(); c.clip(); c.fillStyle = 'rgba(255,238,205,.94)'; for (let i = 0; i < 5; i++) { c.beginPath(); const a = -168 + (i * 2 + .5) * 336 / 9, b = a + 336 / 9; c.moveTo(a, -46); c.lineTo(b, -46); c.lineTo(b * 1.083, 60); c.lineTo(a * 1.083, 60); c.fill(); } c.restore(); c.strokeStyle = INK; c.lineWidth = 3.4; c.stroke(); text(c, 'Asansörcü', 0, -2, 64, '#ffd45e', { st: INK, lw: 13 }); c.restore(); }
    // ust ve alt cubuk
    const tg = c.createLinearGradient(0, 0, 0, A.st + 64); tg.addColorStop(0, 'rgba(26,8,32,.95)'); tg.addColorStop(.6, 'rgba(26,8,32,.8)'); tg.addColorStop(1, 'rgba(26,8,32,0)'); c.fillStyle = tg; c.fillRect(0, 0, W, A.st + 64);
    A.wallet(c, 12, A.st + 2); A.btn('ayar', W - 54, A.st - 2, 46, 44, () => { A.click(); this.settings = true; }, (c, w, h) => { circle(c, w / 2, h / 2, 19); c.fillStyle = 'rgba(28,10,34,.85)'; c.fill(); c.strokeStyle = GOLD2; c.lineWidth = 2; c.stroke(); icon.gear(c, w / 2, h / 2, 12); });
    if (S.next > 0) A.btn('defter', W - 104, A.st - 2, 46, 44, () => { A.click(); audio.fx('page'); this.defter = true; }, (c, w, h) => { const nok = defterNokta(S), k = nok ? 1 + sin(t * 5) * .04 : 1; c.translate(w / 2, h / 2); c.scale(k, k); if (nok) glow(c, 0, 0, 34, '255,205,105', .8); circle(c, 0, 0, 19); c.fillStyle = 'rgba(28,10,34,.85)'; c.fill(); c.strokeStyle = GOLD2; c.lineWidth = 2; c.stroke(); icon.defter(c, 0, 0, 11); if (nok) { circle(c, 14, -13, 8); c.fillStyle = '#ffcf4d'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); text(c, String(nok), 14, -12, 13, INK); } });
    const by = H - A.sb - 74, gr = c.createLinearGradient(0, by - 40, 0, H); gr.addColorStop(0, 'rgba(26,8,32,0)'); gr.addColorStop(.45, 'rgba(26,8,32,.92)'); c.fillStyle = gr; c.fillRect(0, by - 40, W, H);
    const canUp = UP_ORDER.some(k => { const l = S.up[k] || 0; return l < UPGRADES[k].costs.length && S.wallet >= UPGRADES[k].costs[l]; }), news = RESIDENTS.some(k => unread(S, k));
    const small = (id, x, s, fn, col, dot) => A.btn(id, x, by, 98, 62, () => { A.click(); A.go(fn); }, (c, w, h) => { A.tag(c, w, h, col); text(c, s, w / 2, h / 2 + 2, 22, KREM, { max: w - 16 }); if (dot) { circle(c, w - 7, 5, 8 + sin(t * 5) * .8); c.fillStyle = '#ffcf4d'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.4; c.stroke(); } });
    small('atolye', 12, 'Atölye', this.nav.shop, '#1f6f70', canUp && S.next > 0); small('sakinler', W - 110, 'Sakinler', this.nav.folk, '#6d3a78', news);
    const ni = min(S.next, SHIFTS.length - 1), can = this.open(ni); if (S.next >= SHIFTS.length && !S.ended) this.bigBtn(c, by, 'Kapıyı aç', () => A.go(() => this.nav.ending()), '50. Kat'); else if (S.ended || (S.next >= SHIFTS.length)) this.bigBtn(c, by, 'Bitmeyen', () => A.go(() => this.nav.play('sonsuz')), T('rekor') + ' ' + (S.best || 0)); else if (can) this.bigBtn(c, by, 'Başla', () => A.go(() => this.nav.play(ni)), vardiyaAdi(ni + 1)); else if (S.wallet >= ZONES[this.siradakiKapi()].price) { const g = this.siradakiKapi(); this.bigBtn(c, by, 'Kapıyı aç', () => this.kapiAc(g), T(g === 5 ? '50. Kat: ?' : ZONES[g].name)); } else this.bigBtn(c, by, 'Bitmeyen', () => A.go(() => this.nav.play('sonsuz')), 'bahşiş topla');
    void gateNext;
  }
  bigBtn(c, by, s, fn, sub) { const A = this.app, k = 1 + sin(A.t * 3.4) * .012; A.btn('basla', 118, by - 12, 154, 78, () => { A.click(); fn(); }, (c, w, h) => { c.translate(w / 2, h / 2); c.scale(k, k); c.translate(-w / 2, -h / 2); A.tag(c, w, h, '#d9432f', { r: 20 }); text(c, s, w / 2, 32, s.length > 6 ? 29 : 36, '#fff0c0', { st: INK, lw: 5 }); text(c, sub, w / 2, 58, 16, '#ffd9b0', { font: 'Alegreya', w: 800 }); }); }
  over(c) {
    if (this.defter) return defterCiz(c, this);
    if (!this.settings) return; const A = this.app, S = A.save, { W, H } = A; A.hits = []; c.fillStyle = 'rgba(20,6,26,.8)'; c.fillRect(0, 0, W, H); if (this.kunye) return this.credits(c); const y = H / 2 - 252; A.plank(c, 34, y, 322, 504); text(c, 'Ayarlar', 195, y + 46, 38, GOLD);
    [['ses', 'Ses'], ['muzik', 'Müzik'], ['titresim', 'Titreşim'], ['sarsinti', 'Ekran sarsıntısı']].forEach(([k, s], i) => A.btn('s' + k, 58, y + 78 + i * 52, 274, 46, () => { S.set[k] = S.set[k] ? 0 : 1; A.applySet(); A.store(); A.click(); }, (c, w, h) => { text(c, s, 4, h / 2 + 2, 24, KREM, { a: 'left', max: 200 }); const on = S.set[k]; rr(c, w - 62, h / 2 - 15, 58, 30, 15); c.fillStyle = on ? '#4f9d4a' : '#5a4468'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.6; c.stroke(); circle(c, on ? w - 19 : w - 47, h / 2, 11); c.fillStyle = '#ffe3a0'; c.fill(); c.stroke(); }));
    A.btn('dil', 58, y + 286, 274, 46, () => { S.set.dil = getLang() === 'tr' ? 'en' : 'tr'; A.applySet(); A.store(); A.click(); }, (c, w, h) => { text(c, 'Dil', 4, h / 2 + 2, 24, KREM, { a: 'left' }); c.translate(w - 116, 3); A.tag(c, 112, 38, '#1f6f70', { dots: false }); text(c, 'Türkçe', 56, 21, 20, KREM); });
    A.label('kunye', 58, y + 344, 274, 44, 'Gizlilik ve künye', () => { this.kunye = 1; }, '#4b4d92', { size: 20 });
    A.label('sil', 58, y + 408, 126, 52, this.sure ? 'Emin misin?' : 'Baştan başla', () => { if (!this.sure) { this.sure = 1; return; } const keep = S.set; A.save = { ...fresh(), set: keep }; A.showW = 0; A.store(); this.sure = 0; this.settings = false; A.go(() => this.nav.home()); }, this.sure ? '#c4202f' : '#5a4468', { size: 17 }); A.label('kapat', 196, y + 408, 136, 52, 'Tamam', () => { this.settings = false; this.sure = 0; }, '#2f8a5a');
  }
  credits(c) {
    const A = this.app, y = A.H / 2 - 230; A.plank(c, 34, y, 322, 460); let Y = y + 48;
    for (const [h, s] of [['Gizlilik', 'Bu oyun internete bağlanmaz ve hiçbir bilgi toplamaz. İlerlemen yalnızca bu telefonda durur; oyunu silersen o da silinir.'], ['Künye', 'Yazı tipleri: Rakkas ve Alegreya Sans, SIL Open Font License 1.1 ile. Bütün çizim, ses ve müzik bu oyun için üretildi.']]) { text(c, h, 195, Y, 30, GOLD); Y += 34; for (const l of wrap(c, s, 270, 18)) { text(c, l, 195, Y, 18, KREM, { font: 'Alegreya', w: 500 }); Y += 24; } Y += 30; }
    A.label('geri2', 115, y + 384, 160, 52, 'Tamam', () => { this.kunye = 0; }, '#2f8a5a');
  }
}
const chapters = (S, k) => STORY_AT.filter(n => (S.carried[k] || 0) >= n).length;
const unread = (S, k) => chapters(S, k) > (S.read[k] || 0);

// ------------------------------------------------------------------ Atolye
export class Shop extends Scroller {
  constructor(app, n) { super(); this.app = app; this.nav = n; this.tab = 0; this.rideT = 0; this.flash = 0; }
  enter() { audio.play('ev'); }
  update(dt) { this.glide(dt); this.flash = max(0, this.flash - dt * 1.6); }
  draw(c) {
    const A = this.app, S = A.save, { W, H } = A, t = A.t; c.fillStyle = '#2a1233'; c.fillRect(0, 0, W, H); const ch = min(230, H * .29), cy = A.st + 98, listY = cy + ch + 72;
    // liste
    const items = this.tab ? null : UP_ORDER; let y = listY + 8 - this.s; c.save(); c.beginPath(); c.rect(0, listY, W, H - listY); c.clip();
    if (!this.tab) for (const k of items) { this.upRow(c, k, y, listY); y += 82; } else for (const cat in DECOR) { text(c, DECOR[cat].name, 20, y + 14, 22, GOLD, { a: 'left' }); y += 30; const its = DECOR[cat].items; its.forEach((it, i) => this.decorCell(c, cat, it, 14 + (i % 3) * 122, y + floor(i / 3) * 92, listY)); y += Math.ceil(its.length / 3) * 92 + 10; }
    this.maxS = max(0, y + this.s - H + A.sb + 16); c.restore(); const keep = A.hits; A.hits = keep.filter(h => h.y + h.h > listY + 6); for (const h of A.hits) if (h.y < listY) { h.h -= listY - h.y; h.y = listY; }
    // onizleme
    c.fillStyle = '#2a1233'; c.fillRect(0, A.st + 54, W, listY - A.st - 54); const cw = 300, cx = 45; A.stage.shaft(c, 0, A.st + 54, W, ch + 62, t * .05, 0); A.stage.cabinBack(c, cx, cy, cw, ch, S.decor); c.save(); c.beginPath(); c.rect(cx, cy, cw, ch); c.clip(); if (this.flash) { c.fillStyle = `rgba(255,255,220,${this.flash * .7})`; c.fillRect(cx, cy, cw, ch); } A.stage.lamp(c, S.decor.lamba, 195, cy + 6, t, sin(t * 1.1) * .06); A.stage.charm(c, S.decor.biblo, cx + 34, cy + 8, t, sin(t * 1.1) * .06); A.stage.sacak(c, cx, cy, cw, ch); const met = RESIDENTS.filter(k => S.met[k] && k !== 'piyano' && k !== 'hilmi'), a = met[floor(t / 5) % (met.length || 1)] || 'muzeyyen', b = met[(floor(t / 5) + 2) % (met.length || 1)]; const sc = (ch - 40) / 190; for (const [k, x, f] of [[a, 110, 1], [b !== a ? b : null, 285, -1]]) if (k) { c.save(); c.translate(x, cy + ch - 12); c.scale(sc * f, sc); drawPuppet(A.rig, c, k, pose(t + x)); c.restore(); } c.restore(); A.stage.cabinFrame(c, cx, cy, cw, ch, 0);
    ['Geliştir', 'Süsle'].forEach((s, i) => A.btn('tab' + i, 45 + i * 154, listY - 52, 146, 42, () => { A.click(); this.tab = i; this.s = 0; this.v = 0; }, (c, w, h) => { A.tag(c, w, h, this.tab === i ? '#d9432f' : '#4a2a55', { dots: this.tab === i }); text(c, s, w / 2, h / 2 + 2, 23, this.tab === i ? '#fff0c0' : '#c9a0b8'); }));
    header(A, c, 'Atölye', () => A.go(() => this.nav.home()));
  }
  buy(cost, x, y, fn) { const A = this.app, S = A.save; if (S.wallet >= cost) { S.wallet -= cost; fn(); A.store(); audio.fx('buy'); haptics.play('star'); A.puff(x, y, 18, { v: 200, col: ['#ffe27a', '#ff8a5c'] }); this.flash = 1; } else { audio.fx('nope'); haptics.play('nope'); A.bump.para = 1; } }
  price(c, w, cost, can) { icon.coin(c, 16, 21, 9); text(c, String(cost), 29, 23, 20, can ? '#fff0c0' : '#c9a0b8', { a: 'left', max: w - 36 }); }
  upRow(c, k, y, clip) {
    if (y > this.app.H || y < clip - 90) return; const A = this.app, S = A.save, U = UPGRADES[k], l = S.up[k] || 0, m = U.costs.length, done = l >= m, cost = U.costs[l], can = S.wallet >= cost; rr(c, 12, y, 366, 74, 14); c.fillStyle = '#43204b'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.6; c.stroke();
    c.save(); c.translate(45, y + 37); circle(c, 0, 0, 25); c.fillStyle = '#ffdf94'; c.fill(); c.stroke(); this.upIcon(c, k); c.restore(); text(c, U.name, 80, y + 21, 23, KREM, { a: 'left' }); text(c, U.desc, 80, y + 41, 15.5, '#d9bfd0', { a: 'left', font: 'Alegreya', w: 500 }); for (let i = 0; i < m; i++) { circle(c, 86 + i * 17, y + 59, 5.4); c.fillStyle = i < l ? '#ffcf4d' : '#2a1233'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); }
    A.btn('u' + k, 282, y + 16, 84, 42, () => { if (!done) this.buy(cost, 324, y + 36, () => { S.up[k] = l + 1; }); }, (c, w, h) => { A.tag(c, w, h, done ? '#3b5a4a' : can ? '#2f8a5a' : '#4a3558', { dots: false }); if (done) icon.tick(c, w / 2, h / 2, 12); else this.price(c, w, cost, can); });
  }
  upIcon(c, k) { const t = this.app.t; c.strokeStyle = INK; c.lineWidth = 2.4; c.lineJoin = 'round'; if (k === 'motor') { c.save(); c.rotate(t); c.scale(1, 1); c.fillStyle = '#c4532f'; for (let i = 0; i < 8; i++) { c.rotate(PI / 4); c.fillRect(-3.4, -17, 6.8, 9); } circle(c, 0, 0, 12); c.fill(); c.stroke(); circle(c, 0, 0, 4); c.fillStyle = '#ffdf94'; c.fill(); c.stroke(); c.restore(); } if (k === 'halat') icon.weight(c, 0, 3, 14, '#8f9bb3'); if (k === 'kapi') this.app.stage.gate(c, -16, -15, 32, 30, .5 + sin(t * 2) * .4); if (k === 'kabin') { rr(c, -10, -13, 20, 26, 3); c.fillStyle = '#cf2f3a'; c.fill(); c.stroke(); const q = 3 + sin(t * 4) * 2; icon.arrow(c, 14 + q * .3, 0, 5); icon.arrow(c, -14 - q * .3, 0, 5, PI); } if (k === 'radyo') { rr(c, -15, -8, 30, 20, 4); c.fillStyle = '#1f8f8a'; c.fill(); c.stroke(); circle(c, -5, 2, 5.4); c.fillStyle = '#ffdf94'; c.fill(); c.stroke(); c.beginPath(); c.moveTo(8, -8); c.lineTo(14, -18); c.stroke(); icon.note(c, 8, 1 + sin(t * 5), 6); } }
  decorCell(c, cat, it, x, y, clip) {
    if (y > this.app.H || y < clip - 96) return; const A = this.app, S = A.save, own = S.owned.includes(it.id), on = S.decor[cat] === it.id, can = S.wallet >= it.cost;
    A.btn('d' + it.id, x, y, 116, 84, () => { if (own) { S.decor[cat] = it.id; A.store(); A.click(); this.flash = .5; } else this.buy(it.cost, x + 58, y + 40, () => { S.owned.push(it.id); S.decor[cat] = it.id; }); }, (c, w, h) => { rr(c, 0, 0, w, h, 12); c.fillStyle = '#43204b'; c.fill(); c.save(); rr(c, 5, 5, w - 10, 48, 8); c.clip(); if (cat === 'duvar') A.stage.cabinBack(c, -20, -60, 150, 170, { duvar: it.id, zemin: 'tahta' }); else if (cat === 'zemin') A.stage.cabinBack(c, 0, -90, w, 143, { duvar: 'sade', zemin: it.id }); else { A.stage.cabinBack(c, 0, 0, w, 90, { duvar: 'sade', zemin: 'tahta' }); c.translate(w / 2, 0); c.scale(.72, .72); if (cat === 'lamba') A.stage.lamp(c, it.id, 0, 5, A.t, 0); else A.stage.charm(c, it.id, 0, 4, A.t, sin(A.t * 2) * .06); } c.restore(); rr(c, 0, 0, w, h, 12); c.strokeStyle = on ? '#ffcf4d' : INK; c.lineWidth = on ? 4 : 2.6; c.stroke(); if (own) text(c, it.name, w / 2, 69, 16, on ? '#ffcf4d' : KREM, { max: w - 12 }); else { icon.coin(c, w / 2 - 20, 68, 8); text(c, String(it.cost), w / 2 - 7, 70, 19, can ? '#fff0c0' : '#c9a0b8', { a: 'left' }); } if (on) icon.tick(c, w - 12, 12, 9); });
  }
}

// ------------------------------------------------------------------ Sakinler
export class Folk extends Scroller {
  constructor(app, n) { super(); this.app = app; this.nav = n; this.who = null; }
  enter() { audio.play('ev'); }
  update(dt) { this.glide(dt); this.t0 = (this.t0 || 0) + dt; }
  draw(c) { this.who ? this.detail(c) : this.grid(c); }
  grid(c) {
    const A = this.app, S = A.save, { W, H } = A, t = A.t, top = A.st + 54; c.fillStyle = '#2a1233'; c.fillRect(0, 0, W, H);
    RESIDENTS.forEach((k, i) => { const x = 14 + (i % 3) * 122, y = top + 14 + floor(i / 3) * 172 - this.s; if (y > H || y < -170) return; const met = S.met[k] || S.carried[k], ch = chapters(S, k); A.btn('k' + k, x, y, 116, 162, () => { if (!met) { audio.fx('nope'); return; } audio.fx('page'); haptics.play('press'); audio.babble(KINDS[k].voice, .5, 3); this.back = this.s; this.s = 0; this.v = 0; this.who = k; this.t0 = 0; this.isNew = S.read[k] || 0; S.read[k] = ch; A.store(); }, (c, w, h) => { rr(c, 0, 0, w, h, 14); c.save(); c.clip(); if (met) A.stage.cabinBack(c, 0, 0, w, h, { duvar: 'sade', zemin: 'tahta' }); else { c.fillStyle = '#3a2145'; c.fillRect(0, 0, w, h); } const s = k === 'piyano' ? .36 : k === 'hilmi' ? .62 : .68; const body = (c, tt) => { c.save(); c.translate(w / 2 + (k === 'piyano' ? 2 : 0), 124); c.scale(s, s); drawPuppet(A.rig, c, k, pose(tt)); c.restore(); }; if (met) body(c, t + i); else c.drawImage(A.stage.bake('siluet' + k, w, h, b => { body(b, 1 + i); b.globalCompositeOperation = 'source-atop'; b.fillStyle = '#241130'; b.fillRect(0, 0, w, h); }), 0, 0, w, h); c.fillStyle = met ? '#5b2338' : '#2a1636'; c.fillRect(0, 126, w, 40); c.restore(); rr(c, 0, 0, w, h, 14); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); text(c, met ? KINDS[k].name : '?', w / 2, 139, 17, KREM, { max: w - 12 }); if (met) for (let q = 0; q < 4; q++) { circle(c, w / 2 - 21 + q * 14, 153, 3.8); c.fillStyle = q < ch ? '#ffcf4d' : '#2a1233'; c.fill(); } if (unread(S, k)) { circle(c, w - 8, 8, 10 + sin(t * 5)); c.fillStyle = '#ffcf4d'; c.fill(); c.lineWidth = 2.4; c.stroke(); text(c, '!', w - 8, 9, 16, INK); } }); });
    this.maxS = max(0, Math.ceil(RESIDENTS.length / 3) * 172 + top + 30 + A.sb - H); header(A, c, 'Sakinler', () => A.go(() => this.nav.home()));
  }
  detail(c) {
    const A = this.app, S = A.save, { W, H } = A, t = A.t, k = this.who, top = A.st + 54, n = S.carried[k] || 0, ch = chapters(S, k); c.fillStyle = '#2a1233'; c.fillRect(0, 0, W, H); let y = top + 16 - this.s; const vh = 232;
    A.stage.cabinBack(c, 24, y, 342, vh, S.decor); c.save(); c.beginPath(); c.rect(24, y, 342, vh); c.clip(); c.translate(195, y + vh - 12); const s = k === 'piyano' ? 1 : 1.12, q = outBack(clamp(this.t0 / .4)); c.scale(s, s * (.6 + q * .4)); drawPuppet(A.rig, c, k, pose(t, { mood: .8, play: 1, press: sin(t * .8) > .7 ? 1 : 0 })); c.restore(); rr(c, 24, y, 342, vh, 4); c.strokeStyle = '#6d2436'; c.lineWidth = 9; c.stroke(); c.strokeStyle = INK; c.lineWidth = 2.6; rr(c, 19, y - 5, 352, vh + 10, 8); c.stroke(); y += vh + 24;
    ruleCard(A, c, k, 24, y, 342, 150, t); y += 162; for (const l of wrap(c, RULES[k], 330, 17)) { text(c, l, 195, y + 10, 17, '#f0d9c0', { font: 'Alegreya', w: 500 }); y += 21; } y += 12;
    STORY_AT.forEach((need, i) => { const on = i < ch, lines = on ? wrap(c, STORIES[k][i], 300, 18) : [], h = on ? 48 + lines.length * 23 : 58; if (y < H + 20 && y > -400) { rr(c, 24, y, 342, h, 14); c.fillStyle = on ? '#fbeed2' : '#3a2145'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.6; c.stroke(); if (on) { text(c, `${i + 1}`, 48, y + 25, 25, i >= this.isNew ? '#cf2f3a' : '#b98a5a'); c.strokeStyle = '#d9b98a'; c.lineWidth = 2; c.setLineDash([.1, 7]); c.lineCap = 'round'; c.beginPath(); c.moveTo(66, y + 25); c.lineTo(346, y + 25); c.stroke(); c.setLineDash([]); lines.forEach((l, j) => text(c, l, 44, y + 50 + j * 23, 18, INK, { a: 'left', font: 'Alegreya', w: 500 })); } else { icon.lock(c, 52, y + 26, 15); rr(c, 80, y + 24, 216, 12, 6); c.fillStyle = '#1f0d28'; c.fill(); const p = clamp(n / need); if (p > .02) { rr(c, 80, y + 24, 216 * p, 12, 6); c.fillStyle = GOLD; c.fill(); } text(c, `${min(n, need)}/${need}`, 332, y + 31, 18, '#d9bfd0'); } } y += h + 12; });
    this.maxS = max(0, y + this.s + A.sb + 10 - H); header(A, c, KINDS[k].name, () => { this.who = null; this.s = this.back; this.v = 0; audio.fx('page'); });
  }
}

// ------------------------------------------------------------------ 50. kat
export class Ending {
  constructor(app, n) { this.app = app; this.nav = n; this.i = 0; this.lt = 0; this.zoom = 0; }
  enter() { audio.play('hayalet'); audio.heat = 0; this.first = !this.app.save.ended; this.app.save.ended = true; this.app.store(); }
  update(dt) { this.lt += dt; const z = this.i < 2 ? 0 : this.i < 5 ? .45 : 1; this.zoom = lerp(this.zoom, z, min(1, dt * .9)); if (this.done) this.dt = (this.dt || 0) + dt; }
  down() { if (this.lt < .5 || this.done) return; const L = ENDING[this.i], full = T(L.t).length / 42; if (this.lt < full) { this.lt = full; return; } this.i++; this.lt = 0; if (this.i >= ENDING.length) { this.i = ENDING.length - 1; this.lt = 99; this.done = true; audio.fx('star', 3); haptics.play('star'); } else { audio.fx('page'); haptics.play('press'); if (ENDING[this.i].who) audio.babble(KINDS[ENDING[this.i].who].voice, .2, 4); if (this.i === 7) audio.play('sir'); } }
  draw(c) {
    const A = this.app, { W, H } = A, t = A.t, z = ease(this.zoom); const bg = c.createRadialGradient(195, H * .4, 10, 195, H * .4, H * .7); bg.addColorStop(0, '#7a3a2a'); bg.addColorStop(.5, '#3a1730'); bg.addColorStop(1, '#150a1c'); c.fillStyle = bg; c.fillRect(0, 0, W, H);
    // perde: geri cekildikce butun oyunun bir golge perdesi oldugu gorulur
    const w = lerp(W * 1.25, 268, z), h = lerp(H * .72, 176, z), x = 195 - w / 2, y = lerp(A.st - 10, A.st + 62, z), fl = 1 + sin(t * 11) * .012, zq = Math.round(z * 6) / 6, boy = [lerp(W * 1.25, 268, zq), lerp(H * .72, 176, zq)]; A.stage.cabinBack(c, x, y, w, h, { duvar: 'sade', zemin: 'tahta' }, .93 + sin(t * 9) * .07, boy);
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); const ks = RESIDENTS.filter(k => k !== 'piyano' && k !== 'hilmi'), cnt = round(lerp(4, 9, z)), sc = lerp(.95, .5, z); const row = Array.from({ length: cnt }, (_, i) => { const a = ((i - t * .16 % 1 + 0) / cnt) + .5 / cnt; return [ks[(i + floor(t * .16)) % ks.length], x + a * w * 1.12 - w * .02]; });
    for (const [k, px] of row) { const base = y + h - 9 - abs(sin(t * 3 + px * .05)) * 4 * z; if (z > .12) { c.globalAlpha = clamp((z - .12) * 2); c.strokeStyle = INK; c.lineWidth = 3.4 * sc + 1; c.beginPath(); c.moveTo(px, base - 80 * sc); c.lineTo(px + 14, y + h + 60); c.stroke(); c.strokeStyle = GOLD; c.lineWidth = 1.4; c.stroke(); c.globalAlpha = 1; } c.save(); c.translate(px, base); c.scale(-sc * fl, sc); drawPuppet(A.rig, c, k, pose(t + px * .01, { walk: t * 7, mood: 1 })); c.restore(); } c.restore();
    A.stage.cabinFrame(c, x, y, w, h, 5, boy);
    // degnekler perdenin altindan ustaya iner
    if (z > .3) { c.globalAlpha = clamp((z - .3) * 2); c.lineCap = 'round'; for (let i = 0; i < 6; i++) { const X = x + 24 + i * (w - 48) / 5 + sin(t * 1.3 + i) * 5; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(X, y + h + 14); c.lineTo(lerp(X, 238, .86), H * .535); c.stroke(); c.strokeStyle = GOLD; c.lineWidth = 1.8; c.stroke(); } c.globalAlpha = 1; }
    const hy = lerp(H * .69, H * .68, z), hs = lerp(1.5, 1.5, z); c.save(); c.translate(lerp(262, 176, z), hy); c.scale(hs * (z > .5 ? 1 : -1), hs); drawPuppet(A.rig, c, 'hayali', pose(t, { mood: .5 })); c.restore(); A.stage.candle(c, 334, H * .5, H * .68, this.i >= 7 ? .95 : .3 + sin(t * 7) * .01, t, this.i < 7 && this.i > 3); if (this.i === 6) { c.save(); const q = outBack(clamp(this.lt / .4)); c.translate(lerp(-60, 66, q), H * .69); c.scale(1.2, 1.2); drawPuppet(A.rig, c, 'rifat', pose(t, { mood: 1 })); c.restore(); }
    // soz
    const L = ENDING[this.i], ty = H * .72, th = H - ty - A.sb - 12; if (L.who) { A.plank(c, 16, ty, 358, th, '#4a1c3c'); text(c, KINDS[L.who].name, 40, ty + 30, 24, GOLD, { a: 'left' }); let left = floor(this.lt * 42); wrap(c, L.t, 306, 20).forEach((l, i) => { const s = l.slice(0, max(0, left)); left -= l.length + 1; text(c, s, 40, ty + 60 + i * 26, 20, KREM, { a: 'left', font: 'Alegreya', w: 500 }); }); if (this.lt > T(L.t).length / 42 + .3) icon.arrow(c, 346, ty + th - 24 + sin(t * 5) * 2, 9, PI / 2); }
    else { c.fillStyle = `rgba(20,6,26,${clamp(this.lt) * .55})`; c.fillRect(0, 0, W, H); const q = outBack(clamp(this.lt / .6)); c.save(); c.translate(195, H * .44); c.scale(q, q); text(c, 'Perde senin,', 0, -34, 54, KREM, { st: INK, lw: 11 }); text(c, 'asansörcü.', 0, 30, 60, '#ffd45e', { st: INK, lw: 12 }); c.restore(); if (this.lt > 1.2) { this.done = true; text(c, 'Bitmeyen vardiya açıldı', 195, H * .56, 22, '#ffcf4d', { font: 'Alegreya', w: 800 }); A.label('binaya', 105, H * .62, 180, 58, 'Binaya dön', () => A.go(() => this.nav.home()), '#2f8a5a', { size: 25 }); } }
    void TAU; void cos;
  }
}
