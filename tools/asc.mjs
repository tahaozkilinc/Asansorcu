// App Store Connect on hazirligi. Degerler yalniz ortam degiskenlerinden okunur, hicbiri ekrana yazilmaz.
// node tools/asc.mjs hazirla <p8 yolu> : anahtari dener, bundle ID yoksa kaydeder, takim kimligini bulur
// node tools/asc.mjs bekle <surum> <derleme> : yuklenen derlemenin islenmesini bekler
// node tools/asc.mjs durum|doldur|gonder <surum> : magaza sayfasini okur | doldurur | doldurup incelemeye gonderir (tools/asc-magaza.mjs)
import { createPrivateKey, sign } from 'node:crypto';
import fs from 'node:fs';
const KIMLIK = 'com.asansorcu.oyun', KOK = process.env.ASC_KOK || 'https://api.appstoreconnect.apple.com';
const bitir = m => { console.log('::error::' + m); process.exit(1); };
const { ASC_KEY_ID = '', ASC_ISSUER_ID = '', ASC_KEY_P8 = '' } = process.env;
const eksik = Object.entries({ ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_P8 }).filter(([, v]) => !v.trim()).map(([k]) => k);
if (eksik.length) bitir('eksik sir: ' + eksik.join(', '));

// yapistirirken satir sonlari bozulmus olabilir: govdeyi ayiklayip yeniden diz
const govde = ASC_KEY_P8.replace(/\\n/g, '\n').replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
const pem = `-----BEGIN PRIVATE KEY-----\n${govde.match(/.{1,64}/g)?.join('\n')}\n-----END PRIVATE KEY-----\n`;
let anahtar; try { anahtar = createPrivateKey(pem); } catch { bitir('ASC_KEY_P8 okunamadi: dosyanin tamamini, BEGIN ve END satirlariyla yapistir'); }
const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
function jeton() {
  const t = Math.floor(Date.now() / 1000), s = b64({ alg: 'ES256', kid: ASC_KEY_ID.trim(), typ: 'JWT' }) + '.' + b64({ iss: ASC_ISSUER_ID.trim(), iat: t - 30, exp: t + 900, aud: 'appstoreconnect-v1' });
  return s + '.' + sign('sha256', Buffer.from(s), { key: anahtar, dsaEncoding: 'ieee-p1363' }).toString('base64url');
}
async function api(yol, govde, yontem = govde ? 'POST' : 'GET', yumusak = false) { // yumusak: hata durdurmaz, { hata } doner
  const r = await fetch(KOK + yol, { method: yontem, headers: { authorization: 'Bearer ' + jeton(), 'content-type': 'application/json' }, body: govde && JSON.stringify(govde) }), j = await r.json().catch(() => ({}));
  if (r.status === 401) bitir('Apple anahtari kabul etmedi: ASC_KEY_ID, ASC_ISSUER_ID ve ASC_KEY_P8 ayni anahtara ait olmali');
  if (r.ok) return j.data;
  const hata = (j.errors || []).flatMap(e => [e, ...Object.values(e.meta?.associatedErrors || {}).flat()]).map(e => `${e.detail || e.title} [${e.code}${e.source?.pointer ? ' ' + e.source.pointer : ''}]`).join(' | ');
  if (yumusak) return { hata: `${r.status}: ${hata}`, kod: r.status }; bitir(`Apple ${r.status} (${yontem} ${yol.split('?')[0].replace(/[0-9a-f-]{20,}|\d{6,}/g, '*')}): ${hata}`);
}
const [, , is, a, b] = process.argv;
const uygulama = async () => (await api(`/v1/apps?filter[bundleId]=${KIMLIK}`)).find(x => x.attributes.bundleId === KIMLIK);
if (is === 'hazirla') {
  let k = (await api(`/v1/bundleIds?filter[identifier]=${KIMLIK}&limit=200`)).find(x => x.attributes.identifier === KIMLIK);
  if (!k) { k = await api('/v1/bundleIds', { data: { type: 'bundleIds', attributes: { identifier: KIMLIK, name: 'Asansorcu', platform: 'IOS' } } }); console.log('::notice::bundle ID kaydedildi: ' + KIMLIK); }
  if (!(await uygulama())) bitir(`App Store Connect'te ${KIMLIK} icin uygulama yok: Apps > arti > New App ile olustur, sonra yeniden calistir`);
  const takim = process.env.APPLE_TEAM_ID?.trim() || k.attributes.seedId; if (!takim) bitir('takim kimligi bulunamadi: APPLE_TEAM_ID sirrini ekle');
  console.log('::add-mask::' + takim); fs.writeFileSync(a, pem, { mode: 0o600 }); if (process.env.GITHUB_ENV) fs.appendFileSync(process.env.GITHUB_ENV, `TEAM=${takim}\n`);
  console.log('hazir');
} else if (is === 'bekle') {
  const u = await uygulama(), son = Date.now() + 25 * 6e4;
  while (Date.now() < son) {
    const d = (await api(`/v1/builds?filter[app]=${u.id}&filter[version]=${b}&filter[preReleaseVersion.version]=${a}`))[0]?.attributes.processingState;
    if (d === 'VALID') { console.log(`::notice::TestFlight hazir: ${a} (${b})`); process.exit(0); } if (d === 'INVALID' || d === 'FAILED') bitir('Apple derlemeyi reddetti: ' + d);
    await new Promise(r => setTimeout(r, +process.env.ASC_ARA || 30000));
  }
  console.log('::warning::Apple derlemeyi hala isliyor, App Store Connect > TestFlight sayfasina bak');
} else if (['durum', 'doldur', 'gonder'].includes(is)) await (await import('./asc-magaza.mjs')).default({ api, bitir, uygulama, is, surum: a });
else bitir('kullanim: hazirla | bekle | durum | doldur | gonder');
