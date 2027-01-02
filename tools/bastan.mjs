// Sifir kayittan 50. kata kadar gercek dokunuslarla oynar; yerlesim, dugme, yazi ve ilerleme hatasi arar.
// node tools/bastan.mjs [goruntu klasoru] : dort ekran/dil ayni anda, ~1-2 dk
import { createRequire } from 'node:module'; const { chromium } = createRequire('/')('playwright');
const b = await chromium.launch(), url = 'file://' + new URL('../dist/index.html', import.meta.url).pathname, D = process.argv[2]; let kotu = 0;
await Promise.all([[390, 844, 'tr', 0], [375, 667, 'en', 0], [440, 956, 'tr', 1], [320, 568, 'tr', 1]].map(async ([w, h, dil, usta]) => {
  const ad = `${w}x${h}-${dil}`, p = await b.newPage({ viewport: { width: Math.round(w / 2), height: Math.round(h / 2) } }), h8 = []; p.on('pageerror', e => h8.push('ISTISNA ' + e.stack.slice(0, 300)));
  await p.addInitScript(l => { window.__lang = l; const ft = CanvasRenderingContext2D.prototype.fillText; window.__yazi = null; CanvasRenderingContext2D.prototype.fillText = function (s, x, y) { if (window.__yazi && this.canvas === window.__app?.cv && this.globalAlpha > .6) { const m = this.getTransform(), W = this.measureText(s), k = window.__app.dk, a = (m.a * (x - W.actualBoundingBoxLeft) + m.c * y + m.e) / k, b = (m.a * (x + W.actualBoundingBoxRight) + m.c * y + m.e) / k; window.__yazi(String(s), Math.min(a, b), Math.max(a, b)); } return ft.call(this, s, x, y); }; }, dil);
  await p.goto(url); await p.waitForFunction(() => window.__app);
  await p.evaluate(usta => {
    const A = window.__app, out = window.out = {}; window.requestAnimationFrame = () => 0; A.pace = () => {}; const yer = () => A.scene.constructor.name + ':' + (A.scene.idx ?? '') + (A.scene.res ? ':sonuc' : ''); let n = 0;
    const de = (t, d = '') => { const k = t; (out[k] ||= { kac: 0, ornek: yer() + ' ' + d }).kac++; };
    window.__yazi = (s, a, b) => { if (!A.pending && A.curtain === 0 && (a < -1 || b > 391) && !/^[ZGB\d]\d?$/.test(s) && !(A.scene.sim && A.parts.some(p => p.s === s))) de('yazi tasti "' + s + '"', Math.round(a) + '..' + Math.round(b)); };
    window.F = (k = 1) => { while (k--) { if (++n % 6 === 0 || k === 0) { A.frame(.05); if (n % 3 === 0) bak(); } else { const P = A.scene, H = A.hits; P.draw = P.over = () => {}; A.frame(.05); if (A.scene === P) A.hits = H; delete P.draw; delete P.over; } } };
    const bak = () => {
      if (A.pending || A.curtain > 0) return; const H = A.hits.filter(h => h.fn);
      for (const h of H) if (h.x < -1 || h.x + h.w > 391) de('dugme ekran disinda ' + h.id, JSON.stringify([h.x, h.y, h.w, h.h].map(Math.round)));
      for (let i = 0; i < H.length; i++) for (let j = i + 1; j < H.length; j++) { const a = H[i], c = H[j], ox = Math.min(a.x + a.w, c.x + c.w) - Math.max(a.x, c.x), oy = Math.min(a.y + a.h, c.y + c.h) - Math.max(a.y, c.y); if (ox > 5 && oy > 5 && !(A.scene.scrolls && Math.min(a.y, c.y) < 60) && !(A.scene.scrolls && Math.max(a.y, c.y) > A.H - 130)) de('dugmeler cakisiyor ' + a.id.replace(/\d+/, '#') + '/' + c.id.replace(/\d+/, '#'), Math.round(ox) + 'x' + Math.round(oy) + ' y=' + Math.round(a.y) + ',' + Math.round(c.y)); }
      const P = A.scene, s = P.sim; if (!s || P.phase !== 'play') return; let son = null;
      for (const a of [...P.actors.values()].filter(a => a.mode === 'cabin' && a !== P.held?.a && a.pslot == null).sort((a, c) => a.p.slot - c.p.slot)) { if (Math.abs(a.ox) + Math.abs(a.oy) > .5 || P.chaosT > 0) { son = null; continue; } if (a.x < P.cabX || a.x > P.cabX + P.cabW) de('yolcu kabin disinda ' + a.k); if (Math.abs(a.y - (P.cabY + P.cabH - 31)) > 2) de('yolcu kabin zemininde degil ' + a.k); if (son && a.x - son.x < P.slotW * .3) de('kabinde ust uste ' + son.k + '/' + a.k, Math.round(a.x - son.x) + ''); son = a; if (a.p.where !== 'cabin') de('hayalet yolcu ' + a.k); }
      for (const a of P.actors.values()) if (a.mode === 'hall' && Math.abs(a.ox) < 1 && a !== P.held?.a && (a.x < 8 || a.x > 382)) de('yolcu salon disinda ' + a.k, Math.round(a.x) + '');
      for (const q of s.ps) { if (q.where === 'hall' && q.to === q.floor) de('zaten katinda bekliyor ' + q.k); if ((q.where === 'hall' || q.where === 'cabin') && !P.actors.has(q.id)) de('gorunmeyen yolcu ' + q.k); }
      if (s.chk !== s.delivered) { s.chk = s.delivered; P.sonT = s.clock; } if (s.clock - (P.sonT || 0) > 30 && !s.over) { de('30 sn kimse tasinmadi', JSON.stringify({ durum: s.state, kat: s.floor, hedef: s.target, tut: !!P.held, sur: s.dragging?.k, kg: s.weight() + '/' + s.cap, kabin: s.inCabin().map(q => q.k + '>' + q.to), salon: s.ps.filter(q => q.where === 'hall').map(q => q.k + '@' + q.floor + '>' + q.to) })); P.sonT = s.clock; }
    };
    window.B = id => { const h = A.hits.findLast(h => h.id === id && h.fn); if (!h) return false; const x = h.x + h.w / 2, y = h.y + h.h / 2, ust = A.hits.findLast(h => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h); if (ust !== h) { de('dugme ortulu ' + id, ust.id); return false; } A.down(x, y); F(1); A.up(x, y); F(1); return true; };
    window.oyna = () => { // bir vardiya; sonuc paneline kadar
      const P = A.scene; let g = 0; while (!P.res && g++ < 6000) {
        const s = P.sim; if (P.phase === 'intro') { if (P.cards.length && P.phT > 1 && !B('tamam')) F(2); F(2); continue; }
        if (usta && s.cay >= 1 && s.ps.some(p => p.patience < .4) && !P.held) { B('cay'); } let isi = false;
        if (s.state === 'open' && !s.over) for (const q of s.inHall(s.floor)) { const a = P.actor(q); if (!a || Math.abs(a.ox) > 3) continue; let en = null; for (let i = 0; i <= s.slots - s.w(q); i++) { const L = s.layout(q, i), r = L && s.relations(L); if (r && (!r.bad.length) && (!en || r.good.length > en.g)) en = { i, g: r.good.length }; } if (!en || s.weight() + Math.max(0, 0) > s.cap - 60 && s.inCabin().length) continue;
          const X = P.cabX + (en.i + s.w(q) / 2) * P.slotW, Y = P.cabY + P.cabH * .7; A.down(a.x, a.y - 50); if (!P.held) { de('tutulamadi ' + q.k); A.up(a.x, a.y - 50); } else { for (let i = 1; i <= 4; i++) { A.move(a.x + (X - a.x) * i / 4, a.y - 50 + (Y - a.y + 50) * i / 4); F(1); } A.up(X, Y); F(2); if (q.where === 'hall' && !s.over && s.state === 'open' && s.floor === q.floor) de('birakinca binmedi ' + q.k); if (s.overweight()) { const a2 = P.actor(q); if (a2) { A.down(a2.x, a2.y - 50); A.move(195, P.hallY + P.hallH * .6); F(3); A.up(195, P.hallY + P.hallH * .6); F(1); } } else isi = true; } if (isi) break; }
        if (isi) { F(usta ? 2 : 8); continue; }
        if (s.state === 'open' && !s.over) { const c = s.inCabin(); let f = c.length ? c.reduce((a, q) => Math.abs(q.to - s.pos) < Math.abs(a - s.pos) ? q.to : a, c[0].to) : null; if (f == null) { const k = s.ps.filter(q => q.where === 'hall').sort((a, c) => a.patience - c.patience)[0]; f = k?.floor; } if (f != null && f !== s.floor && !B('f' + f)) de('kat dugmesi yok f' + f); }
        F(usta ? 4 : 8);
      } if (!P.res) de('vardiya bitmedi'); F(60); return { i: P.idx, yildiz: P.res?.stars, bahsis: P.sim.tips, tasinan: P.sim.delivered, kayip: P.sim.lost, kaos: P.sim.chaosCount };
    };
    window.ev = () => { const denendi = new Set(); F(25); const ad = () => A.scene.constructor.name; // odulleri al, gelistir, oku, kat ac
      if (B('defter')) { F(25); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { if (A.hits.some(h => h.id === 'al' + i) && B('al' + i)) F(20); } B('defterkapat'); F(5); }
      if (B('atolye')) { F(30); for (let t = 0; t < 2; t++) { B('tab' + t); F(6); for (let k = 0; k < 8; k++) { const h = A.hits.find(h => h.fn && /^[ud]/.test(h.id) && !denendi.has(h.id) && h.y < A.H - 40); if (!h) break; const w = A.save.wallet; denendi.add(h.id); B(h.id); F(4); void w; } } B('geri'); F(30); }
      if (B('sakinler')) { F(30); const k = A.hits.find(h => h.fn && h.id[0] === 'k' && h.y > 90 && h.y + h.h < A.H); if (k) { B(k.id); F(20); B('geri2') || B('geri'); F(20); } B('geri'); F(30); } return ad(); };
  }, usta); const log = [];
  const tur = async f => p.evaluate(f).catch(e => { h8.push('DURDU ' + e.message.slice(0, 300)); return null; });
  await tur(() => { F(20); }); let tekrar = 0;
  const bas = Date.now(); for (let n = 0; n < 70; n++) { if (Date.now() - bas > (process.env.SURE || 150) * 1e3) { log.push('SURE DOLDU'); break; }
    const d = await tur(() => { const A = __app; if (A.scene.constructor.name.length && !A.scene.sim) { ev(); for (const h of [...A.hits]) if (h.fn && h.id === "kapi" + (A.scene.siradakiKapi?.() || "-")) { B(h.id); F(20); } } const S = A.save, o = S.next; if (S.ended || o >= 28) return { bitti: 1, next: o, fps: 0 }; if (!B('basla')) return { yok: A.hits.map(h => h.id).join(' '), next: o }; F(20); if (!A.scene.sim) return { yok: 'oyun acilmadi: ' + A.hits.map(h => h.id).join(' '), next: o, cuzdan: S.wallet }; const r = oyna(); return { ...r, next: S.next, cuzdan: S.wallet, up: JSON.stringify(S.up) }; });
    if (!d) break; if (D && n % 5 === 0) await p.screenshot({ path: `${D}/${ad}-${String(n).padStart(2, '0')}.png` }); if (d.bitti) { log.push('BITTI next=' + d.next); break; } if (d.yok) { log.push('YOK ' + JSON.stringify(d)); if (tekrar++ > 1) break; } else log.push(`${d.i}:${d.yildiz}f ${d.bahsis}b ${d.tasinan}t ${d.kayip}k ${d.kaos}x`);
    await tur(() => { B('bina') || B('ev'); F(30); });
  }
  const o = await p.evaluate(() => window.out); for (const k in o) { kotu++; console.log(ad, k, '| x' + o[k].kac, o[k].ornek); } for (const k of h8) { kotu++; console.log(ad, k); } console.log(ad, log.length, log.join(', ')); await p.close();
})); await b.close(); console.log(kotu ? kotu + ' bulgu' : 'hatasiz'); process.exit(kotu ? 1 : 0);
