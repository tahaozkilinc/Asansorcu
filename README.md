# Asansörcü

Tuhaf bir apartmanın asansör görevlisi olduğun, gölge oyunu tarzında bir iOS oyunu.

iPhone'da çalıştırmak: `ios/Asansorcu.xcodeproj` dosyasını Xcode 26 veya yenisiyle aç, imza için takımını seç, çalıştır. Oyun paketi (`ios/Asansorcu/www/index.html`) hazır gelir.

Kodu değiştirince:

    npm install
    npm test
    npm run build

- `src/core`: kurallar, simülasyon, sakinler, vardiyalar, hikâyeler (çizimden bağımsız)
- `src/gfx`: kuklalar, sahne, işaretler
- `src/scenes`: vardiya, bina, atölye, sakinler, 50. kat
- `src/audio.js`: bütün ses ve müzik kodla üretilir
- `ios`: Swift kabuğu (CoreHaptics, kayıt)
- `tools/balance.mjs`: botla denge ölçümü, `tools/fuzz.mjs`: rastgele oynama testi, `tools/tour.mjs`: ekran görüntüleri

- `magaza`: App Store metinleri, görselleri, gizlilik sayfası ve yayın rehberi (`tools/magaza.mjs` görselleri yeniden üretir)
- `.github/workflows/testflight.yml`: Mac'siz imzalama ve yükleme

Işık ve gölge `src/gfx/light.js` içindedir: parıltı, huzme ve kenar karartması bir kez pişirilir, karede yalnız resim basılır.

Metinler Türkçe yazılır, İngilizcesi `src/core/en.js` içindedir; eksik çeviriyi test yakalar.

Yazı tipleri: Rakkas ve Alegreya Sans (SIL Open Font License 1.1).
