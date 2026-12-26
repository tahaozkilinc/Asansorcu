// Gorev defteri ve gunun vardiyasi: kaydi degistirir, cizimden habersizdir.
import { SHIFTS, KINDS, RESIDENTS } from './data.js';
import { rngFrom } from './sim.js';
const { floor, min, max, round } = Math;

// s: metin ({n} sayi, {k} sakin), n: seviyeye gore hedef, al: vardiya sonucundan gelen ilerleme, enb: toplanmaz, en iyisi sayilir
export const GOREVLER = {
  tasi:   { s: '{n} yolcu taşı', n: l => 12 + l * 4, al: r => r.tasinan },
  sakin:  { s: '{k}: {n} kez taşı', n: l => 3 + floor(l / 3), al: (r, g) => r.sakin[g.k] || 0 },
  tam:    { s: '{n} kez tam kabin kur', n: l => 2 + floor(l / 2), al: r => r.tam, var: S => S.next >= 2 },
  sevgi:  { s: 'Sevenlerden {n} bahşiş al', n: l => 3 + floor(l / 2), al: r => r.sevgi, var: S => S.zones.length > 1 },
  kombo:  { s: 'Bir vardiyada {n} kombo yap', n: l => min(15, 6 + l), al: r => r.kombo, enb: 1 },
  huzur:  { s: '{n} vardiyayı kaossuz bitir', bir: 'Bir vardiyayı kaossuz bitir', n: l => 1 + floor(l / 4), al: r => r.fener && !r.kaos ? 1 : 0 },
  fener:  { s: '{n} vardiyada üç fener yak', bir: 'Bir vardiyada üç fener yak', n: l => 1 + floor(l / 5), al: r => r.fener === 3 ? 1 : 0 },
  bahsis: { s: '{n} bahşiş topla', n: l => 200 + l * 150, al: r => r.bahsis },
  cay:    { s: '{n} kez çay dağıt', n: l => 2 + floor(l / 3), al: r => r.cay, var: S => S.next >= 3 },
};
export const bitti = g => g.v >= g.n;
export function doldur(S, rnd = Math.random) { // defterde hep uc farkli gorev olsun
  const l = min(12, floor(S.gorevNo / 3));
  while (S.gorev.length < 3) {
    const tur = Object.keys(GOREVLER).filter(t => t !== S.gorevSon && !S.gorev.some(g => g.t === t) && (GOREVLER[t].var?.(S) ?? true)), t = tur[floor(rnd() * tur.length)], g = { t, v: 0, n: GOREVLER[t].n(l), odul: 30 + l * 15 };
    if (t === 'sakin') { const met = RESIDENTS.filter(k => S.met[k] && k !== 'piyano'); g.k = met.length ? met[floor(rnd() * met.length)] : 'muzeyyen'; }
    S.gorev.push(g);
  }
  return S.gorev;
}
export function isle(S, r) { // vardiya sonucu; yeni tamamlananlari dondurur
  const yeni = []; for (const g of S.gorev) { if (bitti(g)) continue; const G = GOREVLER[g.t], a = G.al(r, g); g.v = min(g.n, G.enb ? max(g.v, a) : g.v + a); if (bitti(g)) yeni.push(g); } return yeni;
}
export function odulAl(S, i, rnd) { const g = S.gorev[i]; if (!g || !bitti(g)) return 0; S.wallet += g.odul; S.gorev.splice(i, 1); S.gorevNo++; S.gorevSon = g.t; doldur(S, rnd); return g.odul; }

// ---- gunun vardiyasi: herkese ayni gun ayni kural ----
export const KURALLAR = [
  { id: 'acele', name: 'Herkesin acelesi var', desc: 'Sabır çabuk tükenir, bahşiş bir buçuk kat', sabirK: 1.5, tipK: 1.5, gk: 1.2 },
  { id: 'motor', name: 'Motor coştu', desc: 'Kabin çok daha hızlı gider', hizK: 1.7, gk: 1.1 },
  { id: 'bayram', name: 'Bayram kalabalığı', desc: 'Yolcular peş peşe gelir', sikK: .72, gk: 1.1 },
  { id: 'seven', name: 'Sevenler günü', desc: 'Yan yana duran sevenler üç kat bahşiş verir', askK: 3, gk: 1 },
  { id: 'halat', name: 'Halat yıpranmış', desc: 'Az yük taşır, bahşiş bir buçuk kat', yukK: .72, tipK: 1.5, gk: 1.2 },
];
export const gunNo = (d = new Date()) => floor((d.getTime() - d.getTimezoneOffset() * 6e4) / 864e5);
export const gunlukAcik = S => S.next >= 3;
export function gunluk(S, gun = gunNo()) {
  const r = rngFrom(gun * 7919), k = KURALLAR[gun % KURALLAR.length], son = min(S.next, SHIFTS.length - 1), ilk = max(1, son - 6), sever = a => !(k.yukK && KINDS[a].w === 'all');
  let i = ilk + floor(r() * (son - ilk)); if (k.askK) while (i < son - 1 && !SHIFTS[i].mix.some(([a]) => a === 'saziment' || a === 'nermin' || a === 'defne')) i++;
  const c = SHIFTS[i];
  return { ...c, yeni: [], script: c.script.filter(x => sever(x.k)), mix: c.mix.filter(([a]) => sever(a)), every: c.every * (k.sikK || 1), max: c.max + (k.sikK ? 2 : 0), goals: c.goals.map(g => round(g * .9 * k.gk / 10) * 10), kural: k, gun, cay: true };
}
export const gunOdulu = seri => 40 + 25 * min(seri, 7);
export const siradakiSeri = (S, gun = gunNo()) => S.gun.t === gun - 1 ? S.gun.seri + 1 : 1;
export function gunBitti(S, gun) { if (S.gun.t >= gun) return 0; const seri = siradakiSeri(S, gun), o = gunOdulu(seri); S.gun = { t: gun, seri }; S.wallet += o; return o; }
