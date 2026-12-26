// Kayit. iOS kabugu acilista window.__save'i doldurur ve her yazmayi UserDefaults'a alir.
const KEY = 'asansorcu.v1';
export const fresh = () => ({
  v: 1, wallet: 0, stars: [], zones: [0], next: 0, up: {}, decor: { duvar: 'sade', zemin: 'tahta', lamba: 'ampul', biblo: 'yok' }, owned: ['sade', 'tahta', 'ampul', 'yok'],
  carried: {}, read: {}, met: {}, best: 0, ended: false, gorev: [], gorevNo: 0, gorevSon: '', gun: { t: 0, seri: 0 }, rek: {}, set: { ses: 1, muzik: 1, titresim: 1, sarsinti: globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 0 : 1, dil: '' }, hint: {},
});
export function load() {
  let raw = globalThis.__save || null;
  if (!raw) try { raw = localStorage.getItem(KEY); } catch { /* ozel gezinme */ }
  try { const o = typeof raw === 'string' ? JSON.parse(raw) : raw; if (o && o.v === 1) { const f = fresh(); return { ...f, ...o, set: { ...f.set, ...o.set }, decor: { ...f.decor, ...o.decor } }; } } catch { /* bozuk kayit: bastan */ }
  return fresh();
}
export function store(s) {
  const j = JSON.stringify(s);
  globalThis.webkit?.messageHandlers?.save?.postMessage(j);
  try { localStorage.setItem(KEY, j); } catch { /* yer yok */ }
}
