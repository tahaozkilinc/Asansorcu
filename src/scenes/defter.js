// Gorev defteri: gunun vardiyasi karti ve uc gorev. Ana ekranin ustunde acilir.
import { KINDS } from '../core/data.js';
import { GOREVLER, bitti, odulAl, gunluk, gunlukAcik, gunNo, gunOdulu, siradakiSeri } from '../core/gorev.js';
import { INK, clamp, circle, rr, text, outBack } from '../gfx/kit.js';
import { GOLD, KREM } from '../gfx/stage.js';
import { glow } from '../gfx/light.js';
import { icon } from '../gfx/icons.js';
import { audio } from '../audio.js';
import { haptics } from '../haptics.js';
import { T } from '../core/dil.js';
const { sin, min, round } = Math;
export const gorevMetni = g => T(g.n === 1 && GOREVLER[g.t].bir || GOREVLER[g.t].s).replace('{n}', g.n).replace('{k}', g.k ? T(KINDS[g.k].name) : '');
export const defterNokta = S => S.gorev.filter(bitti).length + (gunlukAcik(S) && S.gun.t < gunNo() ? 1 : 0);
const ince = { font: 'Alegreya', w: 500 };

export function defterCiz(c, ev) {
  const A = ev.app, S = A.save, { W, H } = A, t = A.t; ev.defT ||= t; const q = clamp((t - ev.defT) / .3); A.hits = []; c.fillStyle = `rgba(20,6,26,${.82 * q})`; c.fillRect(0, 0, W, H);
  const ph = 552, y = (H - ph) / 2; c.save(); c.translate(0, (1 - outBack(q)) * 140); A.plank(c, 20, y, 350, ph);
  // gunun vardiyasi
  const acik = gunlukAcik(S), gun = gunNo(), yapildi = S.gun.t >= gun, k = acik && gunluk(S, gun).kural, Y = y + 22, seri = yapildi ? S.gun.seri : siradakiSeri(S, gun) - 1; rr(c, 38, Y, 314, 172, 16); c.fillStyle = '#7a2438'; c.fill(); A.sheen(c, Y * 2 + 172, .5); c.strokeStyle = INK; c.lineWidth = 2.6; c.stroke();
  text(c, 'Günün vardiyası', 195, Y + 26, 27, GOLD);
  if (acik) {
    text(c, k.name, 195, Y + 53, 22, KREM, { max: 290 }); text(c, k.desc, 195, Y + 74, 16, '#f0d9c0', { ...ince, max: 290 });
    for (let i = 0; i < 7; i++) { const x = 72 + i * 41, on = i < min(7, seri); if (!yapildi && i === min(6, seri)) glow(c, x, Y + 102, 24, '255,205,105', .6 + sin(t * 4) * .3); icon.lamp(c, x, Y + 105, 15, on, t + i); }
    if (yapildi) { icon.tick(c, 66, Y + 146, 12); text(c, 'Bugünkü tamam, yarın yenisi gelir', 86, Y + 147, 16, KREM, { a: 'left', ...ince, max: 168 }); }
    else { icon.coin(c, 66, Y + 146, 11); text(c, '+' + gunOdulu(seri + 1), 82, Y + 148, 25, '#ffe27a', { a: 'left' }); text(c, T('{n}. gün').replace('{n}', seri + 1), 146, Y + 148, 17, '#f0d9c0', { a: 'left', ...ince }); }
    A.label('gunluk', yapildi ? 262 : 222, Y + 125, yapildi ? 78 : 118, 40, yapildi ? 'Tekrar' : 'Oyna', () => A.go(() => ev.nav.play('gunluk')), yapildi ? '#4b4d92' : '#2f8a5a', { size: yapildi ? 18 : 24 });
  } else { icon.lock(c, 195, Y + 82, 22); text(c, '3. vardiyayı bitirince açılır', 195, Y + 132, 17, '#f0d9c0', { ...ince, max: 280 }); }
  // gorevler
  text(c, 'Görevler', 195, y + 218, 26, GOLD);
  S.gorev.forEach((g, i) => { const Y = y + 238 + i * 76, tam = bitti(g), p = clamp(g.v / g.n); rr(c, 38, Y, 314, 68, 14); c.fillStyle = tam ? '#2c5a4c' : '#43204b'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.4; c.stroke(); text(c, gorevMetni(g), 52, Y + 21, 19, KREM, { a: 'left', max: 196 });
    rr(c, 52, Y + 40, 150, 13, 6.5); c.fillStyle = '#1f0d28'; c.fill(); if (p > 0) { rr(c, 52, Y + 40, Math.max(13, 150 * p), 13, 6.5); c.fillStyle = tam ? '#8fe07a' : GOLD; c.fill(); } text(c, `${min(g.v, g.n)}/${g.n}`, 210, Y + 47, 14, '#d9bfd0', { a: 'left', max: 48 });
    if (tam) A.btn('al' + i, 262, Y + 12, 80, 44, () => { const o = odulAl(S, i); if (!o) return; A.store(); audio.fx('buy'); audio.fx('coin', 6); haptics.play('star'); A.puff(302, Y + 34, 24, { v: 220, col: ['#ffe27a', '#ff8a5c', '#8fe0d0'] }); A.fly(302, Y + 34, 34, A.st + 20, 8); }, (c, w, h) => { const z = 1 + sin(t * 6) * .025; c.translate(w / 2, h / 2); c.scale(z, z); c.translate(-w / 2, -h / 2); A.tag(c, w, h, '#d08a35'); icon.coin(c, 19, h / 2, 9); text(c, String(g.odul), 32, h / 2 + 2, 20, '#fff0c0', { a: 'left' }); });
    else { icon.coin(c, 278, Y + 34, 9); text(c, String(g.odul), 292, Y + 36, 20, '#f0d9c0', { a: 'left' }); } });
  A.label('defterkapat', 115, y + ph - 76, 160, 50, 'Tamam', () => { ev.defter = false; ev.defT = 0; }, '#2f8a5a'); A.wallet(c, 12, A.st + 2 - (1 - outBack(q)) * 140); c.restore(); void circle; void round;
}
