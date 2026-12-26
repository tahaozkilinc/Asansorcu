import test from 'node:test';
import assert from 'node:assert/strict';
import { Shift } from '../src/core/sim.js';
import fs from 'node:fs';
import { EN } from '../src/core/en.js';
import { UPGRADES, DECOR, SHIFTS, ZONES, KINDS, RESIDENTS, HOMES, STORY_AT } from '../src/core/data.js';
import { STORIES, RULES, ENDING } from '../src/core/stories.js';
import { play } from './bot.js';

const lab = (o = {}, lv = {}) => new Shift({ z: 0, time: 90, every: 999, max: 0, goals: [1, 2, 3], script: [], mix: [], yeni: [], ...o }, lv, 7);
const put = (s, k, slot, to = 4) => { const p = s.spawn(k, s.floor, to); assert.ok(s.place(p, slot), k + ' binemedi'); return p; };
const run = (s, sec, until) => { const ev = []; for (let i = 0; i < sec * 60; i++) { s.step(1 / 60); ev.push(...s.drain()); if (until && ev.some(e => e.type === until)) break; } return ev; };

test('vardiya verileri tutarli', () => {
  SHIFTS.forEach((c, i) => {
    const s = new Shift(c, {}, 1), open = s.open;
    for (const x of c.script) { assert.ok(open.includes(x.from) && open.includes(x.to), `${i}: kapali kat ${x.k}`); assert.notEqual(x.from, x.to); }
    for (const [k] of c.mix) { assert.ok(KINDS[k]); assert.ok(HOMES[k] !== undefined); }
    assert.ok(c.time >= 60 && c.time <= 120); assert.ok(c.goals[0] < c.goals[1] && c.goals[1] < c.goals[2]);
    assert.ok(c.floors ? c.floors.every(f => f < ZONES[c.z].floors.length) : true);
  });
  for (const k of RESIDENTS) { assert.equal(STORIES[k].length, STORY_AT.length); assert.ok(RULES[k]); }
  const seen = new Set(SHIFTS.flatMap(c => c.yeni)); for (const k of RESIDENTS) assert.ok(seen.has(k), k + ' hic tanitilmiyor');
});
test('balik ve kedi yan yana kaos, arada biri varsa huzur', () => {
  let s = lab(); put(s, 'muzeyyen', 0); put(s, 'sabri', 1); assert.equal(s.relations().bad.length, 1);
  s.tapFloor(5); s.vmax = .5; assert.ok(run(s, 6, 'chaos').some(e => e.type === 'chaos')); assert.equal(s.combo, 0);
  s = lab(); put(s, 'muzeyyen', 0); put(s, 'cino', 1); put(s, 'sabri', 2); assert.equal(s.relations().bad.length, 0);
  s = lab(); put(s, 'muzeyyen', 0); put(s, 'sabri', 2); assert.equal(s.relations().bad.length, 0, 'bos yer de ayirir');
});
test('vampir aynayi gorurse kotu; insan perdeler, hayalet perdelemez', () => {
  const s = lab({ mirror: true }); put(s, 'nizam', 1); assert.equal(s.relations().bad[0].why, 'ayna');
  put(s, 'burhan', 3); assert.equal(s.relations().bad.length, 1); put(s, 'cino', 2); assert.equal(s.relations().bad.length, 0);
});
test('piyano butun kabini kaplar', () => {
  const s = lab(); put(s, 'piyano', 2); const p = s.spawn('cino', s.floor, 4); assert.equal(s.place(p, 0), false);
  const q = lab(); put(q, 'cino', 0); assert.equal(q.place(q.spawn('piyano', q.floor, 4), 0), false);
});
test('agirlik siniri kapiyi kilitler, balon hafifletir', () => {
  const s = lab(); put(s, 'bahtiyar', 0); put(s, 'hilmi', 1); assert.ok(s.overweight()); assert.equal(s.tapFloor(4), false);
  put(s, 'ozan', 3); assert.equal(s.overweight(), false); assert.equal(s.tapFloor(4), true);
});
test('dede her katta durdurur', () => {
  const s = lab(); put(s, 'rifat', 0, 4); s.tapFloor(4); const ev = run(s, 14, 'deliver'); assert.deepEqual(ev.filter(e => e.type === 'arrive').map(e => e.floor), [2, 3, 4]);
});
test('sikisik kabinde araya sokma ve yer degistirme', () => {
  const s = lab(); const a = put(s, 'cino', 0), b = put(s, 'rifat', 1), c = put(s, 'defne', 2); put(s, 'saziment', 1);
  assert.equal(new Set(s.inCabin().map(p => p.slot)).size, 4); assert.ok(s.place(a, 3)); assert.equal(a.slot, 3); assert.equal(new Set(s.inCabin().map(p => p.slot)).size, 4); void b; void c;
});
test('burhan basini unutur, bas sonra kendi katina gider', () => {
  const s = lab(); put(s, 'burhan', 0, 2); s.tapFloor(2); const ev = run(s, 5, 'kelle'); const h = ev.find(e => e.type === 'kelle').p; assert.equal(h.where, 'cabin'); run(s, 1); s.tapFloor(h.to); assert.ok(run(s, 9, 'deliver').some(e => e.type === 'deliver' && e.p === h));
});
test('nine komsusunun sabrini geri getirir', () => {
  const s = lab(); const p = put(s, 'cino', 0); put(s, 'saziment', 1); p.patience = .4; run(s, 3); assert.ok(p.patience > .4);
});
test('bulundugun katin dugmesi kapiyi acik tutar, kapaniyorsa geri acar', () => {
  const s = lab(); put(s, 'cino', 0, 4); s.tapFloor(4); s.step(.05); assert.equal(s.state, 'closing'); assert.equal(s.tapFloor(1), true); assert.equal(s.target, null);
  const ev = run(s, 3); assert.equal(s.state, 'open'); assert.ok(!ev.some(e => e.type === 'arrive' || e.type === 'go'));
  s.state = 'opening'; s.door = .4; assert.equal(s.tapFloor(1), false); assert.equal(s.state, 'opening'); run(s, 2); assert.equal(s.state, 'open');
});
test('ara durakta yuk fazlaysa bekler, hafifleyince kendi devam eder', () => {
  const s = lab(); put(s, 'rifat', 0, 4); put(s, 'ozan', 1, 2); const b = put(s, 'bahtiyar', 2, 4); s.cap = 210; assert.equal(s.tapFloor(4), true);
  const ev = run(s, 8); assert.equal(s.floor, 2); assert.equal(s.state, 'open'); assert.equal(ev.filter(e => e.type === 'overweight').length, 1); assert.equal(s.target, 4);
  assert.ok(s.unboard(b)); assert.ok(run(s, 14, 'deliver').some(e => e.type === 'deliver' && e.p.k === 'rifat'));
});
test('dede varken yolda yon degisirse gecilen katta da durur', () => {
  const s = lab(); put(s, 'rifat', 0, 4); s.tapFloor(4); while (s.pos < 1.4) s.step(1 / 60); s.tapFloor(0); assert.deepEqual(run(s, 12).filter(e => e.type === 'arrive').map(e => e.floor), [1, 0]);
});
test('ayni yolcuyu indirip bindirmek kombo kazandirmaz', () => {
  const s = lab(); const p = put(s, 'cino', 0, 5); put(s, 'defne', 2, 5); s.tapFloor(2); assert.equal(s.combo, 1); run(s, 4); assert.equal(s.state, 'open');
  assert.ok(s.unboard(p)); assert.ok(s.place(p, 0)); s.tapFloor(3); assert.equal(s.combo, 1);
});
test('kaosta parmakta tutulan yolcu da karisir, slotlar cakismaz', () => {
  let degisti = 0; for (let n = 0; n < 12; n++) { const s = lab(); s.rng = new Shift(s.cfg, {}, n + 1).rng; const a = put(s, 'muzeyyen', 0), b = put(s, 'sabri', 1), c = put(s, 'cino', 3); s.dragging = a; const eski = [a.slot, b.slot, c.slot].join(); s.chaos(s.relations().bad[0]); if ([a.slot, b.slot, c.slot].join() !== eski) degisti++; assert.equal(new Set([a.slot, b.slot, c.slot]).size, 3); }
  assert.ok(degisti > 6);
});
test('kusen yolcu nineyle yatisirsa bahsisini verir', () => {
  const s = lab(); const p = put(s, 'cino', 0, 4); p.patience = .001; run(s, 1); assert.ok(p.fed); put(s, 'saziment', 1, 5); run(s, 10); assert.ok(!p.fed); s.tapFloor(4); assert.ok(run(s, 9, 'deliver').some(e => e.type === 'deliver' && e.p === p));
});
test('her vardiya acemi botla bile bir fener verir, usta ustun gelir', () => {
  const lv = { motor: 1, halat: 1, kapi: 1, kabin: 0, radyo: 1 }; const avg = (c, sk) => [1, 2, 3, 4, 5].reduce((a, i) => a + play(c, lv, i * 31, sk).tips, 0) / 5; let up = 0;
  SHIFTS.forEach((c, i) => { const lo = avg(c, .2), hi = avg(c, .95); assert.ok(lo >= c.goals[0], `${i}: ${lo} < ${c.goals[0]}`); if (hi > lo) up++; }); assert.ok(up > SHIFTS.length * .7);
});
test('butun metinlerin Ingilizcesi var', () => {
  const need = new Set(); for (const o of [KINDS, ZONES, UPGRADES]) for (const k in o) { need.add(o[k].name); if (o[k].desc) need.add(o[k].desc); }
  for (const c in DECOR) { need.add(DECOR[c].name); DECOR[c].items.forEach(i => need.add(i.name)); }
  for (const k in STORIES) { need.add(RULES[k]); STORIES[k].forEach(s => need.add(s)); } ENDING.forEach(e => need.add(e.t));
  for (const f of ['play', 'menus']) for (const m of fs.readFileSync(new URL(`../src/scenes/${f}.js`, import.meta.url), 'utf8').matchAll(/'((?:[^'\\\n]|\\.)*[çğıöşüÇĞİÖŞÜ](?:[^'\\\n]|\\.)*)'/g)) need.add(m[1].replace(/\\'/g, "'"));
  need.delete('Asansörcü'); for (const s of need) assert.ok(EN[s], 'cevirisi yok: ' + s);
});
