// Sakinlerin tasvirleri. Hepsi saga bakar; (0,0) ayaklarin ortasi, y yukari eksi.
// Her birinin parcalari (bir kez kesilir) ve kendine ait hareketi (pose) vardir.
import { INK, TAU, circle, clamp } from './kit.js';
const { sin, cos, abs, max, PI } = Math;
const C = {
  ten: '#eeb486', ten2: '#d9925f', ten3: '#f6caa0', solgun: '#c9d8b0', kizil: '#cf2f3a', kizil2: '#8f1d38', camgobegi: '#1f8f8a', koyucam: '#125a63',
  zeytin: '#8d9a35', hardal: '#efa92e', mor: '#6d3a78', koyumor: '#3b1d4d', gece: '#2b2350', gok: '#58b4c4', pembe: '#ef7f94', kum: '#f3d9a4', kahve: '#7a4526', koyukahve: '#4b2a20', ak: '#fbeed2', yesil: '#3f8a4c', hayalet: '#cdeede', hayalet2: '#a9cfe6',
};
const legs = (r, s, x, y, spread = 9, amp = .55, back = 'leg', front = 'leg') => {
  const a = s.walk ? sin(s.walk) * amp : 0;
  r.p(back, x - spread / 2, y, a + .02); r.p(front, x + spread / 2, y, -a - .02);
};
const bob = s => s.walk ? -abs(sin(s.walk)) * 3 : 0;

// govdenin sirta ve one tasmasi (olculdu): kabin kenarinda kimse kesilmesin
export const EN = { muzeyyen: [41, 54], sabri: [37, 53], cino: [46, 48], nizam: [39, 54], piyano: [145, 148], rifat: [29, 52], saziment: [35, 41], hilmi: [53, 75], pakize: [43, 50], bahtiyar: [70, 70], nermin: [50, 35], burhan: [32, 45], kelle: [21, 35], ozan: [43, 39], defne: [38, 48], yagmur: [40, 43] };
export const PUPPETS = {
  // ---------------------------------------------------------------- Balikli teyze
  muzeyyen: { h: 140, parts: {
    leg: [-12, -5, 28, 34, k => k.leg(24, 11, C.koyumor, C.kizil2)],
    body: [-42, -96, 84, 92, k => {
      k.f('M-15 -90 Q2 -98 17 -88 Q26 -60 37 -16 Q20 -5 0 -9 Q-20 -5 -38 -16 Q-28 -62 -15 -90Z', C.kizil);
      k.f('M-37 -21 Q-18 -11 0 -15 Q20 -11 36 -21 L38 -15 Q20 -4 0 -8 Q-20 -4 -39 -15Z', C.hardal);
      k.l('M0 -92 Q6 -50 2 -14', '#8f1d38', 2);
      k.flower(-17, -36, 5); k.flower(19, -38, 5); k.flower(-8, -60, 4); k.flower(15, -66, 3.6, 5); k.row(-30, -17, 30, -17, 11, 1.2);
    } ],
    arm: [-10, -9, 22, 48, k => k.limb(33, 13, C.kizil2, C.ten, 5.5).row(0, 6, 0, 24, 4, 1.2).rivet(0, 0)],
    head: [-34, -50, 72, 66, k => {
      k.f('M-20 6 Q-34 12 -32 -2 Q-24 -6 -18 -4Z', C.koyucam);
      k.f('M-12 8 Q-20 -10 -13 -26 Q-2 -38 14 -31 Q21 -26 20 -18 Q35 -12 32 -5 Q29 0 20 -2 Q20 10 8 13 Q-4 14 -12 8Z', C.ten);
      k.f('M-16 12 Q-28 -10 -18 -30 Q-4 -48 15 -38 Q22 -33 19 -27 Q6 -32 -1 -20 Q-6 -8 1 13 Q-8 18 -16 12Z', C.camgobegi);
      k.row(14, -34, -3, -28, 4, 1.3); k.row(-5, -23, -5, 7, 6, 1.3); k.flower(-13, -14, 4.2, 6, 1.3);
      k.o(11, 4, 3.4, '#e88768', 0);
    }],
    bag: [-20, -4, 40, 60, k => {
      k.l('M-3 0 Q-10 12 -13 22 M3 0 Q10 12 13 22', INK, 2);
      k.f('M-14 20 Q0 26 14 20 Q19 42 9 50 Q0 54 -9 50 Q-19 42 -14 20Z', 'rgba(240,225,170,.55)');
      k.l('M-13 28 L10 50 M-6 23 L14 42 M13 28 L-10 50 M6 23 L-14 42', 'rgba(28,15,32,.55)', 1.2);
    }],
    fish: [-13, -40, 26, 48, k => { // kuyrugu yukarida
      k.f('M-9 -38 Q0 -30 9 -38 Q7 -26 3 -22 Q12 -8 4 4 Q0 8 -4 4 Q-12 -8 -3 -22 Q-7 -26 -9 -38Z', C.gok);
      k.l('M-5 -14 Q0 -10 5 -14 M-6 -8 Q0 -3 6 -8', C.koyucam, 1.5); k.o(2, 0, 1.6, INK, 0); k.h(0, -19, 1.1, 0, -30, 1.2);
    }],
  }, pose(r, s) {
    const y = bob(s), sw = sin(s.t * 1.7) * .04;
    legs(r, s, 0, -22, 14);
    r.p('arm', -13, -80 + y, .3 + sin(s.walk || s.t) * .15);
    r.at(0, y, sw * .5, () => {
      r.p('body', 0, 0, 0, 1 + sin(s.t * 2.2) * .012, 1 + sin(s.t * 2.2) * .014);
      r.at(3, -92 + sin(s.t * 2.2), sw + s.gy * .1 + (s.fear ? sin(s.t * 30) * .04 : 0), () => { r.p('head'); r.eye(9, -14, 5.2, s); r.mouth(13, 5, 10, s); });
      const lift = s.fear * -1.6, a = -.55 + sin(s.t * 1.7 + 1) * .08 + lift;
      r.at(12, -79, a, () => { r.p('arm'); r.at(0, 33, -a + sin(s.t * 2.4) * .12 + (s.sway || 0), () => {
        const flap = sin(s.t * (s.fear ? 28 : 9)) * (s.fear ? .5 : max(0, sin(s.t * .9)) * .35);
        r.p('fish', -4, 34, -.2 + flap); r.p('fish', 6, 38, .25 - flap * .8, .85, .85); r.p('bag'); }); });
    });
  } },
  // ---------------------------------------------------------------- Kedili adam
  sabri: { h: 178, parts: {
    leg: [-10, -4, 28, 52, k => k.leg(44, 11, C.koyukahve, INK).row(0, 8, 0, 30, 4, 1)],
    body: [-24, -118, 50, 82, k => {
      k.f('M-12 -112 Q2 -119 14 -110 Q20 -80 19 -44 Q0 -36 -19 -44 Q-20 -84 -12 -112Z', C.zeytin);
      k.f('M3 -114 L14 -110 Q19 -80 19 -44 Q12 -40 6 -40 Q8 -80 3 -114Z', '#b6bb55');
      k.row(9, -100, 11, -48, 6, 1.6); k.row(-14, -48, 2, -43, 5, 1.2); k.f('M-14 -66 L-2 -64 L-3 -52 L-14 -54Z', '#6f7c26', 1.8); k.row(-11, -62, -5, -61, 2, 1.1);
    }],
    arm: [-10, -9, 22, 52, k => k.limb(38, 11, '#6f7c26', C.ten3, 5).row(0, 8, 0, 28, 4, 1.1).rivet(0, 0)],
    head: [-22, -44, 60, 58, k => {
      k.f('M-10 9 Q-18 -8 -12 -24 Q-3 -38 11 -33 Q19 -28 18 -18 Q36 -14 35 -6 Q32 1 18 -3 Q19 8 10 11 Q-2 14 -10 9Z', C.ten3);
      k.f('M-13 -12 Q-18 -26 -8 -33 Q-10 -22 -6 -13Z', '#8c8175', 1.8);
      k.l('M-8 -33 Q2 -42 13 -34 M-6 -31 Q4 -38 14 -32', INK, 1.6);
      k.o(-8, -8, 4, C.ten, 1.8);
      k.f('M10 -1 Q18 -6 27 0 Q29 5 24 5 Q18 1 8 6Z', INK, 0);
    }],
    cat: [-30, -26, 56, 40, k => {
      k.f('M-24 6 Q-28 -10 -8 -11 Q8 -12 14 -4 Q18 6 8 9 Q-12 13 -24 6Z', C.hardal);
      k.l('M-16 -9 L-15 -2 M-9 -11 L-8 -3 M-2 -11 L-1 -4', '#b5651d', 2.6); k.row(-19, 4, -4, 6, 4, 1);
      k.f('M-20 5 Q-23 13 -17 13 Q-14 10 -14 7Z M2 6 Q1 13 7 13 Q9 10 8 6Z', C.hardal, 2);
    }],
    cathead: [-16, -20, 32, 32, k => {
      k.f('M-10 -4 L-11 -17 L-3 -10 L4 -10 L11 -17 L11 -3 Q11 8 0 8 Q-11 8 -10 -4Z', C.hardal);
      k.l('M-3 -9 L-2 -5 M2 -9 L1 -5', '#b5651d', 2); k.f('M-1.5 1 L2.5 1 L.5 3.4Z', C.pembe, 0); k.l('M-12 1 L-5 2 M12 1 L6 2 M-11 5 L-5 4 M11 5 L6 4', INK, .9);
    }],
    tail: [-8, -32, 26, 38, k => k.f('M-4 2 Q-6 -14 6 -28 Q13 -32 13 -24 Q4 -14 5 2 Q0 5 -4 2Z', C.hardal).l('M-3 -9 L5 -7 M0 -17 L7 -14', '#b5651d', 2.2)],
  }, pose(r, s) {
    const y = bob(s), br = sin(s.t * 1.9) * .01, hunt = s.cat || 0;
    legs(r, s, 0, -44, 11, .45);
    r.p('arm', -9, -104 + y, .1 - sin(s.walk || 0) * .4);
    r.at(0, y, br, () => {
      r.p('body', 0, 0, 0, 1, 1 + br);
      r.at(3, -113, -.02 + sin(s.t * 1.1) * .03 + s.gy * .08, () => { r.p('head'); r.eye(8, -14, 4.6, s); if (s.mood > -.2 || s.fear) r.mouth(15, 7, 7, s); });
      r.p('tail', -17, -150, -.5 + sin(s.t * 2.6) * (.35 + hunt * .4));
      r.p('cat', 3, -152 + sin(s.t * 3) * .6, -.04, .86, .86);
      r.at(17, -160 - hunt * 2 + sin(s.t * 3) * .5 + hunt * 5, sin(s.t * .8) * .12 + hunt * .3, () => {
        r.p('cathead'); const c = r.c, o = hunt ? 1.5 : 1;
        for (const x of [-4.5, 5]) { if (s.blink > .6 && !hunt) { c.strokeStyle = INK; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x - 2.5, -2); c.lineTo(x + 2.5, -2); c.stroke(); } else { c.beginPath(); c.ellipse(x, -2, 2.7 * o, 3 * o, 0, 0, TAU); c.fillStyle = '#d8ef8a'; c.fill(); c.strokeStyle = INK; c.lineWidth = 1; c.stroke(); c.beginPath(); c.ellipse(x + s.gx * .8, -2, hunt ? 2.6 : .9, 2.5 * o, 0, 0, TAU); c.fillStyle = INK; c.fill(); } }
      });
      r.p('arm', 11, -103, -.1 + sin(s.walk || 0) * .45 + (hunt ? -2.4 : max(0, sin(s.t * .7) - .7) * -7.5));
    });
  } },
  // ---------------------------------------------------------------- Kurye
  cino: { h: 132, parts: {
    leg: [-10, -4, 28, 42, k => k.leg(34, 10, C.gece, C.ak).row(-2, 6, -2, 22, 3, 1)],
    body: [-22, -92, 46, 66, k => { k.f('M-9 -86 Q4 -92 15 -84 Q20 -60 15 -34 Q0 -28 -14 -34 Q-17 -62 -9 -86Z', C.hardal); k.f('M-16 -58 Q0 -50 18 -58 L18 -50 Q0 -42 -16 -50Z', C.kizil, 1.8); k.row(-10, -51, 13, -51, 6, 1.2); k.row(4, -80, 4, -62, 3, 1.4); }],
    arm: [-9, -8, 20, 42, k => k.limb(29, 10, '#d98a1c', C.ten2, 4.6).row(0, 6, 0, 20, 3, 1).rivet(0, 0)],
    box: [-46, -54, 54, 56, k => { k.f('M-42 -46 L2 -50 L4 -4 L-40 -2Z', C.mor); k.f('M-42 -46 L2 -50 L2 -40 L-42 -36Z', C.koyumor); k.flower(-19, -21, 8, 8, 1.7); k.flower(-19, -21, 4, 5, 1.2); k.row(-37, -8, -2, -10, 7, 1.2); k.row(-37, -31, -3, -34, 7, 1.2); }],
    head: [-24, -44, 58, 58, k => {
      k.f('M-10 8 Q-16 -10 -8 -22 Q6 -32 16 -22 L17 -14 Q29 -12 28 -5 Q25 0 17 -2 Q17 9 7 11 Q-4 12 -10 8Z', C.ten2);
      k.f('M-16 -10 Q-22 -38 4 -40 Q24 -38 24 -18 L8 -18 Q-2 -18 -5 -6 Q-12 -4 -16 -10Z', C.camgobegi); k.l('M-14 -26 Q4 -34 22 -26', C.hardal, 3.4); k.row(-9, -33, 12, -35, 4, 1.4); k.l('M-6 -8 Q-4 6 4 11', INK, 1.8);
    }],
  }, pose(r, s) {
    const j = s.walk || s.t * (8 + (1 - s.patience) * 9), run = s.walk ? .8 : .28;
    const y = -abs(sin(j)) * (s.walk ? 5 : 2.5);
    r.p('leg', -4, -34 + y * .4, sin(j) * run); r.p('leg', 5, -34 + y * .4, -sin(j) * run);
    r.p('arm', -5, -79 + y, -sin(j) * .7 - .2);
    r.at(0, y, .1, () => {
      r.p('box', -8, -36 + sin(j * 2) * 1, -.03 + sin(j) * .03);
      r.p('body');
      r.at(6, -86, -.08 + sin(j) * .05, () => { r.p('head'); r.eye(9, -11, 4.6, s); r.mouth(11, 4, 8, s); });
      r.p('arm', 7, -78, s.walk ? sin(j) * .9 - .4 : -1.75 + sin(j) * .1); // saatine bakar
    });
    if (!s.walk) { const c = r.c; circle(c, 36, -84 + y, 5); c.fillStyle = C.ak; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.6; c.stroke(); c.beginPath(); c.moveTo(36, -84 + y); c.lineTo(36 + cos(s.t * 6) * 3.4, -84 + y + sin(s.t * 6) * 3.4); c.stroke(); }
  } },
  // ---------------------------------------------------------------- Vampir
  nizam: { h: 172, parts: {
    leg: [-10, -4, 28, 38, k => k.leg(30, 10, INK, C.koyumor)],
    cape: [-46, -134, 92, 118, k => { k.f('M-14 -128 Q-30 -80 -38 -26 Q-30 -33 -24 -20 Q-14 -32 -6 -19 Q4 -32 12 -20 Q22 -32 28 -24 Q24 -80 13 -126Z', C.gece); k.row(-28, -44, 18, -42, 8, 1.3); k.flower(-14, -72, 6, 8, 1.5); k.flower(6, -92, 4, 6, 1.2); k.flower(8, -60, 4, 6, 1.2); }],
    body: [-20, -132, 42, 106, k => { k.f('M-9 -126 Q4 -132 13 -124 Q17 -80 14 -30 L-10 -30 Q-13 -84 -9 -126Z', C.koyumor); k.f('M3 -128 L13 -124 L13 -88 L6 -80Z', C.ak); k.f('M5 -124 L13 -120 L6 -112 L13 -106 L5 -108Z', C.kizil, 1.6); k.row(8, -74, 8, -40, 5, 1.3); }],
    wing: [-10, -10, 60, 104, k => { k.f('M-4 -4 Q18 -8 30 6 Q46 44 44 84 Q36 72 30 82 Q22 68 14 80 Q8 66 0 72 Q-8 30 -4 -4Z', C.gece); k.f('M2 4 Q18 2 26 12 Q38 44 36 68 Q28 62 24 70 Q12 50 2 4Z', C.kizil, 1.8); k.row(8, 12, 28, 58, 6, 1.4); k.rivet(2, 0); }],
    head: [-28, -58, 70, 74, k => {
      k.f('M-22 14 Q-26 -14 -12 -22 L-4 10 L10 14 L14 -2 Q26 2 22 16 Q0 22 -22 14Z', C.gece);
      k.f('M-9 10 Q-15 -10 -10 -30 Q0 -46 14 -38 L16 -22 Q34 -18 38 -4 Q30 -4 17 -8 Q20 6 12 13 Q0 15 -9 10Z', C.solgun);
      k.f('M-14 -10 Q-20 -40 -2 -48 Q14 -52 17 -38 L8 -30 L6 -38 Q-4 -32 -6 -14 Q-10 -6 -14 -10Z', INK, 1); k.row(-10, -34, -2, -44, 3, 1.1);
      k.f('M-8 -8 L-16 -18 L-4 -14Z', C.solgun, 1.8);
    }],
  }, pose(r, s) {
    const y = s.walk ? 0 : sin(s.t * 1.2) * 1.2, hide = s.fear;
    legs(r, s, 0, -30, 9, .3);
    r.at(0, y, s.walk ? .06 : 0, () => {
      r.p('cape', 0, 0, sin(s.t * 1.3) * .025 - (s.walk ? .08 : 0), 1 + (s.walk ? .08 : sin(s.t * 1.3) * .02), 1);
      r.p('body');
      r.at(3, -128, sin(s.t * .9) * .04 - hide * .2, () => {
        r.p('head'); r.eye(8, -19, 5, s, { iris: '#a3172e', white: '#fff2c4' }); r.mouth(14, 3, 10, s);
        const c = r.c; c.beginPath(); c.moveTo(15, 3); c.lineTo(17, 9); c.lineTo(19.5, 2.5); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = INK; c.lineWidth = 1; c.stroke();
      });
      const up = hide * 2.2 + max(0, sin(s.t * .5 - 1) - .86) * 9; // ara sira pelerinini savurur
      r.p('wing', 4, -118, .25 - up * .62 + (s.walk ? sin(s.walk) * .08 : 0), .82, .9);
    });
  } },
  // ---------------------------------------------------------------- Piyano ve Fahrunnisa
  piyano: { h: 176, wide: 300, parts: {
    piano: [-78, -118, 236, 122, k => {
      k.f('M118 -8 L128 -8 L126 4 L120 4Z M-46 -8 L-36 -8 L-38 4 L-44 4Z', C.koyumor);
      k.f('M-62 -62 L-62 -40 L-34 -36 L-34 -6 L148 -6 L150 -112 L-22 -112 L-24 -66Z', C.koyucam);
      k.f('M-22 -112 L150 -112 L154 -117 L-26 -117Z', C.camgobegi);
      k.f('M-10 -102 L138 -102 L137 -68 L-10 -68Z', C.camgobegi); k.f('M-22 -32 L138 -32 L137 -14 L-22 -14Z', C.camgobegi);
      for (const x of [22, 64, 106]) { k.flower(x, -85, 11, 10, 2); k.flower(x, -85, 6, 6, 1.6); }
      k.row(-4, -97, 132, -97, 17, 1.4); k.row(-4, -73, 132, -73, 17, 1.4); k.row(-14, -23, 130, -23, 15, 1.7);
      k.f('M-72 -66 L-20 -66 L-20 -56 L-72 -56Z', C.ak); k.l('M-65 -66 L-65 -57 M-58 -66 L-58 -57 M-51 -66 L-51 -57 M-44 -66 L-44 -57 M-37 -66 L-37 -57 M-30 -66 L-30 -57', INK, 1.4);
      k.l('M-61 -66 L-61 -62 M-54 -66 L-54 -62 M-40 -66 L-40 -62 M-33 -66 L-33 -62', INK, 3.2);
    }],
    stool: [-24, -34, 48, 38, k => k.f('M-20 -30 L20 -30 L18 -22 L-18 -22Z', C.kizil).f('M-14 -22 L-8 -22 L-12 2 L-17 2Z M8 -22 L14 -22 L17 2 L12 2Z', C.koyumor).row(-14, -26, 14, -26, 6, 1.1)],
    body: [-40, -76, 78, 104, k => { k.f('M-12 -70 Q2 -78 12 -68 Q18 -44 12 -22 Q32 -18 34 -4 L32 24 L22 24 L20 6 Q0 10 -16 6 Q-38 22 -36 -4 Q-26 -26 -14 -34 Q-18 -56 -12 -70Z', C.pembe); k.flower(-18, -8, 5, 7, 1.4); k.flower(8, -8, 5, 7, 1.4); k.row(-6, -60, 8, -30, 5, 1.4); }],
    arm: [-9, -8, 20, 44, k => k.limb(32, 9, C.ten3, C.ten3, 4.4).f('M-6 14 L6 14 L4 31 L-4 31Z', C.ak, 1.8).rivet(0, 0)],
    head: [-34, -76, 72, 90, k => {
      k.f('M-9 9 Q-15 -8 -9 -24 Q2 -34 14 -27 L15 -18 Q28 -18 27 -12 Q24 -7 16 -8 Q17 6 9 10 Q-2 13 -9 9Z', C.ten3);
      k.f('M-12 8 Q-28 6 -24 -12 Q-22 -34 0 -36 Q16 -36 17 -26 Q4 -28 -2 -18 Q-4 -2 -12 8Z', C.kizil2); k.row(-18, -8, -10, -26, 4, 1.3);
      k.f('M-24 -26 Q0 -40 28 -28 Q20 -36 14 -36 Q12 -50 -2 -48 Q-16 -46 -14 -34 Q-22 -32 -24 -26Z', C.mor); k.f('M-10 -42 Q-32 -56 -20 -72 Q-6 -66 -4 -46Z', C.hardal); k.row(-19, -64, -9, -48, 4, 1.2); k.o(8, 2, 2.6, '#e8705f', 0);
    }],
  }, pose(r, s) {
    const play = s.play || 0, t = s.t, roll = s.walk ? sin(s.walk * 2) * .008 : 0;
    r.at(0, 0, roll, () => {
      r.p('piano', -6, 0, play ? sin(t * 8) * .004 : 0);
      r.p('stool', -106, 0);
      r.at(-108, -30 - play * abs(sin(t * 4)) * 2, play * sin(t * 2) * .05, () => {
        r.p('arm', 4, -58, -1.15 + sin(t * 9) * .18 * play);
        r.p('body');
        r.at(1, -72, sin(t * 1.4) * .05 + play * sin(t * 4) * .09, () => { r.p('head'); r.eye(7, -15, 4.6, s, { closed: play && sin(t * .8) > 0 }); r.mouth(10, 3, 8, s); });
        r.p('arm', 6, -56, -1.0 - sin(t * 9) * .22 * play);
      });
    });
  } },
  // ---------------------------------------------------------------- Dede
  rifat: { h: 124, parts: {
    leg: [-10, -4, 26, 32, k => k.leg(24, 11, '#5c5148', C.koyukahve)],
    body: [-36, -92, 66, 76, k => { k.f('M-6 -20 Q-26 -18 -28 -44 Q-28 -78 0 -86 Q16 -88 20 -76 Q14 -58 18 -24 Q6 -16 -6 -20Z', C.kahve); k.f('M8 -84 Q20 -86 20 -76 Q14 -58 18 -24 L6 -22 Q2 -56 8 -84Z', C.kum); k.row(12, -66, 12, -32, 4, 1.4); k.flower(-12, -48, 6, 8, 1.4); k.row(-22, -30, 0, -26, 5, 1.2); }],
    arm: [-9, -8, 20, 42, k => k.limb(29, 11, C.kahve, C.ten, 5).row(0, 7, 0, 20, 3, 1).rivet(0, 0)],
    point: [-9, -8, 20, 54, k => { k.f('M-2 28 L2 28 L1.6 43 L-1.6 43Z', C.ten); k.limb(29, 11, C.kahve, C.ten, 5).rivet(0, 0); }],
    cane: [-10, -8, 22, 74, k => k.f('M-2 2 L2 2 L2 62 L-2 62Z', C.koyukahve, 1.8).f('M-7 -3 Q2 -8 6 2 L2 4 Q0 0 -6 2Z', C.koyukahve, 1.8)],
    head: [-24, -40, 66, 74, k => {
      k.f('M-8 8 Q-16 -8 -8 -22 Q4 -30 14 -20 L15 -14 Q38 -14 36 -4 Q31 3 16 -2 L12 10Z', C.ten);
      k.f('M-10 2 Q-6 -4 0 0 Q8 8 18 3 Q26 8 22 18 Q14 32 4 30 Q-10 22 -10 2Z', C.ak); k.row(0, 10, 12, 22, 4, 1.2);
      k.f('M-16 -14 Q-18 -34 4 -35 Q20 -34 26 -20 L30 -17 Q14 -20 -16 -14Z', '#6b6a4a'); k.row(-8, -23, 14, -26, 5, 1.2); k.o(-5, -4, 4, C.ten2, 1.8);
    }],
  }, pose(r, s) {
    const press = s.press || 0, sh = sin(s.t * 11) * .6, y = bob(s) * .5;
    legs(r, s, -2, -24, 10, .35);
    r.at(0, y, .02 + sin(s.t * 1.4) * .015, () => {
      r.p('body');
      r.at(13, -78, .06 + sin(s.t * .8) * .07 + s.gy * .1, () => { r.p('head'); r.eye(8, -10, 4.4, s, { browC: '#efe6d0', browW: 5 }); });
      if (press > 0) r.p('point', 8, -72, -1.75 + sin(s.t * 20) * .14 * press);
      else { const a = -.75 + (s.walk ? sin(s.walk) * .2 : 0); r.at(8, -70, a, () => { r.p('arm'); r.p('cane', 0, 29, -a + (s.walk ? sin(s.walk) * .25 : 0), 1, .82); }); }
    });
    void sh;
  } },
  // ---------------------------------------------------------------- Orgucu nine
  saziment: { h: 116, parts: {
    leg: [-10, -4, 24, 22, k => k.leg(14, 10, C.ak, C.mor)],
    body: [-38, -82, 78, 74, k => { k.f('M-10 -74 Q4 -82 16 -72 Q32 -50 33 -16 Q0 -4 -33 -16 Q-32 -52 -10 -74Z', C.mor); k.f('M-14 -70 Q4 -62 20 -68 Q30 -54 31 -40 Q16 -46 10 -34 Q0 -44 -10 -34 Q-18 -44 -30 -36 Q-26 -58 -14 -70Z', C.pembe); k.row(-24, -44, 26, -46, 9, 1.4); k.row(-16, -54, 20, -56, 7, 1.4); k.row(-8, -63, 14, -63, 5, 1.2); k.flower(0, -22, 5, 7, 1.4); k.flower(-19, -22, 4, 6, 1.2); k.flower(19, -22, 4, 6, 1.2); }],
    arm: [-9, -8, 20, 32, k => k.limb(20, 10, C.koyumor, C.ten3, 4.8).rivet(0, 0)],
    needle: [-5, -36, 12, 42, k => k.f('M-1.2 2 L1.2 2 L1.2 -30 L-1.2 -30Z', C.ak, 1.3).o(0, -31, 2.8, C.kizil, 1.3)],
    scarf: [-12, -3, 24, 60, k => { const cs = [C.kizil, C.hardal, C.camgobegi]; for (let i = 0; i < 7; i++) k.f(`M-8 ${i * 7} L8 ${i * 7} L8 ${i * 7 + 7} L-8 ${i * 7 + 7}Z`, cs[i % 3], 1.5).row(-4, i * 7 + 3.5, 4, i * 7 + 3.5, 3, .9); k.l('M-6 49 L-6 54 M-2 49 L-2 55 M2 49 L2 54 M6 49 L6 55', INK, 1.6); }],
    head: [-28, -46, 60, 60, k => {
      k.o(-10, -32, 9, '#cfc6cf').row(-14, -32, -6, -32, 3, 1);
      k.f('M-10 8 Q-17 -8 -10 -20 Q2 -30 14 -22 L16 -13 Q30 -11 28 -4 Q24 1 17 -2 Q18 8 9 11 Q-2 13 -10 8Z', C.ten3);
      k.f('M-13 4 Q-24 -12 -12 -26 Q2 -36 16 -24 Q4 -24 -3 -14 Q-5 -4 -13 4Z', '#e4dce0'); k.row(-14, -10, -5, -23, 4, 1.1); k.o(10, 3, 3, '#e8705f', 0);
    }],
  }, pose(r, s) {
    const k = sin(s.t * 9), y = bob(s);
    legs(r, s, 0, -14, 14, .5);
    r.at(0, y, 0, () => {
      r.p('body', 0, 0, 0, 1 + sin(s.t * 1.8) * .015, 1);
      r.at(5, -74, .05 + sin(s.t * 1.8) * .03, () => { r.p('head'); r.eye(8, -11, 4, s, { browC: '#b9aeb8' }); r.mouth(12, 5, 8, s);
        const c = r.c; c.strokeStyle = C.hardal; c.lineWidth = 1.8; circle(c, 9, -10, 7.5); c.stroke(); c.beginPath(); c.moveTo(1, -11); c.lineTo(-8, -13); c.stroke(); });
      r.p('scarf', 22, -46, -.08 + (s.sway || 0) * .6 + sin(s.t * 1.5) * .05, .8, .8 + (s.story || 0) * .05);
      r.p('needle', 20, -44, .75 + k * .16, .8, .8); r.p('needle', 24, -44, -.6 - k * .16, .8, .8);
      r.p('arm', 6, -60, -.72 + k * .07); r.p('arm', 13, -58, -.5 - k * .07);
    });
  } },
  // ---------------------------------------------------------------- Tubaci
  hilmi: { h: 172, wide: 150, parts: {
    leg: [-14, -4, 38, 32, k => k.leg(24, 16, C.ak, INK)],
    body: [-54, -110, 104, 96, k => { k.f('M-18 -102 Q4 -112 22 -100 Q46 -76 44 -48 Q40 -18 0 -17 Q-44 -18 -46 -50 Q-44 -84 -18 -102Z', C.yesil); k.f('M4 -106 Q26 -84 26 -50 Q24 -26 12 -17 L0 -17 Q14 -40 4 -106Z', '#66ab5c', 1.8); k.f('M-46 -44 Q0 -28 44 -44 L43 -34 Q0 -20 -45 -34Z', C.kizil, 2); for (const y of [-86, -70, -54]) k.o(15, y, 3.6, C.hardal, 1.6).o(28, y + 3, 3.6, C.hardal, 1.6); k.flower(-22, -66, 8, 9, 1.6); k.row(-38, -36, 36, -36, 11, 1.2); }],
    arm: [-11, -10, 24, 50, k => k.limb(34, 15, '#2f6d3c', C.ten, 6.5).f('M-7 24 L7 24 L6 31 L-6 31Z', C.hardal, 1.8).rivet(0, 0)],
    tuba: [-46, -88, 96, 112, k => {
      k.l('M-22 -46 Q-34 10 0 14 Q34 10 26 -24 Q14 -40 4 -22', INK, 19); k.l('M-22 -46 Q-34 10 0 14 Q34 10 26 -24 Q14 -40 4 -22', C.hardal, 14);
      k.f('M-42 -82 Q-18 -74 8 -82 Q-10 -66 -13 -42 L-31 -42 Q-30 -68 -42 -82Z', C.hardal); k.e(-17, -81, 25, 5, '#a8641a');
      k.l('M4 -22 L-6 -30', INK, 6); k.row(-26, -30, -24, -4, 4, 1.6); k.row(-6, 13, 12, 12, 3, 1.6); k.row(-24, -64, -10, -64, 3, 1.6); k.o(8, -2, 4, C.ak, 1.6).o(17, -2, 4, C.ak, 1.6);
    }],
    head: [-24, -52, 60, 66, k => { k.f('M-12 9 Q-19 -8 -12 -22 Q2 -32 16 -23 L17 -15 Q32 -13 30 -4 Q26 2 18 -1 Q20 9 10 12 Q-4 14 -12 9Z', C.ten); k.f('M-16 -20 Q-14 -38 2 -40 Q18 -40 20 -24 L26 -20 Q8 -24 -16 -16Z', C.yesil); k.f('M-15 -24 Q4 -32 20 -28 L20 -23 Q4 -26 -15 -18Z', C.kizil, 1.6); k.f('M-2 -40 L2 -50 L8 -40Z', C.hardal, 1.6); k.f('M9 1 Q20 -5 29 4 Q20 6 9 7Z', C.koyukahve, 1); }],
  }, pose(r, s) {
    const play = s.play ?? .4, puff = max(0, sin(s.t * 5.2)) * play, y = bob(s);
    legs(r, s, -4, -24, 26, .4);
    r.at(-4, y, sin(s.t * 2.6) * .025, () => {
      r.p('arm', -22, -86, .2);
      r.p('body', 0, 0, 0, 1 + puff * .03, 1 + puff * .02);
      r.at(-3, -103, -.05 + puff * .06, () => { r.p('head'); r.eye(9, -12, 4.8, s); const c = r.c; if (puff > .1) { circle(c, 9, 2, 5 + puff * 4); c.fillStyle = '#f0a07a'; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.8; c.stroke(); } });
      r.p('tuba', 41, -70, .02 + puff * .05, 1 + puff * .06, 1 + puff * .04);
      r.p('arm', 12, -84, -.95 - puff * .1);
    });
  } },
  // ---------------------------------------------------------------- Uyurgezer
  pakize: { h: 156, parts: {
    leg: [-9, -3, 24, 20, k => k.leg(13, 8, C.ten3, C.pembe)],
    body: [-30, -112, 60, 102, k => { k.f('M-9 -106 Q3 -112 12 -104 Q20 -60 26 -18 Q18 -10 10 -17 Q2 -9 -6 -17 Q-14 -9 -25 -18 Q-18 -66 -9 -106Z', C.gok); for (const [x, y] of [[-6, -84], [8, -72], [-10, -58], [6, -48], [-13, -34], [15, -32], [1, -28]]) k.flower(x, y, 3, 5, 1.1); k.l('M-10 -98 Q4 -92 14 -98', C.ak, 3); }],
    arm: [-8, -8, 18, 48, k => k.limb(35, 10, '#8ccfd9', C.ten3, 4.6).row(0, 7, 0, 25, 4, 1.1).rivet(0, 0)],
    cap: [-36, -14, 44, 50, k => { k.f('M6 -8 Q-24 -12 -28 26 Q-22 30 -20 24 Q-14 6 6 6Z', C.mor); k.o(-24, 30, 5.5, C.ak); k.row(-21, 14, -2, -2, 5, 1.2); }],
    head: [-24, -44, 56, 58, k => { k.f('M-13 10 Q-22 0 -14 -20 L-6 -8Z', C.kizil2); k.f('M-9 9 Q-16 -8 -9 -22 Q2 -32 13 -24 L15 -14 Q28 -12 26 -5 Q22 0 16 -2 Q17 8 8 11 Q-2 13 -9 9Z', C.ten3); k.f('M-15 -10 Q-17 -36 4 -37 Q18 -35 18 -22 Q0 -26 -15 -10Z', C.mor); k.l('M-14 -12 Q0 -28 18 -22', C.ak, 4.4); k.o(9, 2, 3, '#ee8a72', 0); }],
  }, pose(r, s) {
    const wake = s.awake || 0, y = sin(s.t * 1.5) * 2 - 2, lean = sin(s.t * .75) * .05;
    r.p('leg', -5, -15, s.walk ? sin(s.walk) * .5 : .05); r.p('leg', 6, -15, s.walk ? -sin(s.walk) * .5 : -.05);
    r.at(0, y, lean, () => {
      r.p('arm', 4, -96, -1.45 + sin(s.t * 1.5) * .07 - wake);
      r.p('body', 0, 0, 0, 1 + sin(s.t * 1.5) * .02, 1);
      r.at(2, -107, .12 + sin(s.t * 1.5) * .06 - wake * .2, () => { r.p('head'); r.eye(8, -12, 4.8, s, { closed: !wake }); r.mouth(11, 4, 6, { ...s, talk: wake ? 1 : max(0, sin(s.t * 1.5)) * .55 }); r.p('cap', -8, -26, -.1 + sin(s.t * 1.5 - .7) * .14); });
      r.p('arm', 8, -94, -1.3 - sin(s.t * 1.5) * .07 - wake);
    });
    if (!wake) { const c = r.c; for (let i = 0; i < 3; i++) { const q = (s.t * .35 + i / 3) % 1; c.globalAlpha = (1 - q) * .95; c.save(); c.translate(22 + q * 16 + sin(q * 7 + i) * 4, -132 - q * 34); const z = 3 + q * 4; c.beginPath(); c.moveTo(-z, -z); c.lineTo(z, -z); c.lineTo(-z, z); c.lineTo(z, z); c.lineJoin = 'round'; c.strokeStyle = C.ak; c.lineWidth = 5; c.stroke(); c.strokeStyle = C.mor; c.lineWidth = 2.4; c.stroke(); c.restore(); } c.globalAlpha = 1; }
  } },
  // ---------------------------------------------------------------- Halterci
  bahtiyar: { h: 152, parts: {
    leg: [-13, -4, 32, 42, k => k.leg(34, 14, C.ten2, C.kizil2)],
    body: [-42, -122, 84, 92, k => { k.f('M-34 -106 Q-20 -120 0 -116 Q20 -120 35 -106 Q36 -82 20 -62 L18 -36 Q0 -30 -17 -36 L-19 -62 Q-36 -82 -34 -106Z', C.ten2); k.f('M-17 -116 L-9 -117 Q-6 -92 2 -90 Q10 -92 12 -117 L19 -116 Q24 -86 18 -62 L18 -36 Q0 -30 -17 -36 L-19 -62 Q-24 -88 -17 -116Z', C.kizil); k.f('M-20 -68 Q0 -58 20 -68 L18 -56 Q0 -48 -18 -56Z', C.ak, 1.8); k.f('M-18 -48 Q0 -40 18 -48 L18 -36 Q0 -30 -17 -36Z', C.ak, 1.8); k.flower(1, -76, 6, 8, 1.5); k.row(-12, -52, 12, -52, 6, 1.2); }],
    upper: [-13, -11, 26, 42, k => { k.f('M-9 -4 Q0 -10 9 -4 Q14 10 7 26 Q0 30 -7 26 Q-13 10 -9 -4Z', C.ten2); k.rivet(0, 0); }],
    fore: [-11, -9, 24, 40, k => { k.o(0, 26, 7, C.ten2); k.f('M-6 -3 Q0 -7 6 -3 Q9 10 6 21 L-6 21 Q-9 10 -6 -3Z', C.ten2); k.f('M-7 15 L7 15 L7 21 L-7 21Z', C.hardal, 1.6); k.rivet(0, 0); }],
    bell: [-24, -16, 48, 32, k => { k.f('M-12 -3 L12 -3 L12 3 L-12 3Z', C.koyumor); k.f('M-20 -12 L-10 -12 L-10 12 L-20 12Z M10 -12 L20 -12 L20 12 L10 12Z', C.gece); k.row(-15, -7, -15, 7, 3, 1.4); k.row(15, -7, 15, 7, 3, 1.4); }],
    head: [-18, -36, 44, 46, k => { k.f('M-9 7 Q-14 -6 -8 -18 Q2 -26 12 -19 L13 -11 Q23 -9 21 -3 Q18 1 13 0 Q14 7 6 9 Q-2 11 -9 7Z', C.ten2); k.f('M-11 -8 Q-14 -26 2 -28 Q12 -28 13 -19 Q0 -22 -4 -10Z', INK, 1); k.f('M5 2 Q12 -3 18 1 Q24 2 24 -4 Q28 4 20 6 Q12 7 5 6Z', INK, .6); }],
  }, pose(r, s) {
    const lift = (sin(s.t * 2.1) + 1) / 2, y = bob(s) * .7, st = s.mood < 0 ? sin(s.t * 22) * .03 : 0;
    legs(r, s, 0, -34, 22, .4);
    const arm = (x, q, m) => r.at(x, -102, m * (-.35 - q * .5) + st, () => { r.p('upper'); r.at(0, 24, m * (-1.9 + (1 - q) * 1.3), () => { r.p('fore'); r.p('bell', 0, 28, PI / 2 * 0 + st, .8, .8); }); });
    r.at(0, y, 0, () => {
      arm(-29, 1 - lift, -1);
      r.p('body', 0, 0, 0, 1 + lift * .025, 1 + lift * .012);
      r.at(3, -114, sin(s.t * 2.1) * .05, () => { r.p('head'); r.eye(6, -9, 3.6, s); });
      arm(29, lift, 1);
    });
  } },
  // ---------------------------------------------------------------- Hayalet Nermin
  nermin: { h: 162, ghost: true, parts: {
    body: [-34, -120, 68, 112, k => { k.f('M-9 -112 Q4 -119 14 -110 Q24 -76 22 -46 Q30 -26 20 -14 Q14 -24 8 -10 Q0 -24 -8 -12 Q-16 -24 -26 -12 Q-22 -34 -20 -48 Q-20 -84 -9 -112Z', C.hayalet); k.row(-14, -44, 16, -44, 7, 1.5); k.row(-16, -34, 18, -34, 8, 1.2); k.flower(2, -84, 6, 8, 1.6); k.flower(-4, -60, 4, 6, 1.2); k.flower(11, -62, 4, 6, 1.2); }],
    arm: [-8, -8, 18, 44, k => k.f('M-5 -3 Q0 -7 5 -3 L10 24 L-6 30 Z', '#e6f7ea').f('M-3 24 Q2 40 4 25Z', C.hayalet).rivet(0, 0)],
    head: [-26, -46, 60, 62, k => { k.f('M-12 14 Q-22 -4 -12 -26 L0 -12Z', '#5f8f94'); k.f('M-9 9 Q-15 -8 -9 -23 Q2 -33 13 -25 L14 -15 Q25 -14 24 -8 Q21 -3 15 -4 Q16 8 7 11 Q-2 12 -9 9Z', '#e6f7ea'); k.f('M-13 -4 Q-17 -32 2 -35 Q16 -34 16 -22 Q2 -26 -4 -8Z', '#5f8f94'); k.f('M-14 -24 Q0 -42 18 -28 L15 -23 Q0 -33 -11 -19Z', C.ak, 1.8); k.row(-6, -29, 11, -29, 4, 1.2); }],
    veil: [-50, -8, 60, 118, k => { k.f('M4 -3 Q-20 -4 -26 30 Q-34 70 -46 94 Q-32 88 -28 102 Q-20 88 -10 96 Q-10 40 4 10Z', 'rgba(235,252,240,.66)'); for (let i = 0; i < 6; i++) k.flower(-14 - i * 3.5, 14 + i * 14, 3.4, 6, 1.2); }],
  }, pose(r, s) {
    const y = -8 + sin(s.t * 1.6) * 5, w = sin(s.t * 1.6 - 1) * .06 + (s.walk ? .15 : 0), c = r.c, a = c.globalAlpha;
    c.globalAlpha = a * (.8 + sin(s.t * 2.3) * .08);
    r.at(0, y, w * .5, () => {
      r.p('veil', -4, -134, w * 1.6 + sin(s.t * 1.1) * .04, 1 + sin(s.t * 1.6) * .05, 1);
      r.p('arm', -8, -100, .5 + sin(s.t * 1.3) * .2);
      r.p('body', 0, 0, w, 1, 1 + sin(s.t * 1.6) * .03);
      r.at(3, -112, .05 + sin(s.t * 1.6) * .05, () => { r.p('head'); r.eye(7, -13, 5, s, { iris: '#2b6a73' }); r.mouth(10, 3, 7, s); });
      r.p('arm', 9, -98, -.7 + sin(s.t * 1.3 + 1) * .25 - (s.boo || 0) * 1.6);
    });
    c.globalAlpha = a;
  } },
  // ---------------------------------------------------------------- Bassiz Burhan
  burhan: { h: 142, ghost: true, parts: {
    body: [-30, -124, 62, 112, k => { k.f('M-14 -106 Q2 -114 18 -106 Q24 -70 18 -44 Q28 -28 18 -16 Q12 -26 6 -14 Q0 -26 -8 -14 Q-14 -26 -24 -16 Q-22 -34 -18 -46 Q-22 -80 -14 -106Z', C.hayalet2); k.f('M-2 -108 L10 -108 L12 -52 L-1 -52Z', '#7ba7c7', 1.8); k.row(5, -98, 5, -60, 5, 1.6); k.f('M-18 -104 Q-10 -116 -4 -108 Q2 -118 8 -108 Q16 -116 22 -104 Q12 -94 2 -98 Q-8 -94 -18 -104Z', C.ak); k.row(-11, -104, 15, -104, 6, 1.3); k.flower(-12, -34, 4, 6, 1.2); k.flower(10, -34, 4, 6, 1.2); }],
    arm: [-8, -8, 18, 44, k => k.limb(29, 11, C.hayalet2, '#dff1f7', 4.8).f('M-6 20 L6 20 L5 27 L-5 27Z', C.ak, 1.6).rivet(0, 0)],
  }, pose(r, s) {
    const y = -7 + sin(s.t * 1.9) * 4, c = r.c, a = c.globalAlpha; c.globalAlpha = a * .86;
    r.at(0, y, sin(s.t * 1.2) * .03 + (s.walk ? .1 : 0), () => {
      r.p('arm', -11, -96, .3 + sin(s.t * 1.7) * .2);
      r.p('body', 0, 0, 0, 1, 1 + sin(s.t * 1.9) * .02);
      if (!s.lost) { r.use(c, 'kelle'); r.at(20, -62, sin(s.t * 1.9) * .12, () => kelle(r, s), .92, .92); r.use(c, 'burhan'); r.p('arm', 10, -95, -.42 + sin(s.t * 1.9) * .04); }
      else r.p('arm', 10, -95, -2.6 + sin(s.t * 9) * .3); // kafasini arar
    });
    c.globalAlpha = a;
  } },
  kelle: { h: 46, ghost: true, parts: {
    head: [-24, -48, 62, 60, k => { k.f('M-10 8 Q-18 -8 -11 -24 Q2 -34 15 -26 L17 -16 Q34 -14 32 -5 Q28 2 18 -2 Q19 6 10 10 Q-2 12 -10 8Z', '#dff1f7'); k.f('M-14 -14 L-12 -44 L12 -45 L14 -26 L24 -22 Q6 -26 -18 -14Z', '#4b6f95'); k.f('M-13 -28 L14 -32 L14 -26 Q2 -28 -14 -20Z', C.kizil, 1.6); k.row(-6, -38, 8, -39, 4, 1.3); k.f('M9 2 Q16 -4 24 2 Q28 3 28 -1 Q31 6 24 7 Q16 5 8 7Z', '#33506e', 1); }],
  }, pose(r, s) {
    const c = r.c, a = c.globalAlpha; c.globalAlpha = a * .92; const h = abs(sin(s.t * 4.2)), q = 1 + (h < .15 ? .1 : 0);
    r.at(0, -12 - h * 14, sin(s.t * 2.1) * .2, () => kelle(r, s), q, 2 - q); c.globalAlpha = a;
  } },
  // ---------------------------------------------------------------- Balonlu cocuk
  ozan: { h: 172, parts: {
    leg: [-9, -4, 24, 26, k => k.leg(18, 9, C.ten3, C.kizil)],
    body: [-20, -62, 42, 50, k => { k.f('M-9 -56 Q3 -62 12 -54 Q18 -36 15 -16 Q0 -11 -14 -16 Q-16 -40 -9 -56Z', C.gok); k.f('M-15 -30 Q0 -25 16 -30 L15 -16 Q0 -11 -14 -16Z', C.gece, 2); k.flower(1, -42, 4.5, 5, 1.5); k.row(-9, -21, 10, -21, 5, 1.1); }],
    arm: [-7, -7, 16, 32, k => k.limb(21, 8, C.gok, C.ten3, 4.2).rivet(0, 0)],
    head: [-26, -44, 56, 58, k => { k.f('M-12 8 Q-19 -8 -12 -22 Q2 -34 16 -24 L18 -12 Q27 -10 25 -4 Q22 0 18 -2 Q18 9 8 11 Q-4 13 -12 8Z', C.ten3); k.f('M-16 -6 Q-22 -34 0 -38 Q4 -42 8 -37 Q20 -34 19 -22 Q10 -28 4 -22 Q-2 -28 -8 -14 Q-10 -4 -16 -6Z', C.kahve); k.o(9, 3, 3.6, '#ef8a72', 0); k.h(2, 5, .8, 5, 7, .8); }],
    b1: [-22, -52, 44, 58, k => k.f('M0 0 Q-18 -14 -18 -30 Q-17 -48 0 -48 Q17 -48 18 -30 Q18 -14 0 0Z M-3 3 L3 3 L0 -1Z', C.kizil).row(-10, -36, -6, -42, 3, 1.6)],
    b2: [-22, -52, 44, 58, k => k.f('M0 0 Q-18 -14 -18 -30 Q-17 -48 0 -48 Q17 -48 18 -30 Q18 -14 0 0Z M-3 3 L3 3 L0 -1Z', C.hardal).flower(0, -28, 7, 7, 1.6)],
    b3: [-22, -52, 44, 58, k => k.f('M0 0 Q-18 -14 -18 -30 Q-17 -48 0 -48 Q17 -48 18 -30 Q18 -14 0 0Z M-3 3 L3 3 L0 -1Z', C.mor).row(-12, -28, 12, -28, 5, 1.7)],
  }, pose(r, s) {
    const up = max(0, sin(s.t * 2.2)) * 7, y = -up, c = r.c, sw = (s.sway || 0) + sin(s.t * 1.4) * .07;
    if (!s.popped) for (const [n, x, by, ph] of [['b2', -14, -124, 1], ['b3', 14, -128, 2], ['b1', 1, -112, 0]]) {
      const bx = x + sin(s.t * 1.3 + ph) * 3 + sw * 60; c.strokeStyle = INK; c.lineWidth = 1.2; c.beginPath(); c.moveTo(20, -70 + y); c.quadraticCurveTo(16, -92 + y, bx, by + y * .5); c.stroke();
      r.p(n, bx, by + y * .5, sw + sin(s.t * 1.3 + ph) * .08, .95, .95);
    }
    const k = s.walk || s.t * 5;
    r.p('leg', -4, -18 + y, sin(k) * (up ? .5 : .1)); r.p('leg', 5, -18 + y, -sin(k) * (up ? .5 : .1));
    r.at(0, y, 0, () => { r.p('arm', 11, -50, -2.75 + sw); r.p('arm', -6, -49, .7 + sin(s.t * 2.2) * .4); r.p('body');
      r.at(2, -57, -.12 + sin(s.t * 1.8) * .06, () => { r.p('head'); r.eye(8, -9, 5, s); r.mouth(10, 5, 8, s); }); });
  } },
  // ---------------------------------------------------------------- Kaktuslu Defne
  defne: { h: 150, parts: {
    leg: [-10, -4, 28, 42, k => k.leg(34, 11, C.koyucam, C.hardal)],
    body: [-22, -98, 44, 72, k => { k.f('M-10 -92 Q3 -98 13 -90 Q18 -62 16 -34 Q0 -28 -15 -34 Q-17 -66 -10 -92Z', C.ak); k.f('M-8 -78 L12 -78 L16 -34 Q0 -28 -15 -34 L-14 -60Z', C.koyucam); k.l('M-7 -78 L-8 -92 M11 -78 L10 -91', C.koyucam, 4); k.f('M-4 -68 L9 -68 L8 -56 L-3 -56Z', C.camgobegi, 1.8); k.row(-1, -62, 6, -62, 3, 1.2); k.row(-11, -40, 12, -40, 5, 1.2); }],
    arm: [-8, -8, 18, 42, k => k.limb(27, 10, C.ak, C.ten2, 4.8).row(0, 6, 0, 18, 3, 1.1).rivet(0, 0)],
    head: [-34, -52, 66, 70, k => { for (const [x, y, q] of [[-20, 2, 10], [-24, -14, 11], [-16, -30, 12], [0, -38, 11], [13, -34, 8]]) k.o(x, y, q, C.koyukahve).h(x - 3, y - 2, 1.1, x + 2, y + 2, 1.1); k.f('M-10 9 Q-16 -8 -9 -22 Q2 -32 14 -24 L15 -14 Q28 -12 26 -5 Q22 0 16 -2 Q17 8 8 11 Q-2 13 -10 9Z', C.ten2); k.f('M-13 4 Q-22 -14 -10 -28 Q4 -38 17 -26 Q4 -28 -4 -16 Q-6 -4 -13 4Z', C.koyukahve, 1.2); k.f('M-14 -20 Q0 -38 18 -28 L17 -23 Q2 -31 -10 -15Z', C.kizil, 1.6); }],
    cactus: [-30, -74, 60, 82, k => { const g = '#5da24c'; k.l('M-10 -30 Q-22 -30 -21 -46 M10 -24 Q22 -24 21 -42', INK, 14.6); k.l('M-10 -30 Q-22 -30 -21 -46 M10 -24 Q22 -24 21 -42', g, 10); k.f('M-11 -8 L-12 -54 Q-10 -68 0 -68 Q10 -68 12 -54 L11 -8Z', g); k.row(-5, -58, -5, -14, 7, 1); k.row(5, -56, 5, -14, 7, 1); k.l('M-14 -50 L-18 -52 M-13 -40 L-17 -42 M13 -50 L17 -52 M13 -36 L17 -38 M0 -68 L0 -72 M-21 -52 L-21 -56 M21 -48 L21 -52', INK, 1.5); k.o(6, -66, 4.4, C.pembe, 1.6); k.f('M-15 -12 L15 -12 L11 5 L-11 5Z', C.kizil); k.row(-9, -5, 9, -5, 5, 1.4); }],
  }, pose(r, s) {
    const y = bob(s), hug = sin(s.t * 2) * .03;
    legs(r, s, -3, -34, 11, .5);
    r.at(-3, y, hug * .5, () => { r.p('arm', 4, -82, -1.0 + hug); r.p('body');
      r.at(1, -93, .04 + sin(s.t * 1.6) * .06, () => { r.p('head'); r.eye(8, -12, 4.8, s); r.mouth(11, 4, 8, s); });
      r.p('cactus', 22, -48, .03 + hug * 2 + (s.sway || 0) * .5, .92, .92 + sin(s.t * 2) * .012); r.p('arm', 8, -80, -.62 + hug); });
  } },
  // ---------------------------------------------------------------- Yagmur Bey
  yagmur: { h: 172, parts: {
    leg: [-11, -4, 30, 30, k => k.leg(22, 12, C.gece, C.hardal)],
    body: [-28, -100, 56, 84, k => { k.f('M-10 -94 Q3 -100 13 -92 Q22 -58 23 -22 Q0 -13 -22 -22 Q-20 -64 -10 -94Z', '#5a78a6'); k.f('M5 -96 L13 -92 Q22 -58 23 -22 L9 -18 Q10 -60 5 -96Z', '#7f9cc4', 1.8); for (const [x, y] of [[-8, -76], [-11, -54], [-13, -34], [0, -64], [-1, -42]]) k.h(x, y, 1.7, x + .6, y - 2.4, 1); k.row(15, -80, 17, -30, 5, 1.4); }],
    arm: [-9, -8, 20, 44, k => k.limb(32, 11, '#45608b', C.ten3, 4.8).row(0, 7, 0, 22, 3, 1).rivet(0, 0)],
    head: [-28, -44, 64, 60, k => { k.f('M-10 9 Q-16 -8 -9 -22 Q2 -30 14 -22 L15 -13 Q33 -6 30 3 Q26 6 16 -1 Q17 8 8 12 Q-2 13 -10 9Z', C.ten3); k.f('M-24 -14 Q-12 -20 -10 -30 Q4 -42 17 -28 Q20 -20 30 -18 Q6 -22 -24 -14Z', '#45608b'); k.row(-5, -28, 12, -29, 4, 1.2); }],
    cloud: [-40, -34, 80, 50, k => { k.f('M-26 10 Q-38 8 -34 -5 Q-30 -15 -20 -12 Q-16 -28 0 -26 Q14 -30 18 -14 Q34 -16 34 -2 Q35 10 24 10Z', '#d5dbe4'); k.l('M-20 -2 Q-14 -10 -7 -4 M4 -10 Q12 -16 17 -6', '#8c99ad', 2); k.row(-22, 5, 22, 5, 8, 1.4); k.h(-6, -16, 1.3, 2, -18, 1.3); }],
  }, pose(r, s) {
    const y = bob(s), c = r.c, sun = s.happy ? 1 : 0;
    legs(r, s, 0, -22, 13, .4);
    r.at(0, y, 0, () => { r.p('arm', -8, -84, .12); r.p('body');
      r.at(3, -93, .14 + sin(s.t * 1.1) * .04 - sun * .2, () => { r.p('head'); r.eye(8, -11, 4.6, s, { closed: false }); r.mouth(12, 6, 8, { ...s, mood: sun ? 1 : Math.min(s.mood, -.3) }); });
      r.p('arm', 9, -83, sun ? -2.4 + sin(s.t * 5) * .1 : -1.2 + sin(s.t * 1.4) * .1); });
    c.lineCap = 'round'; c.lineWidth = 2.2; c.strokeStyle = sun ? '#f7c948' : '#4aa3c7';
    for (let i = 0; i < 9; i++) { const q = (s.t * 1.7 + i * .37) % 1, x = -26 + i * 6.6; c.globalAlpha = .9 * (1 - q * .6); c.beginPath(); c.moveTo(x, -148 + q * 62); c.lineTo(x - 1, -141 + q * 62); c.stroke(); } c.globalAlpha = 1;
    r.p('cloud', sin(s.t * .9) * 4, -156 + sin(s.t * 1.7) * 2, 0, 1 + sin(s.t * 2) * .03, 1);
  } },
  // ---------------------------------------------------------------- Hayali
  hayali: { h: 150, parts: {
    body: [-40, -112, 80, 114, k => { k.f('M-14 -104 Q4 -112 16 -102 Q34 -50 34 -2 L-34 -2 Q-34 -56 -14 -104Z', '#2f3a7a'); k.f('M0 -108 L16 -102 Q22 -50 14 -2 L-4 -2 Q8 -54 0 -108Z', C.ak); for (let i = 0; i < 4; i++) k.flower(-18 - i * 1.5, -78 + i * 19, 5, 8, 1.4); k.row(24, -60, 28, -10, 5, 1.4); k.f('M-22 -58 Q4 -48 24 -58 L26 -46 Q4 -38 -25 -46Z', C.hardal, 2); }],
    arm: [-10, -9, 22, 54, k => k.limb(40, 13, '#2f3a7a', C.ten, 5.6).row(0, 8, 0, 28, 4, 1.2).rivet(0, 0)],
    head: [-26, -58, 68, 100, k => { k.f('M-9 8 Q-16 -8 -9 -24 Q4 -34 15 -24 L16 -14 Q36 -10 34 0 Q28 4 17 -1 L12 12Z', C.ten); k.f('M-11 0 Q-4 -4 2 2 Q10 8 20 4 Q26 14 18 30 Q10 42 6 36 Q-10 26 -11 0Z', C.ak); k.row(2, 12, 10, 28, 4, 1.3); k.f('M-16 -18 Q-26 -38 -10 -50 Q4 -58 17 -47 Q28 -36 20 -22 Q2 -30 -16 -18Z', C.ak); k.l('M-12 -20 Q-20 -36 -7 -49 M-2 -24 Q-6 -40 3 -52 M9 -25 Q10 -40 14 -48', '#c9a86a', 2); k.f('M-6 -51 Q-2 -57 4 -57 Q12 -57 13 -50 Q4 -55 -6 -51Z', C.mor, 2); k.f('M-19 -13 Q-20 -24 2 -27 Q20 -27 23 -19 Q2 -22 -19 -13Z', C.camgobegi); k.row(-12, -18, 16, -22, 5, 1.2); }],
  }, pose(r, s) {
    r.p('arm', -10, -92, .3 + sin(s.t * 1.1) * .1); r.p('body', 0, 0, 0, 1 + sin(s.t * 1.4) * .012, 1);
    r.at(3, -105, sin(s.t * .9) * .04, () => { r.p('head'); r.eye(8, -11, 4.8, s, { browC: '#efe6d0', browW: 5 }); });
    r.at(10, -90, -1.25 + sin(s.t * 1.1 + 1) * .14, () => { r.p('arm'); const c = r.c; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-3, 40); c.lineTo(34, 66); c.stroke(); c.strokeStyle = C.hardal; c.lineWidth = 1.4; c.stroke(); });
  } },
};
function kelle(r, s) { r.p('head'); r.eye(8, -13, 5, s); }

export function bakeAll(rig) { for (const id in PUPPETS) rig.bake(id, PUPPETS[id].parts); }
export function drawPuppet(rig, c, id, s) { rig.use(c, id); PUPPETS[id].pose(rig, s); }
