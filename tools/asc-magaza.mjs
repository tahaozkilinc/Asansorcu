// App Store sayfasi: metinler, goruntuler, yas siniri, fiyat, inceleme bilgisi ve gonderim.
// Kayit herkese acik: kisisel bilgi (ad, telefon, e-posta) hicbir kosulda yazdirilmaz.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
const DEPO = 'https://github.com/tahaozkilinc/Asansorcu', DESTEK = DEPO + '/issues', GIZLILIK = process.env.GIZLILIK_URL || DEPO + '/blob/claude/awesome-babbage-9t8vqh/magaza/gizlilik.md';
const DILLER = { tr: 'tr', 'en-GB': 'en' }, EKRAN = 'APP_IPHONE_67';
const ACIK = ['PREPARE_FOR_SUBMISSION', 'DEVELOPER_REJECTED', 'REJECTED', 'METADATA_REJECTED', 'INVALID_BINARY'];
const NOT = 'The game is fully offline; no account is needed. Tap Play to start. Language follows the device and can be changed in Settings inside the game.';
const SORUMLU = ['contactFirstName', 'contactLastName', 'contactPhone', 'contactEmail'];
export const metin = d => Object.fromEntries([...fs.readFileSync(`magaza/${d}/metin.txt`, 'utf8').matchAll(/== (.+?) ==\n([\s\S]*?)(?=\n== |$(?![\s\S]))/g)].map(m => [m[1], m[2].trim()]));
// Yas siniri: cizgi film kaosu ve sevimli hayaletler hafif; gerisi yok. Apple yeni soru eklerse turune gore "yok" denir
export const yas = a => Object.fromEntries(Object.entries(a).filter(([k, v]) => v === null && !/override|url|kidsAgeBand|classificationNumber/i.test(k)).map(([k]) => [k, /horrorOrFear|violenceCartoon/.test(k) ? 'INFREQUENT_OR_MILD' : YOK.test(k) ? false : 'NONE']));
const YOK = /^(advertising|gambling|healthOrWellnessTopics|lootBox|messagingAndChat|parentalControls|ageAssurance|unrestrictedWebAccess|userGeneratedContent|seventeenPlus|datingAndRelationships|sharedLocation|socialMedia|socialMediaAgeRestricted)$/;
const kutuk = []; process.on('exit', () => console.log('::notice::' + kutuk.join('%0A'))); // GitHub adim basina on iletiyle sinirli: tek iletide topla
const yaz = (ad, v) => { kutuk.push(`${ad}: ${v}`); console.log(ad, v); }, bekle = ms => new Promise(r => setTimeout(r, ms));

export default async function ({ api, bitir, uygulama, is, surum }) {
  const iste = (yol, type, id, attributes, relationships) => api(yol + '/' + id, { data: { type, id, attributes, relationships } }, 'PATCH');
  const yap = (type, attributes, rel = {}, yol = '/v1/' + type) => api(yol, { data: { type, attributes, relationships: Object.fromEntries(Object.entries(rel).map(([k, [t, id]]) => [k, { data: { type: t, id } }])) } });
  const oku = async yol => { const r = await api(yol, null, 'GET', true); return r?.hata ? (r.kod === 404 ? null : bitir(r.hata)) : r; };
  const u = await uygulama(); if (!u) bitir('uygulama kaydi yok');
  const A = '/v1/apps/' + u.id, surumler = await api(A + '/appStoreVersions?filter[platform]=IOS&limit=20'), bilgiler = await api(A + '/appInfos');
  const durumu = x => x.attributes.appVersionState || x.attributes.appStoreState || x.attributes.state;
  const V = surumler.find(x => ACIK.includes(durumu(x))), B = bilgiler.find(x => ACIK.includes(durumu(x))) || bilgiler[0];
  yaz('surumler', surumler.map(x => x.attributes.versionString + ' ' + durumu(x)).join(', ') || 'yok'); yaz('ana dil', u.attributes.primaryLocale);
  const derleme = (await api(`/v1/builds?filter[app]=${u.id}&filter[processingState]=VALID&filter[preReleaseVersion.version]=${surum}&sort=-uploadedDate&limit=1`))[0]; yaz('derleme', derleme?.attributes.version || 'yok');
  if (!V) { if (is === 'durum') return; bitir('duzenlenebilir surum yok; surum zaten incelemede ya da yayinda olabilir'); }
  const bd = await api(`/v1/appInfos/${B.id}/appInfoLocalizations`), sd = await api(`/v1/appStoreVersions/${V.id}/appStoreVersionLocalizations`);
  const yd = await oku(`/v1/appInfos/${B.id}/ageRatingDeclaration`), fiyat = await oku(A + '/appPriceSchedule'), ulke = await oku(A + '/appAvailabilityV2'), ic = await oku(`/v1/appStoreVersions/${V.id}/appStoreReviewDetail`), ekli = await oku(`/v1/appStoreVersions/${V.id}/build`);
  const kategori = await oku(`/v1/appInfos/${B.id}/primaryCategory`);
  if (is === 'durum') {
    for (const l of bd) yaz('bilgi ' + l.attributes.locale, ['name', 'subtitle', 'privacyPolicyUrl'].map(k => k + '=' + !!l.attributes[k]).join(' '));
    for (const l of sd) { const t = await api(`/v1/appStoreVersionLocalizations/${l.id}/appScreenshotSets`); yaz('surum ' + l.attributes.locale, ['description', 'keywords', 'supportUrl'].map(k => k + '=' + !!l.attributes[k]).join(' ') + ' ekran=' + t.map(x => x.attributes.screenshotDisplayType).join('+')); }
    yaz('kategori', kategori?.id || 'yok'); yaz('bos yas sorulari', Object.entries(yd?.attributes || {}).filter(([, v]) => v === null).map(([k]) => k).join(' ') || 'yok'); yaz('fiyat', !!fiyat); yaz('ulkeler', !!ulke); yaz('inceleme kisisi', !!ic && SORUMLU.every(k => ic.attributes[k])); yaz('surume ekli derleme', ekli?.attributes.version || 'yok'); yaz('icerik hakki', u.attributes.contentRightsDeclaration || 'yok');
    const d = await api(`/v1/reviewSubmissions?filter[app]=${u.id}&limit=10`); yaz('gonderimler', d.map(x => x.attributes.state).join(', ') || 'yok'); return;
  }
  if (!derleme) bitir(`${surum} icin hazir derleme yok`);
  // ---- uygulama bilgisi ----
  if (!u.attributes.contentRightsDeclaration) await iste('/v1/apps', 'apps', u.id, { contentRightsDeclaration: 'DOES_NOT_USE_THIRD_PARTY_CONTENT' });
  for (const [l, d] of Object.entries(DILLER)) {
    const m = metin(d), e = bd.find(x => x.attributes.locale === l), a = { subtitle: m['Alt başlık'], privacyPolicyUrl: GIZLILIK };
    if (e) { if (e.attributes.name === m['Yedek ad']) a.subtitle = m['Yedek alt başlık']; await iste('/v1/appInfoLocalizations', 'appInfoLocalizations', e.id, a); yaz('ad ' + l, e.attributes.name); } else { // ad baskasinda olabilir: sirayla dene
      const adlar = [m.Ad, m['Yedek ad'], bd.find(x => x.attributes.name)?.attributes.name].filter(Boolean); let r;
      for (const name of adlar) { r = await api('/v1/appInfoLocalizations', { data: { type: 'appInfoLocalizations', attributes: { locale: l, name, ...a, ...(name === m['Yedek ad'] && { subtitle: m['Yedek alt başlık'] }) }, relationships: { appInfo: { data: { type: 'appInfos', id: B.id } } } } }, 'POST', true); if (!r?.hata) { yaz('ad ' + l, name); break; } }
      if (r?.hata) bitir('ad alinamadi: ' + r.hata);
    }
  }
  const kt = id => ({ data: { type: 'appCategories', id } }); if (!kategori) await iste('/v1/appInfos', 'appInfos', B.id, undefined, { primaryCategory: kt('GAMES'), primarySubcategoryOne: kt('GAMES_PUZZLE'), primarySubcategoryTwo: kt('GAMES_CASUAL') });
  const bos = yas(yd.attributes); const yp = a => api('/v1/ageRatingDeclarations/' + yd.id, { data: { type: 'ageRatingDeclarations', id: yd.id, attributes: a } }, 'PATCH', true);
  if (Object.keys(bos).length && (await yp(bos))?.hata) for (const [k, v] of Object.entries(bos)) { let h = (await yp({ [k]: v }))?.hata; if (h && (v === false || v === 'NONE')) h = (await yp({ [k]: v === false ? 'NONE' : false }))?.hata; if (h) yaz('yas sorusu ' + k, h); } // turu degisen soru: iki bicimde de cevap "yok"
  yaz('uygulama bilgisi', 'tamam');
  // ---- fiyat (ucretsiz) ve ulkeler: yalniz bos ise ----
  if (!fiyat || !(await oku(`/v1/appPriceSchedules/${u.id}/manualPrices?limit=1`))?.length) {
    const p = (await api(A + '/appPricePoints?filter[territory]=USA&limit=200')).find(x => +x.attributes.customerPrice === 0); if (!p) bitir('ucretsiz fiyat noktasi bulunamadi');
    await api('/v1/appPriceSchedules', { data: { type: 'appPriceSchedules', relationships: { app: { data: { type: 'apps', id: u.id } }, baseTerritory: { data: { type: 'territories', id: 'USA' } }, manualPrices: { data: [{ type: 'appPrices', id: '${f}' }] } } }, included: [{ type: 'appPrices', id: '${f}', attributes: { startDate: null }, relationships: { appPricePoint: { data: { type: 'appPricePoints', id: p.id } } } }] }); yaz('fiyat', 'ucretsiz yapildi');
  }
  if (!ulke) {
    const T = await api('/v1/territories?limit=200'); await api('/v2/appAvailabilities', { data: { type: 'appAvailabilities', attributes: { availableInNewTerritories: true }, relationships: { app: { data: { type: 'apps', id: u.id } }, territoryAvailabilities: { data: T.map((_, i) => ({ type: 'territoryAvailabilities', id: '${t' + i + '}' })) } } }, included: T.map((t, i) => ({ type: 'territoryAvailabilities', id: '${t' + i + '}', attributes: { available: t.id !== 'CHN' }, relationships: { territory: { data: { type: 'territories', id: t.id } } } })) }); yaz('ulkeler', T.length - 1);
  }
  // Cin: oyun lisansi ve ayri beyanlar ister, bu yuzden kapali. Kimlik, icinde ulke kodu olan base64 JSON'dur
  const cin = (await api(`/v2/appAvailabilities/${(ulke || await oku(A + '/appAvailabilityV2')).id}/territoryAvailabilities?limit=200`)).find(x => /"CHN"/.test(Buffer.from(x.id, 'base64').toString()));
  if (cin?.attributes.available) { await iste('/v1/territoryAvailabilities', 'territoryAvailabilities', cin.id, { available: false }); yaz('Cin', 'listeden cikarildi'); } else yaz('Cin', cin ? 'kapali' : 'bulunamadi');
  // ---- surum: onaydan sonra elle yayin ----
  const q = { versionString: surum, releaseType: 'MANUAL' }; let kisi = ic && SORUMLU.every(k => ic.attributes[k]) ? ic.attributes : null;
  if (!kisi || !V.attributes.copyright) for (const o of await api('/v1/apps?limit=50')) { // ayni hesabin onceki uygulamalarindaki kendi iletisim bilgisi
    if (o.id === u.id) continue; for (const v of (await api(`/v1/apps/${o.id}/appStoreVersions?limit=5`))) { if (!q.copyright && !V.attributes.copyright && v.attributes.copyright) q.copyright = v.attributes.copyright; if (!kisi) { const r = await oku(`/v1/appStoreVersions/${v.id}/appStoreReviewDetail`); if (r && SORUMLU.every(k => r.attributes[k])) kisi = r.attributes; } } if (kisi && (q.copyright || V.attributes.copyright)) break;
  }
  if (!V.attributes.copyright && !q.copyright) q.copyright = '2027 Asansörcü';
  await iste('/v1/appStoreVersions', 'appStoreVersions', V.id, q, { build: { data: { type: 'builds', id: derleme.id } } });
  if (!kisi) bitir('inceleme icin iletisim kisisi yok: App Store Connect > surum sayfasi > App Review Information > ad, telefon, e-posta');
  const ia = { ...Object.fromEntries(SORUMLU.map(k => [k, kisi[k]])), demoAccountRequired: false, notes: NOT }; if (ic) await iste('/v1/appStoreReviewDetails', 'appStoreReviewDetails', ic.id, ia); else await yap('appStoreReviewDetails', ia, { appStoreVersion: ['appStoreVersions', V.id] });
  yaz('surum ve inceleme bilgisi', 'tamam');
  // ---- metinler ve goruntuler ----
  await Promise.all(Object.entries(DILLER).map(async ([l, d]) => {
    const m = metin(d), a = { description: m['Açıklama'], keywords: m['Anahtar sözcükler'], promotionalText: m['Tanıtım metni'], supportUrl: DESTEK };
    let e = sd.find(x => x.attributes.locale === l) || (await api(`/v1/appStoreVersions/${V.id}/appStoreVersionLocalizations`)).find(x => x.attributes.locale === l); if (e) await iste('/v1/appStoreVersionLocalizations', 'appStoreVersionLocalizations', e.id, a); else e = await yap('appStoreVersionLocalizations', { locale: l, ...a }, { appStoreVersion: ['appStoreVersions', V.id] });
    const k = (await api(`/v1/appStoreVersionLocalizations/${e.id}/appScreenshotSets`)).find(x => x.attributes.screenshotDisplayType === EKRAN) || await yap('appScreenshotSets', { screenshotDisplayType: EKRAN }, { appStoreVersionLocalization: ['appStoreVersionLocalizations', e.id] });
    const liste = () => api(`/v1/appScreenshotSets/${k.id}/appScreenshots?limit=20`), var_ = await liste(), F = [1, 2, 3, 4, 5, 6].map(i => { const b = fs.readFileSync(`magaza/${d}/${i}.jpg`); return { b, ad: `${d}-${i}.jpg`, md5: createHash('md5').update(b).digest('hex') }; });
    if (var_.length && !var_.every(x => F.some(f => f.md5 === x.attributes.sourceFileChecksum))) { yaz('goruntu ' + l, `elle yuklenmis ${var_.length} goruntu var, dokunulmadi`); return; }
    for (const f of F) {
      if (var_.some(x => x.attributes.sourceFileChecksum === f.md5)) continue; const s = await yap('appScreenshots', { fileName: f.ad, fileSize: f.b.length }, { appScreenshotSet: ['appScreenshotSets', k.id] });
      for (const o of s.attributes.uploadOperations) { const r = await fetch(o.url, { method: o.method, headers: Object.fromEntries(o.requestHeaders.map(h => [h.name, h.value])), body: f.b.subarray(o.offset, o.offset + o.length) }); if (!r.ok) bitir('goruntu yuklenemedi ' + f.ad + ' ' + r.status); }
      await iste('/v1/appScreenshots', 'appScreenshots', s.id, { uploaded: true, sourceFileChecksum: f.md5 });
    }
    for (let i = 0; ; i++) { const x = (await liste()).map(s => s.attributes.assetDeliveryState?.state); if (x.includes('FAILED')) bitir('Apple goruntuyu reddetti ' + l); if (x.length && x.every(s => s === 'COMPLETE')) { yaz('goruntu ' + l, x.length); break; } if (i > 60) bitir('goruntuler islenmedi ' + l); await bekle(+process.env.ASC_ARA || 5000); }
  }));
  if (is === 'doldur') return yaz('sayfa', 'dolduruldu, gonderilmedi');
  // ---- gonderim ----
  const S = (await api(`/v1/reviewSubmissions?filter[app]=${u.id}&filter[platform]=IOS&filter[state]=READY_FOR_REVIEW`))[0] || await yap('reviewSubmissions', { platform: 'IOS' }, { app: ['apps', u.id] });
  if (!(await api(`/v1/reviewSubmissions/${S.id}/items`)).length) { const r = await api('/v1/reviewSubmissionItems', { data: { type: 'reviewSubmissionItems', relationships: { reviewSubmission: { data: { type: 'reviewSubmissions', id: S.id } }, appStoreVersion: { data: { type: 'appStoreVersions', id: V.id } } } } }, 'POST', true); if (r?.hata) bitir('Apple gonderimi kabul etmedi: ' + r.hata); }
  const g = await api('/v1/reviewSubmissions/' + S.id, { data: { type: 'reviewSubmissions', id: S.id, attributes: { submitted: true } } }, 'PATCH', true); if (g?.hata) bitir('Apple gonderimi kabul etmedi: ' + g.hata);
  yaz('INCELEME', g.attributes.state);
}
