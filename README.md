# Bardak Robotu 5x5
https://mehmetdoqan.github.io/bardak_robotu/

Bardaklarla kodlamanın 5x5 karelik matta oynanan oyunu. 5x5 karelik matta tekerlekli bir köprü robot gezer (3B: Three.js oyun motoru dosyanın içinde, internet gerekmez; kamera parmakla döner); çocukların yazdığı koda göre bardağın olduğu kareye gider, bardağı alır, yıldızlı hedef kareye taşır ve bırakır. Halkalı mat ve robot kollu ilk oyun ayrı bir depoda: https://github.com/mehmetdoqan/bardak_kodlama_v1

- **Oynamak:** `index.html` dosyasını Chrome veya Edge ile aç. İnternet gerekmez.
- **Komutlar:** İleri, Sola dön, Sağa dön (Doc robotu gibi) ya da Ayarlar'dan Yön okları (Yukarı, Aşağı, Sola, Sağa); ayrıca Al, Bırak ve Tekrar (×2-9).
- **Bölümler:** 75 bölüm, 9 grup: Düz git, Bir kez dön, Dönüşler (5'er); İki bardak, Kayalar, Kule (15'er); Üst üste 1: Üstten al, Üst üste 2: Yer değiştir, Üst üste 3: Renkleri topla (5'er).
- **Tam ekran:** matın köşesindeki Büyüt ile robot bütün ekranı kaplar, büyük düğmelerle kod yazmadan yönetilir. Robota dokununca vinç inip kalkar.
- **Kod şeridi:** Komutlar dokunarak ya da sürükleyerek eklenir; satırlar sürüklenerek taşınır, şeridin dışına bırakılınca silinir.
- **Modlar:** Bölümler (kod yaz ya da Kumanda) ve Serbest (bardak, hedef, kaya ve robotu kendin yerleştir).
- **Eğitmen bölümü:** açık bölümün en kısa örnek çözümünü yükler.

Ayrıntılı kullanım: `OKU.txt`.

## Kaynak

`python3 kaynak/build.py` parçaları birleştirip `index.html` dosyasını yeniden yazar.

- `src/logic.js`: kurallar (hareket, alma, bırakma, kule, en kısa çözümü bulan arama)
- `src3d/world3d.js`: 3B sahne (Three.js): mat, bardaklar, kayalar, hedefler, robot, ışık, gölge, kamera
- `src3d/w3d.bundle.js`: three.js r160 (MIT lisansı) ile paketlenmiş hâli; yeniden paketleme `src3d/OKU-3B.txt`
- `src/scene.js`: WebGL olmayan tarayıcılar için yedek eğik çizim
- `src/render.js`: küçük kule simgeleri ve renkler
- `src/icons.js`: komut simgeleri
- `src/levels.js`: 75 bölüm ve örnek çözümleri (ilk 30 bölüm `tools/gen.js`, eklenenler `tools/gen2.js` ve `tools/gen3.js` ile üretildi)
- `src/app.js`, `src/index.tpl.html`: ekran ve düğmeler
- `test/bolumler_test.js`: `node kaynak/test/bolumler_test.js` her bölümün örnek çözümünü denetler
- `test/ekran_test.js`: `node kaynak/test/ekran_test.js index.html` sayfayı sahte bir tarayıcıda oynatır (yedek çizimle)
- `test/ekran3d_test.cjs`: sayfayı gerçek WebGL ile açar, bir bölüm oynatıp ekran görüntüsü alır (jsdom, gl, pngjs ve xvfb gerekir)

Yazı tipi: Baloo 2 (SIL Open Font License), sayfaya gömülü. 3B motor: three.js (MIT lisansı).
