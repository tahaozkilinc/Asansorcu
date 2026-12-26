// Butun vardiyalari hizlandirip rastgele parmaklarla oynar; istisna ve bozuk durum arar.
import { createRequire } from 'node:module'; const require = createRequire('/'); const { chromium } = require('playwright');
const b = await chromium.launch(), n = 4, bad = []; const url = 'file://' + new URL('../dist/index.html', import.meta.url).pathname;
const res = await Promise.all(Array.from({ length: n }, async (_, w) => {
  const p = await b.newPage({ viewport: { width: 195, height: 422 } }); p.on('pageerror', e => bad.push(e.stack)); await p.goto(url); await p.waitForFunction(() => window.__app);
  return p.evaluate(([w, n]) => {
    const A = window.__app, out = [], R = Math.random; window.requestAnimationFrame = () => 0; A.save.zones = [0, 1, 2, 3, 4, 5]; A.save.up = w % 2 ? { kabin: 1, motor: 3, halat: 2 } : {}; A.save.next = 27; const nav = A.scene.nav; let dl = 0, ch = 0;
    for (let i = w; i < 30; i += n) {
      const s = nav.play(i === 28 ? 'sonsuz' : i === 29 ? 'gunluk' : i); A.set(s); let f = 0;
      while (!s.res && f++ < 5200) {
        if (s.phase === 'intro' && s.cards.length) { s.cards = []; s.start(); }
        if (!s.held && s.sim.dragging) out.push(i + ' surukleme takildi'); if (!s.held && R() < .22) { const c = [...s.actors.values()].filter(a => a.mode !== 'exit'); const a = c[Math.floor(R() * c.length)]; if (a) { s.down(a.x, a.y - 50); if (R() < .15) s.up(a.x, a.y - 50); } }
        else if (s.held) { s.move(R() * 390, R() < .8 ? s.cabY + R() * s.cabH : s.hallY + R() * s.hallH); if (R() < .35) s.up(s.held.fx, s.held.fy); }
        else if (R() < (s.sim.state === 'open' ? .06 : .004) && !s.sim.over) { { const cab = s.sim.inCabin(); s.sim.tapFloor(cab.length && R() < .7 ? cab[0].to : s.sim.open[Math.floor(R() * s.sim.open.length)]); }; for (const e of s.sim.drain()) s.on(e); }
        if (s.sim.cay >= 1 && R() < .05) { s.sim.cayDagit(); for (const e of s.sim.drain()) s.on(e); }
        if (R() < .002) { s.background(); s.paused = false; }
        s.update(.05); A.t += .05; A.tickParts(.05); if (f % 5 === 0) { A.hits = []; A.c.setTransform(A.dk, 0, 0, A.dk, 0, 0); s.draw(A.c); A.drawParts(A.c); s.over(A.c); }
        const occ = new Set(); for (const p of s.sim.inCabin()) for (let q = 0; q < s.sim.w(p); q++) { const k = p.slot + q; if (occ.has(k) || k < 0 || k >= s.sim.slots) out.push(i + ' cakisma ' + p.k); occ.add(k); }
        if (s.phase === 'play') for (const a of s.actors.values()) if (!Number.isFinite(a.x + a.y)) out.push(i + ' NaN ' + a.k + JSON.stringify([f, a.mode, a.x, a.y, a.ox, a.oy, a.hx, a.sc, a.gl, a.p.slot, s.slotW]));
        if (out.length > 5) return { out };
      }
      if (!s.res) out.push(i + ' bitmedi'); else { s.res.t = 5; s.over(A.c); } if (s.held) out.push(i + ' elde kaldi'); dl += s.sim.delivered; ch += s.sim.chaosCount;
    } return { out, dl, ch };
  }, [w, n]).catch(e => { bad.push(e.message); return {}; });
})); await b.close(); console.log(JSON.stringify(res)); console.log(bad.slice(0, 5).join('\n') || 'istisna yok'); process.exit(bad.length || res.some(r => r.out?.length) ? 1 : 0);
