// node tools/balance.mjs [beceri] : her vardiya icin bot sonuclari ve onerilen hedefler
import { SHIFTS, UPGRADES, UP_ORDER, ZONES } from '../src/core/data.js';
import { play } from '../tests/bot.js';
const avg = (f, n = 24) => { const r = Array.from({ length: n }, (_, i) => f(i + 1)); const m = k => r.reduce((a, x) => a + x[k], 0) / n; return { tips: m('tips'), dl: m('delivered'), lost: m('lost'), ch: m('chaos'), stars: m('stars'), t: m('t') }; };
const skills = process.argv[2] && +process.argv[2] ? [+process.argv[2]] : [.2, .6, .95];
if (!process.argv.includes('--yaz')) for (const skill of skills) {
  const lv = { motor: 0, halat: 0, kapi: 0, kabin: 0, radyo: 0 }; let wallet = 0, plays = 0, zone = 0; const out = [];
  for (let i = 0; i < SHIFTS.length; i++) {
    const c = SHIFTS[i];
    const grind = n => { while (wallet < n) { const g = play(SHIFTS[i - 1], lv, 900 + plays, skill); wallet += g.tips; plays++; if (plays > 400) break; } };
    if (c.z > zone) { zone = c.z; grind(ZONES[zone].price); wallet -= ZONES[zone].price; }
    const a = avg(s => play(c, lv, s * 77, skill));
    wallet += a.tips; plays++;
    out.push(`${String(i).padStart(2)} z${c.z} bahsis ${a.tips.toFixed(0).padStart(4)} yildiz ${a.stars.toFixed(1)} hedef ${c.goals} tasinan ${a.dl.toFixed(1)} kayip ${a.lost.toFixed(1)} kaos ${a.ch.toFixed(1)} sure ${a.t.toFixed(0)} | cuzdan ${wallet.toFixed(0)} ${UP_ORDER.map(k => lv[k]).join('')}`);
    // bir gelistirme al: siradaki bolgeye para ayirarak
    for (let g = 0; g < 2; g++) {
      const opts = UP_ORDER.filter(k => lv[k] < UPGRADES[k].costs.length).map(k => [UPGRADES[k].costs[lv[k]], k]).sort((x, y) => x[0] - y[0]);
      if (opts[0] && wallet > opts[0][0] * 1.15) { wallet -= opts[0][0]; lv[opts[0][1]]++; }
    }
  }
  console.log(`\n== beceri ${skill} toplam oynanis ${plays}`); console.log(out.join('\n'));
}

if (process.argv.includes('--yaz')) { // hedefleri acemi botun ortalamasina gore yazar
  const fs = await import('node:fs'); const f = new URL('../src/core/data.js', import.meta.url); let src = fs.readFileSync(f, 'utf8'), i = 1; // 0: ogretici, elle ayarli
  const typical = [[0,0,0,0,0],[1,0,0,0,0],[1,1,0,0,0],[1,1,1,0,0],[1,1,1,0,1],[2,1,1,0,1],[2,1,1,0,1],[2,2,1,0,1],[2,2,1,0,2],[2,2,2,0,2],[2,2,2,1,2],[3,2,2,1,2],[3,2,2,1,2],[3,3,2,1,2],[3,3,2,1,2],[3,3,2,1,3]];
  src = src.replace(/goals: \[\d+, \d+, \d+\], yeni/g, m => {
    if (i >= SHIFTS.length) return m;
    const L = typical[Math.min(i, typical.length - 1)], lv = Object.fromEntries(UP_ORDER.map((k, j) => [k, L[j]]));
    const orta = sk => { const a = []; for (let q = 0; q < 24; q++) a.push(play(SHIFTS[i], lv, q * 131 + 7, sk).tips); return a.sort((x, y) => x - y)[12]; };
    const lo = orta(-.6), hi = orta(.4) * [0, .75, .8, .86][i] || orta(.4) * .94; i++; // acemi rahatca gecer; ucuncu fener ustalik ister
    const r = q => Math.max(10, Math.round(q / 10) * 10);
    return `goals: [${r(lo * .4)}, ${r(Math.min(lo * .78, hi * .82))}, ${r(hi)}], yeni`;
  });
  fs.writeFileSync(f, src);
}
