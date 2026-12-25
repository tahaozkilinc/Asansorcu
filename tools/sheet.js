import { Rig } from '../src/gfx/kit.js';
import { PUPPETS, bakeAll, drawPuppet } from '../src/gfx/puppets.js';
const cv = document.createElement('canvas'); document.body.append(cv); cv.width = 1500; cv.height = 1260; cv.style.cssText = 'position:static';
document.body.style.overflow = 'auto';
const c = cv.getContext('2d'), rig = new Rig(3); bakeAll(rig);
c.fillStyle = '#ffd587'; c.fillRect(0, 0, 1500, 630); c.fillStyle = '#3d2547'; c.fillRect(0, 630, 1500, 630);
const base = { t: 1.3, mood: .6, fear: 0, blink: 0, gx: 0, gy: 0, patience: 1, talk: 0 };
const ids = Object.keys(PUPPETS);
for (const [oy, st] of [[0, base], [630, { ...base, t: 2.9, mood: -.8, fear: location.hash ? 1 : 0, walk: 1 }]]) {
  let x = 70, y = 300;
  for (const id of ids) { const w = PUPPETS[id].wide ? PUPPETS[id].wide * 1.45 : 165; if (x + w > 1520) { x = 70; y += 300; } c.save(); c.translate(x + w / 2 - 60, y + oy); c.scale(1.5, 1.5); drawPuppet(rig, c, id, st); c.restore(); x += w; }
}
document.title = 'ok';
