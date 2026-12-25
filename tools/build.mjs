// Oyunu tek bir internetsiz HTML dosyasina paketler: dist/index.html ve ios kabugunun icine.
import { build } from 'esbuild';
import fs from 'node:fs';
const root = new URL('..', import.meta.url).pathname;
const entry = process.argv[2] || 'src/main.js', out = process.argv[3] || 'dist/index.html';
const r = await build({ entryPoints: [root + entry], bundle: true, minify: entry === 'src/main.js', write: false, format: 'iife', target: 'safari16', charset: 'utf8' });
const font = (fam, file, w, range) => `@font-face{font-family:${fam};font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(root + 'node_modules/@fontsource/' + file).toString('base64')}) format("woff2");unicode-range:${range}}`;
const L = 'U+0000-00FF,U+0131,U+0152-0153,U+2000-206F,U+20BA', X = 'U+0100-0130,U+0132-0151,U+0154-024F';
const css = [
  font('Rakkas', 'rakkas/files/rakkas-latin-400-normal.woff2', 400, L), font('Rakkas', 'rakkas/files/rakkas-latin-ext-400-normal.woff2', 400, X),
  font('Alegreya', 'alegreya-sans/files/alegreya-sans-latin-500-normal.woff2', 500, L), font('Alegreya', 'alegreya-sans/files/alegreya-sans-latin-ext-500-normal.woff2', 500, X),
  font('Alegreya', 'alegreya-sans/files/alegreya-sans-latin-800-normal.woff2', 800, L), font('Alegreya', 'alegreya-sans/files/alegreya-sans-latin-ext-800-normal.woff2', 800, X),
].join('');
const html = `<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><title>Asansörcü</title>
<meta name="claude:search" content="Asansörcü: gölge oyunu tarzında, dikey ekran, tek parmakla oynanan asansör bulmaca oyunu. Tuhaf bir apartmanın huyları çatışan sakinlerini kabine dizip katlarına taşırsın. Elevator puzzle and time management game.">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<style>${css}
:root{--st:env(safe-area-inset-top,0px);--sb:env(safe-area-inset-bottom,0px)}
html,body{margin:0;height:100%;background:#150c1c;overflow:hidden;overscroll-behavior:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
canvas{display:block;position:fixed;inset:0;margin:auto;touch-action:none}
#safe{position:fixed;visibility:hidden;padding-top:var(--st);padding-bottom:var(--sb)}</style></head><body><div id="safe"></div>
<script>${r.outputFiles[0].text.replaceAll('</script', '<\\/script')}</script></body></html>`;
fs.mkdirSync(root + 'dist', { recursive: true }); fs.writeFileSync(root + out, html);
if (entry === 'src/main.js') { const d = root + 'ios/Asansorcu/www'; fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(d + '/index.html', html); }
console.log(out, (html.length / 1024).toFixed(0) + ' KB');
