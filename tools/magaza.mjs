// App Store goruntuleri (6,9 inc: 1320x2868), iki dilde, oyunun kendi karelerinden. node tools/magaza.mjs
import { createRequire } from 'node:module'; import fs from 'node:fs'; const { chromium } = createRequire('/')('playwright');
const root = new URL('..', import.meta.url).pathname, html = fs.readFileSync(root + 'dist/index.html', 'utf8'), fonts = html.match(/@font-face[^}]*}/g).join('');
const SOZ = { tr: ['Herkesi sığdır,\nkimseyi küstürme', 'Kediyle balığı\nyan yana koyma!', 'Herkesin\nbir huyu var', '50. kata kadar\nyolun var', 'Asansörünü\ngeliştir, süsle', 'Her sakinin\nbir hikâyesi var'],
  en: ['Fit everyone in,\nupset no one', 'Never put the cat\nnext to the fish!', 'Everybody has\na quirk', 'Work your way up\nto floor 50', 'Upgrade it,\ndecorate it', 'Every resident\nhas a story'] };
const kayit = { v: 1, up: { kabin: 1, halat: 4, motor: 2 }, zones: [0, 1, 2, 3, 4], next: 17, wallet: 1240, stars: [3, 3, 2, 3, 3, 2, 3, 3, 2, 3, 1, 2, 3, 2, 2, 3, 1], carried: { muzeyyen: 30, rifat: 17, sabri: 9, nizam: 12 }, read: { muzeyyen: 4, rifat: 3, sabri: 2, nizam: 2 }, met: {}, hint: {}, owned: ['sade', 'tahta', 'ampul', 'yok', 'deniz', 'kilim', 'avize', 'boncuk', 'lale'], decor: { duvar: 'deniz', zemin: 'kilim', lamba: 'avize', biblo: 'boncuk' }, set: {} };
for (const k of ['muzeyyen', 'sabri', 'cino', 'nizam', 'piyano', 'rifat', 'saziment', 'hilmi', 'pakize', 'bahtiyar', 'nermin', 'burhan']) kayit.met[k] = kayit.hint[k] = 1; kayit.hint.cay = 1;
const b = await chromium.launch();
async function cek(dil) {
  const p = await b.newPage({ viewport: { width: 440, height: 956 }, deviceScaleFactor: 3 }), hata = []; p.on('pageerror', e => hata.push(e.message));
  await p.addInitScript(([s, l]) => { window.__lang = l; window.__save = s; }, [JSON.stringify(kayit), dil]); await p.goto('file://' + root + 'dist/index.html'); await p.waitForFunction(() => window.__app);
  await p.evaluate(() => { requestAnimationFrame = () => 0; const A = __app; A.pace = () => {}; A.resize(); window.f = n => { while (n--) A.frame(.04); }; window.git = async i => { A.go(() => (A.nv ||= A.scene.nav).play(i)); f(20); A.scene.cards = []; if (A.scene.phase === 'intro') A.scene.start(); const s = A.scene.sim; s.ps = []; A.scene.actors.clear(); s.script = []; s.spawnT = 999; f(1); return s; };
    window.koy = (k, slot, to) => { const P = A.scene, s = P.sim, q = s.spawn(k, s.floor, to); s.place(q, slot); for (const e of s.drain()) P.on(e); }; window.bekle = (k, from, to, x) => { const P = A.scene, s = P.sim, q = s.spawn(k, from, to); if (x) q.patience = x; for (const e of s.drain()) P.on(e); }; }); await p.waitForTimeout(80);
  const kare = async () => (await p.screenshot({ type: 'png' })).toString('base64'), im = [];
  await p.evaluate(async () => { const s = await git(18); s.tips = 905; s.combo = 9; s.cay = 1; __app.scene.goalsHit = 2; __app.scene.shownTips = 905; [['nizam', 0, 3], ['nermin', 1, 3], ['rifat', 2, 2], ['saziment', 3, 5], ['cino', 4, 4]].forEach(a => koy(...a)); bekle('muzeyyen', 0, 4, .8); bekle('hilmi', 0, 1, .55); bekle('sabri', 3, 0, .5); bekle('pakize', 5, 0, .75); s.time = 52; f(55); }); im.push(await kare());
  await p.evaluate(async () => { const s = await git(5); s.tips = 310; s.combo = 4; __app.scene.goalsHit = 1; __app.scene.shownTips = 310; [['cino', 0, 3], ['muzeyyen', 1, 4], ['sabri', 2, 5]].forEach(a => koy(...a)); bekle('nizam', 4, 0, .7); s.time = 40; f(20); s.vmax = .55; s.tapFloor(5); for (const e of s.drain()) __app.scene.on(e); let g = 0; while (!s.chaosCount && g++ < 200) f(1); f(13); }); im.push(await kare());
  await p.evaluate(async () => { const A = __app; delete A.save.hint.nizam; A.go(() => A.nv.play(3)); f(45); }); im.push(await kare());
  await p.evaluate(() => { const A = __app; A.save.hint.nizam = 1; A.go(() => A.nv.home()); f(60); A.scene.s -= 60; f(1); }); im.push(await kare());
  await p.evaluate(() => { const A = __app; A.go(() => A.nv.shop()); f(40); A.scene.tab = 1; f(3); }); im.push(await kare());
  await p.evaluate(() => { const A = __app; A.go(() => A.nv.folk()); f(40); A.scene.who = 'nizam'; A.scene.isNew = 1; A.scene.t0 = 0; f(20); A.scene.s = 232; f(1); }); im.push(await kare());
  const q = await b.newPage({ viewport: { width: 440, height: 956 }, deviceScaleFactor: 3 }); fs.mkdirSync(root + 'magaza/' + dil, { recursive: true });
  for (let i = 0; i < im.length; i++) {
    await q.setContent(`<style>${fonts}body{margin:0;width:440px;height:956px;overflow:hidden;background:repeating-linear-gradient(90deg,#8f1d38 0 26px,#a42a43 26px 44px,#7a1530 44px 62px)}h1{margin:0;height:176px;display:flex;align-items:center;justify-content:center;font:400 46px/50px Rakkas;color:#ffd45e;text-align:center;white-space:pre-line;-webkit-text-stroke:10px #2b1022;paint-order:stroke fill}
      .c{position:absolute;left:40px;top:180px;width:360px;border:7px solid #e9b04a;outline:4px solid #2b1022;border-radius:42px 42px 0 0;overflow:hidden;box-shadow:0 0 50px #2b1022}img{display:block;width:360px}</style><h1>${SOZ[dil][i]}</h1><div class=c><img src="data:image/png;base64,${im[i]}"></div>`);
    await q.evaluate(() => Promise.all([document.fonts.load('46px Rakkas', 'aşğ'), document.images[0].decode()])); await q.screenshot({ path: `${root}magaza/${dil}/${i + 1}.jpg`, type: 'jpeg', quality: 92 });
  }
  if (hata.length) throw new Error(hata.join('\n'));
}
await Promise.all(['tr', 'en'].map(cek)); await b.close(); console.log('tamam');
