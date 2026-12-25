// Insan hizinda oynayan bot: dengeyi olcmek icin. skill 0 acemi, 1 usta.
import { Shift } from '../src/core/sim.js';
import { KINDS } from '../src/core/data.js';
export function play(cfg, levels, seed, skill = .7) {
  const s = new Shift(cfg, levels, seed), act = 1.25 - skill * .7; let wait = 1, guard = 0;
  const log = { chaos: 0 };
  while (!s.over && guard++ < 60 * 400) {
    s.step(1 / 60);
    for (const e of s.drain()) if (e.type === 'chaos') log.chaos++;
    wait -= 1 / 60; if (wait > 0 || s.over || s.stun > 0) continue;
    if (s.state === 'open') {
      const hall = s.inHall(s.floor).sort((a, b) => a.patience - b.patience);
      let done = false;
      for (const p of hall) {
        const cab = s.inCabin();
        if (s.weight() + KINDS[p.k].kg > s.cap) continue;
        if (KINDS[p.k].w === 'all' && cab.length) continue;
        let best = null;
        for (let sl = 0; sl <= s.slots - s.w(p); sl++) {
          const L = s.layout(p, sl); if (!L) continue;
          const r = s.relations(L);
          const v = -r.bad.length * 10 + r.good.length * 3 - r.wet.length;
          if (!best || v > best.v) best = { v, sl };
        }
        const careless = s.rng() > .75 + skill * .25;
        if (best && (best.v > -9 || careless)) { s.place(p, best.sl); done = true; break; }
      }
      wait = act; if (done) continue;
      // sorun varsa cabinde yeniden diz
      const cab = s.inCabin();
      let bestF = null;
      for (const f of s.open) {
        if (f === s.floor) continue;
        const d = Math.abs(f - s.pos); let v = 0;
        for (const p of cab) if (p.to === f) v += 3 + (1 - p.patience) * 2;
        if (cab.reduce((a, p) => a + s.w(p), 0) < s.slots) for (const p of s.inHall(f)) v += 1.2 + (1 - p.patience) * 2;
        v /= (1.2 + d * .5); if (v > 0 && (!bestF || v > bestF.v)) bestF = { v, f };
      }
      if (bestF) s.tapFloor(bestF.f);
    } else if (s.state === 'moving' && skill > .3) {
      const r = s.relations();
      if (r.bad.length) {
        let best = null;
        for (const p of s.inCabin()) for (let sl = 0; sl <= s.slots - s.w(p); sl++) { const L = s.layout(p, sl); if (!L) continue; const n = s.relations(L).bad.length; if (!best || n < best.n) best = { n, p, sl }; }
        if (best && best.n < r.bad.length) s.place(best.p, best.sl);
        wait = act * .8;
      }
    }
  }
  return { tips: s.tips, stars: s.stars(), delivered: s.delivered, lost: s.lost, chaos: log.chaos, best: s.bestCombo, t: s.clock };
}
