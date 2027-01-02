// Oyunun butun sayilari burada: sakinler, bolgeler, vardiyalar, gelistirmeler, susler.

// w: kac kisilik yer kaplar ('all' = butun kabin), kg: agirlik, sabir: saniye, tip: temel bahsis
export const KINDS = {
  muzeyyen: { name: 'Müzeyyen Teyze', w: 1, kg: 80, sabir: 34, tip: 10, voice: 'teyze' },
  sabri:    { name: 'Sabri Bey',      w: 1, kg: 70, sabir: 34, tip: 10, voice: 'bey' },
  cino:     { name: 'Kurye Cino',     w: 1, kg: 55, sabir: 17, tip: 18, voice: 'genc' },
  nizam:    { name: 'Kont Nizamettin',w: 1, kg: 70, sabir: 36, tip: 15, voice: 'kont' },
  piyano:   { name: 'Fahrünnisa Hanım', w: 'all', kg: 290, sabir: 40, tip: 44, voice: 'diva' },
  rifat:    { name: 'Rıfat Dede',     w: 1, kg: 65, sabir: 48, tip: 13, voice: 'dede' },
  saziment: { name: 'Şaziment Nine',  w: 1, kg: 60, sabir: 46, tip: 12, voice: 'nine' },
  hilmi:    { name: 'Tubacı Hilmi',   w: 2, kg: 125, sabir: 34, tip: 24, voice: 'tuba' },
  pakize:   { name: 'Uyurgezer Pakize', w: 1, kg: 55, sabir: 60, tip: 15, voice: 'uyku' },
  bahtiyar: { name: 'Halterci Bahtiyar', w: 1, kg: 190, sabir: 32, tip: 24, voice: 'dev' },
  nermin:   { name: 'Hayalet Nermin', w: 1, kg: 0, sabir: 44, tip: 18, voice: 'hayalet', ghost: true },
  burhan:   { name: 'Başsız Burhan',  w: 1, kg: 0, sabir: 40, tip: 15, voice: 'hayalet', ghost: true },
  kelle:    { name: 'Burhan\'ın Başı', w: 1, kg: 0, sabir: 50, tip: 16, voice: 'hayalet', ghost: true, hidden: true },
  ozan:     { name: 'Balonlu Ozan',   w: 1, kg: -60, sabir: 26, tip: 15, voice: 'cocuk' },
  defne:    { name: 'Kaktüslü Defne', w: 1, kg: 60, sabir: 34, tip: 15, voice: 'genckiz' },
  yagmur:   { name: 'Yağmur Bey',     w: 1, kg: 65, sabir: 40, tip: 16, voice: 'bey2' },
  hayali:   { name: 'Hayalî',         w: 1, kg: 0, sabir: 999, tip: 0, voice: 'dede', hidden: true },
};
export const RESIDENTS = Object.keys(KINDS).filter(k => !KINDS[k].hidden);

// Yan yana gelince kaos cikaran ciftler
export const FEUDS = [
  ['muzeyyen', 'sabri', 'balik'],
  ['hilmi', 'pakize', 'uyandi'],
  ['ozan', 'defne', 'patladi'],
];
// Yan yana gelince mutlu olan ciftler
export const LOVES = [
  ['rifat', 'saziment'], ['defne', 'yagmur'], ['nizam', 'nermin'],
  ['ozan', 'bahtiyar'], ['muzeyyen', 'hilmi'], ['sabri', 'pakize'],
];
// Hayaletten korkmayanlar
export const FEARLESS = new Set(['nizam', 'rifat', 'nermin', 'burhan', 'kelle', 'pakize', 'hayali']);

export const ZONES = [
  { id: 'mahalle', name: 'Mahalle Katları', floors: [-1, 0, 1, 2, 3, 4], price: 0 },
  { id: 'emekli',  name: 'Emekliler Katı',  floors: [0, 5, 6, 7, 8, 9], price: 350 },
  { id: 'uykusuz', name: 'Uykusuzlar',      floors: [0, 10, 11, 12, 13, 14], price: 1100 },
  { id: 'hayalet', name: 'Hayaletler Katı', floors: [0, 20, 21, 22, 23, 24], price: 2300 },
  { id: 'hava',    name: 'Hava Katları',    floors: [0, 30, 31, 32, 33, 34], price: 3700 },
  { id: 'sir',     name: '50. Kat',         floors: [0, 5, 10, 20, 30, 50], price: 5200 },
];

// Kim nerede oturur (bolge icindeki kat sirasi)
export const HOMES = {
  muzeyyen: 2, sabri: 4, cino: 3, nizam: 0, piyano: 5, rifat: 1, saziment: 3, hilmi: 5,
  pakize: 2, bahtiyar: 4, nermin: 3, burhan: 5, ozan: 5, defne: 2, yagmur: 4,
};

const S = (t, k, from, to) => ({ t, k, from, to });
// f: kullanilan kat sayisi, mix: rastgele gelenler [tur, agirlik], every: gelis araligi (sn),
// yeni: bu vardiyada tanisilan sakin, goals: 1-2-3 fener icin bahsis
export const SHIFTS = [
  // --- Mahalle ---
  { z: 0, time: 60, floors: [1, 2, 3, 4], every: 7, max: 3, tut: true, goals: [20, 60, 110],
    script: [S(0, 'muzeyyen', 1, 3), S(9, 'sabri', 2, 4)], mix: [['muzeyyen', 1], ['sabri', 1]], solo: true, yeni: [] },
  { z: 0, time: 65, floors: [1, 2, 3, 4], every: 6, max: 4, goals: [90, 160, 200], yeni: ['muzeyyen', 'sabri'],
    script: [S(0, 'muzeyyen', 1, 4), S(0, 'sabri', 1, 3)], mix: [['muzeyyen', 1], ['sabri', 1]] },
  { z: 0, time: 70, floors: [1, 2, 3, 4, 5], every: 5.4, max: 5, goals: [160, 300, 370], yeni: ['cino'],
    script: [S(0, 'cino', 1, 3), S(0, 'muzeyyen', 1, 2)], mix: [['muzeyyen', 2], ['sabri', 2], ['cino', 2]] },
  { z: 0, time: 75, floors: [0, 1, 2, 3, 4], every: 5.4, max: 5, mirror: true, goals: [180, 350, 490], yeni: ['nizam'],
    script: [S(0, 'nizam', 1, 0), S(0, 'sabri', 1, 4)], mix: [['muzeyyen', 2], ['sabri', 2], ['nizam', 3], ['cino', 1]] },
  { z: 0, time: 80, every: 5.2, max: 5, mirror: true, goals: [230, 440, 650], yeni: ['piyano'],
    script: [S(0, 'piyano', 1, 5), S(3, 'cino', 5, 1)], mix: [['muzeyyen', 2], ['sabri', 2], ['nizam', 1.5], ['cino', 2], ['piyano', .7]] },
  { z: 0, time: 90, every: 4.6, max: 6, mirror: true, goals: [300, 590, 800], yeni: [],
    script: [S(0, 'muzeyyen', 1, 3), S(0, 'nizam', 1, 0), S(0, 'sabri', 1, 4)], mix: [['muzeyyen', 2], ['sabri', 2], ['nizam', 2], ['cino', 2], ['piyano', .6]] },
  // --- Emekliler ---
  { z: 1, time: 80, floors: [0, 1, 2, 3, 4], every: 5, max: 5, goals: [210, 410, 550], yeni: ['rifat'],
    script: [S(0, 'rifat', 0, 3), S(0, 'cino', 0, 4), S(3, 'muzeyyen', 2, 0)], mix: [['rifat', 3], ['muzeyyen', 2], ['sabri', 2], ['cino', 1]] },
  { z: 1, time: 80, every: 4.8, max: 5, goals: [230, 440, 580], yeni: ['saziment'],
    script: [S(0, 'saziment', 0, 3), S(0, 'rifat', 0, 3)], mix: [['rifat', 2], ['saziment', 3], ['cino', 2], ['muzeyyen', 1], ['sabri', 1]] },
  { z: 1, time: 85, every: 4.7, max: 6, goals: [250, 480, 630], yeni: ['hilmi'],
    script: [S(0, 'hilmi', 0, 5), S(0, 'muzeyyen', 0, 2)], mix: [['hilmi', 2.5], ['rifat', 2], ['saziment', 2], ['muzeyyen', 2], ['sabri', 1]] },
  { z: 1, time: 90, every: 4.4, max: 6, mirror: true, goals: [340, 660, 920], yeni: [],
    script: [S(0, 'nizam', 0, 4), S(0, 'rifat', 0, 2)], mix: [['hilmi', 1.5], ['rifat', 2], ['saziment', 2], ['nizam', 2], ['cino', 2], ['piyano', .6]] },
  { z: 1, time: 100, every: 4.1, max: 7, mirror: true, goals: [330, 640, 890], yeni: [],
    script: [S(0, 'sabri', 0, 4), S(0, 'hilmi', 0, 5)], mix: [['hilmi', 1.5], ['rifat', 1.5], ['saziment', 2], ['nizam', 2], ['cino', 2], ['muzeyyen', 2], ['sabri', 2]] },
  // --- Uykusuzlar ---
  { z: 2, time: 85, every: 4.3, max: 6, goals: [260, 510, 670], yeni: ['pakize'],
    script: [S(0, 'pakize', 0, 4), S(0, 'sabri', 0, 3)], mix: [['pakize', 3], ['sabri', 2], ['muzeyyen', 2], ['saziment', 1], ['cino', 1]] },
  { z: 2, time: 85, every: 4.1, max: 6, goals: [370, 720, 990], yeni: ['bahtiyar'],
    script: [S(0, 'bahtiyar', 0, 4), S(0, 'cino', 0, 2), S(0, 'rifat', 0, 3)], mix: [['bahtiyar', 2.5], ['pakize', 2], ['cino', 2], ['sabri', 1], ['rifat', 1]] },
  { z: 2, time: 90, every: 4, max: 6, goals: [360, 710, 930], yeni: [],
    script: [S(0, 'hilmi', 0, 3), S(0, 'pakize', 0, 5)], mix: [['pakize', 2.5], ['hilmi', 2], ['bahtiyar', 1], ['saziment', 2], ['cino', 1], ['muzeyyen', 1]] },
  { z: 2, time: 95, every: 3.8, max: 7, mirror: true, goals: [360, 700, 1030], yeni: [],
    script: [S(0, 'nizam', 0, 3), S(0, 'pakize', 0, 2)], mix: [['nizam', 2.5], ['pakize', 2], ['bahtiyar', 1.5], ['muzeyyen', 1.5], ['sabri', 1.5], ['piyano', .6]] },
  { z: 2, time: 105, every: 3.6, max: 7, mirror: true, goals: [460, 900, 1290], yeni: [],
    script: [S(0, 'bahtiyar', 0, 5), S(0, 'saziment', 0, 1)], mix: [['nizam', 2], ['pakize', 2], ['bahtiyar', 1.5], ['hilmi', 1.5], ['cino', 2], ['rifat', 1], ['saziment', 1.5]] },
  // --- Hayaletler ---
  { z: 3, time: 90, every: 3.9, max: 6, mirror: true, goals: [360, 700, 1020], yeni: ['nermin'],
    script: [S(0, 'nermin', 0, 3), S(0, 'muzeyyen', 0, 2), S(0, 'nizam', 0, 4)], mix: [['nermin', 3], ['nizam', 2], ['muzeyyen', 2], ['rifat', 1], ['cino', 1]] },
  { z: 3, time: 90, every: 3.9, max: 6, goals: [450, 880, 1170], yeni: ['burhan'],
    script: [S(0, 'burhan', 0, 2), S(0, 'sabri', 0, 3)], mix: [['burhan', 2.5], ['nermin', 1.5], ['sabri', 1.5], ['saziment', 1.5], ['cino', 2]] },
  { z: 3, time: 95, every: 3.6, max: 7, mirror: true, goals: [480, 930, 1390], yeni: [],
    script: [S(0, 'nermin', 0, 5), S(0, 'pakize', 0, 4)], mix: [['nermin', 2], ['burhan', 1.5], ['nizam', 2], ['pakize', 2], ['hilmi', 1.5], ['piyano', .5]] },
  { z: 3, time: 100, every: 3.5, max: 7, mirror: true, goals: [440, 850, 1150], yeni: [],
    script: [S(0, 'bahtiyar', 0, 3), S(0, 'nermin', 0, 2)], mix: [['nermin', 2.5], ['bahtiyar', 1.5], ['rifat', 1.5], ['burhan', 1.5], ['muzeyyen', 2], ['sabri', 2]] },
  { z: 3, time: 110, every: 3.3, max: 8, mirror: true, goals: [610, 1180, 1660], yeni: [],
    script: [S(0, 'nizam', 0, 1), S(0, 'nermin', 0, 4)], mix: [['nermin', 2], ['burhan', 1.5], ['nizam', 2], ['pakize', 1.5], ['cino', 2], ['hilmi', 1], ['saziment', 1.5], ['piyano', .5]] },
  // --- Hava ---
  { z: 4, time: 90, every: 3.7, max: 6, goals: [380, 730, 970], yeni: ['ozan'],
    script: [S(0, 'ozan', 0, 5), S(0, 'bahtiyar', 0, 3)], mix: [['ozan', 3], ['bahtiyar', 2.5], ['cino', 1.5], ['muzeyyen', 1.5], ['sabri', 1.5]] },
  { z: 4, time: 90, every: 3.6, max: 7, goals: [340, 660, 920], yeni: ['defne'],
    script: [S(0, 'defne', 0, 2), S(0, 'ozan', 0, 3)], mix: [['defne', 3], ['ozan', 2.5], ['bahtiyar', 1.5], ['saziment', 1.5], ['rifat', 1]] },
  { z: 4, time: 95, every: 3.5, max: 7, goals: [410, 790, 1030], yeni: ['yagmur'],
    script: [S(0, 'yagmur', 0, 4), S(0, 'defne', 0, 4)], mix: [['yagmur', 3], ['defne', 2.5], ['ozan', 1.5], ['cino', 1.5], ['sabri', 1]] },
  { z: 4, time: 100, every: 3.4, max: 7, mirror: true, goals: [410, 790, 1180], yeni: [],
    script: [S(0, 'nizam', 0, 3), S(0, 'yagmur', 0, 5)], mix: [['yagmur', 2], ['nizam', 2], ['ozan', 2], ['defne', 1.5], ['nermin', 1.5], ['piyano', .5]] },
  { z: 4, time: 105, every: 3.2, max: 8, mirror: true, goals: [590, 1150, 1600], yeni: [],
    script: [S(0, 'hilmi', 0, 2), S(0, 'ozan', 0, 5)], mix: [['hilmi', 1.5], ['ozan', 2], ['defne', 2], ['pakize', 1.5], ['burhan', 1.5], ['bahtiyar', 1.5]] },
  { z: 4, time: 115, every: 3, max: 8, mirror: true, goals: [470, 910, 1380], yeni: [],
    script: [S(0, 'yagmur', 0, 1), S(0, 'nermin', 0, 4)],
    mix: [['yagmur', 1.5], ['defne', 1.5], ['ozan', 1.5], ['nermin', 1.5], ['nizam', 1.5], ['muzeyyen', 1.5], ['sabri', 1.5], ['cino', 1.5], ['rifat', 1]] },
  // --- 50. kat: herkes yukari ---
  { z: 5, time: 120, every: 99, max: 20, mirror: true, goals: [330, 640, 810], yeni: [], finale: true, mix: [],
    script: [
      S(0, 'muzeyyen', 0, 5), S(0, 'cino', 0, 5), S(0, 'sabri', 0, 5), S(0, 'rifat', 1, 5), S(0, 'saziment', 1, 5), S(0, 'hilmi', 1, 5),
      S(0, 'pakize', 2, 5), S(0, 'bahtiyar', 2, 5), S(0, 'nizam', 2, 5), S(0, 'nermin', 3, 5), S(0, 'burhan', 3, 5),
      S(0, 'ozan', 4, 5), S(0, 'defne', 4, 5), S(0, 'yagmur', 4, 5), S(26, 'piyano', 0, 5)] },
];
SHIFTS.forEach((s, i) => { s.cay = i >= 2; }); // cay ocagi ucuncu vardiyada acilir
export const ENDLESS = { cay: true, z: 0, endless: true, time: 45, every: 5, max: 7, mirror: true, goals: [300, 700, 1300], yeni: [], script: [], mix: [] };

export const UPGRADES = {
  motor: { name: 'Motor',       desc: 'Kabin hızlanır',         costs: [80, 240, 560, 1100, 1900],  val: [1.55, 1.9, 2.3, 2.7, 3.15, 3.6] },
  halat: { name: 'Halat',       desc: 'Daha çok yük taşır',     costs: [100, 300, 700, 1400],       val: [300, 350, 400, 460, 530] },
  kapi:  { name: 'Körüklü Kapı', desc: 'Kapı çabuk açılır',     costs: [90, 340, 900],            val: [.42, .32, .23, .15] },
  kabin: { name: 'Geniş Kabin', desc: 'Bir kişilik yer daha',   costs: [1200],                     val: [4, 5] },
  radyo: { name: 'Radyo',       desc: 'Sabır yavaş tükenir',    costs: [120, 380, 850, 1600],       val: [1, .9, .8, .71, .62] },
};
export const UP_ORDER = ['motor', 'halat', 'kapi', 'kabin', 'radyo'];

export const DECOR = {
  duvar: { name: 'Perde', items: [
    { id: 'sade', name: 'Sade Keten', cost: 0 }, { id: 'lale', name: 'Lale Bahçesi', cost: 120 },
    { id: 'deniz', name: 'Boğaz', cost: 260 }, { id: 'yildiz', name: 'Yıldızlı Gece', cost: 480 }, { id: 'selvi', name: 'Selvili Yol', cost: 800 } ] },
  zemin: { name: 'Döşeme', items: [
    { id: 'tahta', name: 'Ahşap', cost: 0 }, { id: 'dama', name: 'Dama Taşı', cost: 90 },
    { id: 'kilim', name: 'Kilim', cost: 220 }, { id: 'altin', name: 'Pirinç', cost: 600 } ] },
  lamba: { name: 'Lamba', items: [
    { id: 'ampul', name: 'Çıplak Ampul', cost: 0 }, { id: 'fener', name: 'Kâğıt Fener', cost: 110 },
    { id: 'avize', name: 'Avize', cost: 380 }, { id: 'ay', name: 'Yarım Ay', cost: 700 } ] },
  biblo: { name: 'Uğur', items: [
    { id: 'yok', name: 'Boş Kanca', cost: 0 }, { id: 'boncuk', name: 'Nazar Boncuğu', cost: 70 },
    { id: 'kus', name: 'Kanarya', cost: 300 }, { id: 'saat', name: 'Guguklu Saat', cost: 520 } ] },
};
export const STORY_AT = [3, 8, 16, 28]; // kacinci tasimada hangi bolum acilir
