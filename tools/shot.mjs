// node tools/shot.mjs <html> <png> [gen] [yuk] [script-modulu]
import { createRequire } from 'node:module'; const require = createRequire('/'); const { chromium } = require('playwright');
const [,, html, png, w = 1500, h = 1260] = process.argv;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +w, height: +h } });
p.on('pageerror', e => console.log('HATA', e.message)); p.on('console', m => m.type() === 'error' && console.log(m.text()));
await p.goto('file://' + html); await p.waitForTimeout(700); await p.screenshot({ path: png }); await b.close();
