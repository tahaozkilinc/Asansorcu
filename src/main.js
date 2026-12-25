import { App } from './app.js';
import { nav } from './scenes/menus.js';
const go = () => {
  const app = new App(), n = nav(app); app.set(n.home());
  let last = performance.now();
  const loop = now => { requestAnimationFrame(loop); const dt = Math.max(0, Math.min(.05, (now - last) / 1000)); last = now; app.frame(dt); };
  requestAnimationFrame(loop); globalThis.__app = app; globalThis.webkit?.messageHandlers?.ready?.postMessage(1);
};
Promise.all([document.fonts.load('30px Rakkas', 'aşığ'), document.fonts.load('500 20px Alegreya', 'aşığ'), document.fonts.load('800 20px Alegreya', 'aşığ')]).then(go, go);
