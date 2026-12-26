// Simulatorde oyunu gercek dokunma olaylariyla oynatir, kare hizini olcer, sonucu kabuga yazar.
(() => {
  const err = []; addEventListener('error', e => err.push(e.message)); const iv = setInterval(() => {
    const A = window.__app; if (!A?.scene) return; clearInterval(iv);
    const S = A.save; S.zones = [0, 1, 2, 3, 4, 5]; S.next = 20; S.stars = Array(20).fill(2); S.up = { motor: 3, halat: 3, kapi: 2, kabin: 1, radyo: 2 }; S.wallet = 4321; for (const k of ['muzeyyen', 'sabri', 'cino', 'nizam', 'nermin', 'burhan', 'pakize', 'hilmi', 'saziment', 'piyano', 'yagmur', 'defne', 'ozan']) S.met[k] = S.hint[k] = 1; A.store();
    const nav = A.scene.nav; A.go(() => nav.play(26));
    const ev = (t, x, y) => dispatchEvent(new PointerEvent(t, { pointerId: 7, pointerType: 'touch', clientX: A.ox + x * A.k, clientY: A.oy + y * A.k, bubbles: true }));
    const hit = id => { const h = A.hits.find(q => q.id === id); if (h) { ev('pointerdown', h.x + h.w / 2, h.y + h.h * .7); setTimeout(() => ev('pointerup', h.x + h.w / 2, h.y + h.h * .7), 40); } };
    const oyna = setInterval(() => {
      if (A.scene.sim?.cay >= 1 && A.scene.phase === 'play' && !A.scene.held) hit('cay');
      const P = A.scene, s = P.sim; if (!s || P.phase !== 'play' || P.held || s.over || s.state !== 'open') return;
      for (const p of s.inHall(s.floor)) { let best = null; for (let i = 0; i <= s.slots - s.w(p); i++) { const L = s.layout(p, i), r = L && s.relations(L); if (r && !r.bad.length && (!best || r.good.length > best.g)) best = { i, g: r.good.length }; } const a = best && P.actor(p);
        if (a && Math.abs(a.ox) < 3 && s.weight() < s.cap - 190) { const X = P.cabX + (best.i + s.w(p) / 2) * P.slotW, Y = P.cabY + P.cabH * .7, x0 = a.x, y0 = a.y - 60; ev('pointerdown', x0, y0); for (let q = 1; q <= 8; q++) setTimeout(() => ev('pointermove', x0 + (X - x0) * q / 8, y0 + (Y - y0) * q / 8), q * 24); setTimeout(() => ev('pointerup', X, Y), 230); return; } }
      const c = s.inCabin(); const f = c.length ? c[0].to : s.open.find(f => s.inHall(f).length); if (f != null) hit('f' + f);
    }, 420);
    const js = [], ara = []; let son = 0; const kare = A.frame.bind(A); A.frame = dt => { const t = performance.now(); if (son) ara.push(t - son); son = t; kare(dt); js.push(performance.now() - t); };
    const yuzde = (a, q) => +a.sort((x, y) => x - y)[Math.floor(a.length * q)]?.toFixed(1);
    setTimeout(() => { js.length = ara.length = 0; }, 5000);
    setTimeout(() => { clearInterval(oyna); const s = A.scene.sim; window.webkit.messageHandlers.log.postMessage(JSON.stringify({ dil: document.documentElement.lang, ekran: [innerWidth, innerHeight, devicePixelRatio], cozunurluk: A.cap, ustBosluk: Math.round(A.st), kare: ara.length, fps: +(1000 * ara.length / ara.reduce((a, b) => a + b, 0)).toFixed(1), araP95: yuzde(ara, .95), jsOrta: yuzde(js, .5), jsP95: yuzde(js, .95), ses: A.audio.ctx?.state, tasinan: s?.delivered, bahsis: s?.tips, kaos: s?.chaosCount, cay: s?.cayKac, hata: err })); }, 32000);
  }, 100);
})();
