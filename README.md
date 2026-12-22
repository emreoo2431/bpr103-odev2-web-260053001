# BPR 103 Ödev 2 – Kafe Sipariş Sistemi
- Ders Kodu: BPR 103
- Ders Adı: Web Tasarımı ve Kodlama
- Dönem: 2026-2027 Güz
- Öğretim Elemanı: Öğr. Gör. Hüseyin Umut Yüksel
- Ödev No: 2
- Ödev Adı: Kafe Sipariş Sistemi
- Öğrenci Adı Soyadı: Yunus Emre Unğan
- Öğrenci No: 260053001
- Program: Bilgisayar Programcılığı
- GitHub Kullanıcı Adı: emreoo2431
- GitHub Repo Linki: https://github.com/emreoo2431/bpr103-odev2-api-260053001, https://github.com/emreoo2431/bpr103-odev2-web-260053001
- Yayın Adresi (Ön Yüz): https://emreoo2431.github.io/bpr103-odev2-web-260053001/
- API Adresi: https://bpr103-odev2-api-260053001.onrender.com

## Yakamoz Kafe Sipariş Uygulaması

Yakamoz Kafe için iki sekmeli bir ön yüz: müşteriler menüyü inceleyip masalarından sipariş verir ve siparişlerini takip eder; kafe çalışanları Yönetim sekmesinden ürünleri ve siparişleri yönetir. Veriler kendi API'mden ([bpr103-odev2-api-260053001](https://github.com/emreoo2431/bpr103-odev2-api-260053001)), döviz kurları Frankfurter API'sinden gelir.

### Müşteri sekmesi

![Müşteri sekmesi](ekran-goruntuleri/musteri.png)

### Yönetim sekmesi

![Yönetim sekmesi](ekran-goruntuleri/yonetim.png)

## Özellikler

**Müşteri sekmesi**
- Menü ve döviz kurları sayfa açılınca `Promise.all` ile aynı anda istenir; fiyatlar TL, avro ve dolar olarak gösterilir (`85 TL · ≈ 1,54 € · ≈ 1,67 $`), kurun tarihi listenin üstünde yazar.
- Menü yüklenemezse (bağlantı yok, sunucu cevap vermiyor) hata mesajının altında "Tekrar dene" düğmesi çıkar; sayfa yenilenmeden istek yeniden gönderilir.
- Döviz kuru alınamazsa menü yine görünür, fiyatlar yalnızca TL yazılır ve "Döviz kurları şu an alınamıyor." uyarısı çıkar.
- Kategori butonları, arama kutusu, "Yalnızca vejetaryen", "Yalnızca stokta olanlar" ve fiyata göre artan/azalan sıralama. Her seçim API'ye sorgu parametresi olarak gider; seçilmeyen filtre adrese eklenmez. Gönderilen istek yolu listenin üstünde görünür.
- Stokta olmayan ürünler soluk görünür, "Tükendi" yazar ve sepete eklenemez.
- `localStorage`'da saklanan sepet (adet artırma, azaltma, çıkarma); bilgi amaçlı tahmini toplam.
- Masa numarasıyla sipariş gönderme: başarılı olunca sunucunun hesapladığı sipariş gösterilir ve konfeti atılır; başarısız olunca sunucunun bütün hata mesajları liste halinde gösterilir ve sepet korunur.
- Sipariş takibi: son siparişin numarası kendiliğinden yazılır; durum Türkçe ve renkli gösterilir.

**Yönetim sekmesi**
- İstatistik kartları: ürün sayısı, ortalama fiyat, stokta olmayan ürün sayısı ve kategorilere göre ürün sayıları.
- Ürün ekleme, düzenleme ve silme (silmeden önce onay). Sunucunun denetim hataları formun üstünde liste halinde gösterilir.
- Sipariş paneli: en yeni sipariş en üstte, durum filtresi (Tümü / Hazırlanıyor / Hazır / Teslim edildi), durumu ilerletme, "İptal et" ve "Yenile" butonları.

**Genel**
- API'den veri gösteren her alanda yükleniyor, hata, boş sonuç ve başarılı durumları.
- Son açılan sekme `localStorage`'da (`odev2-sekme`) saklanır.
- Önce mobil tasarım; 768 px ve 1024 px kırılma noktaları, Flexbox ve Grid.
- API'den ya da kullanıcıdan gelen metinler sayfaya yalnızca `textContent` ile konur.

## Kullanılan teknolojiler

- HTML, CSS, JavaScript (ES modülleri)
- [Vite](https://vite.dev/) (Vanilla JavaScript şablonu): geliştirme sunucusu ve `docs/` klasörüne derleme
- `fetch`, `URLSearchParams`, `Promise.all`, `localStorage`
- npm paketi: [canvas-confetti](https://www.npmjs.com/package/canvas-confetti). Sipariş başarıyla gönderilince ekrana konfeti atar; kullanıcıya siparişinin alındığını görsel olarak bildirir.

Modüller: `config.js` (API adresi), `api.js` (kendi API'me giden bütün istekler, tek `istekGonder` fonksiyonu), `doviz.js` (döviz kuru isteği), `ekran.js` (sayfaya çizen fonksiyonlar), `musteri.js` ve `yonetim.js` (sekmelerin olayları), `main.js` (giriş).

## Dış API

- Ad: Frankfurter (anahtar istemeyen, herkese açık döviz kuru API'si)
- Belgeler: https://frankfurter.dev/
- Kullandığım uç nokta (v1): `https://api.frankfurter.dev/v1/latest?base=TRY&symbols=EUR,USD`
- Cevaptaki `rates.EUR` ve `rates.USD` 1 TL'nin karşılığıdır; fiyat bu değerlerle çarpılır. `date` alanı kurun tarihidir.

## Kendi bilgisayarında çalıştırma

Önce API'yi çalıştırın (API deposundaki README'ye bakın; `npm run dev` ile http://localhost:3000). Sonra:

```bash
git clone https://github.com/emreoo2431/bpr103-odev2-web-260053001.git
cd bpr103-odev2-web-260053001
npm install
npm run dev
```

Uygulama http://localhost:5173 adresinde açılır ve geliştirme sırasında `http://localhost:3000`'deki API'yi kullanır. Yayın için `npm run build` çalıştırılır; çıktı `docs/` klasörüne yazılır ve GitHub Pages bu klasörden yayınlar.

## Bilinen sınırlar

API, Render'ın ücretsiz planında çalışıyor. Bu planda sunucu 15 dakika istek almazsa uyur; uyuyan sunucuya gelen ilk istekte sunucu yeniden başlar ve cevap bir dakikaya kadar gecikebilir, bu sırada uygulamada "Yükleniyor..." görünür. İstek bu sırada başarısız olursa "Tekrar dene" düğmesiyle yeniden gönderilebilir. Ayrıca veriler sunucunun diskindeki JSON dosyalarında tutulduğu için kalıcı değildir: sunucu yeniden başladığında ya da yeniden yayınlandığında (uyuyup uyandığında da) dosyalar depodaki ilk haline döner; sonradan eklenen ürünler ve siparişler kaybolur. Gerçek bir uygulamada bu veriler bir veritabanında ya da kalıcı bir diskte tutulur.
