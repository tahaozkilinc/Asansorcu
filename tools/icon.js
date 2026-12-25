import { Rig } from '../src/gfx/kit.js';
import { bakeAll, drawPuppet } from '../src/gfx/puppets.js';
import { Stage } from '../src/gfx/stage.js';
const cv = document.createElement('canvas'); cv.width = cv.height = 1024; cv.style.cssText = 'position:static;width:1024px;height:1024px'; document.body.append(cv);
const c = cv.getContext('2d'), rig = new Rig(6), st = new Stage(4.5); bakeAll(rig); st.cabinBack(c, 0, 0, 1024, 1024, { duvar: 'yok', zemin: 'yok' }, 1, [230, 230]);
const s = { t: 1.32, mood: .7, fear: 0, blink: 0, gx: -.3, gy: 0, patience: 1, talk: 0 };
c.save(); c.translate(720, 1240); c.scale(-6, 6); drawPuppet(rig, c, 'nizam', { ...s, mood: -.4, fear: .25 }); c.restore();
c.save(); c.translate(290, 1120); c.scale(5.9, 5.9); drawPuppet(rig, c, 'muzeyyen', s); c.restore();
