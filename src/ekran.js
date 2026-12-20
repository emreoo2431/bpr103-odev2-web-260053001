// Sayfaya çizen fonksiyonlar. Kullanıcıdan ya da API'den gelen metinler yalnızca textContent ile konur.

// API'deki denetim.js ile birebir aynı liste.
export const KATEGORILER = ["sicak-icecek", "soguk-icecek", "tatli", "atistirmalik"];

export const KATEGORI_ADLARI = {
  "sicak-icecek": "Sıcak içecek",
  "soguk-icecek": "Soğuk içecek",
  tatli: "Tatlı",
  atistirmalik: "Atıştırmalık",
};

export const DURUM_ADLARI = {
  hazirlaniyor: "Hazırlanıyor",
  hazir: "Hazır",
  "teslim-edildi": "Teslim edildi",
};

// Küçük yardımcı: etiket ve isteğe bağlı sınıf/metinle bir öğe oluşturur.
function ogeOlustur(etiket, sinif, metin) {
  const oge = document.createElement(etiket);
  if (sinif) {
    oge.className = sinif;
  }
  if (metin !== undefined) {
    oge.textContent = metin;
  }
  return oge;
}

// Yükleniyor / hata / boş durum mesajı. tur: "yukleniyor", "hata", "bos" ya da "" (temizle).
export function durumYaz(alan, metin, tur = "") {
  alan.textContent = metin;
  alan.className = tur ? "durum " + tur : "durum";
}

// durumKodu olmayan hata ağ hatasıdır (sunucu kapalı ya da internet yok).
export function hataMesaji(hata) {
  if (!hata.durumKodu) {
    return "Sunucuya ulaşılamıyor. Biraz sonra tekrar deneyin.";
  }
  return hata.message;
}

// Sunucunun gönderdiği bütün hata mesajlarını liste halinde yazar.
export function hataListesiCiz(liste, hata) {
  liste.replaceChildren();
  const mesajlar = hata.ayrintilar && hata.ayrintilar.length > 0 ? hata.ayrintilar : [hataMesaji(hata)];
  for (const mesaj of mesajlar) {
    liste.append(ogeOlustur("li", "", mesaj));
  }
}

function paraYaz(sayi) {
  return sayi.toFixed(2).replace(".", ",");
}

// "85 TL · ≈ 1,54 € · ≈ 1,67 $" biçimi; kur yoksa yalnızca TL.
export function fiyatMetni(fiyat, kurlar) {
  if (!kurlar) {
    return fiyat + " TL";
  }
  return fiyat + " TL · ≈ " + paraYaz(fiyat * kurlar.eur) + " € · ≈ " + paraYaz(fiyat * kurlar.usd) + " $";
}

export function saatYaz(isoMetin) {
  return new Date(isoMetin).toLocaleString("tr-TR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function urunKartlariCiz(alan, urunler, kurlar, sepeteEkle) {
  alan.replaceChildren();
  for (const urun of urunler) {
    const kart = ogeOlustur("article", urun.stokta ? "urun-kart" : "urun-kart tukendi");

    const ust = ogeOlustur("div", "kart-ust");
    ust.append(ogeOlustur("span", "etiket", KATEGORI_ADLARI[urun.kategori] || urun.kategori));
    if (urun.vejetaryen) {
      ust.append(ogeOlustur("span", "etiket vejetaryen", "Vejetaryen"));
    }
    if (!urun.stokta) {
      ust.append(ogeOlustur("span", "etiket tukendi-etiket", "Tükendi"));
    }

    const buton = ogeOlustur("button", "sepete-ekle", "Sepete ekle");
    buton.type = "button";
    buton.disabled = !urun.stokta;
    buton.addEventListener("click", () => sepeteEkle(urun.id));

    kart.append(
      ust,
      ogeOlustur("h3", "", urun.ad),
      ogeOlustur("p", "aciklama", urun.aciklama),
      ogeOlustur("p", "fiyat", fiyatMetni(urun.fiyat, kurlar)),
      buton
    );
    alan.append(kart);
  }
}

// sepet: [{ urunId, adet }], tumUrunler: filtresiz liste (ad ve fiyat buradan bulunur).
export function sepetCiz(liste, toplamAlani, sepet, tumUrunler, islemler) {
  liste.replaceChildren();
  let toplam = 0;

  if (sepet.length === 0) {
    liste.append(ogeOlustur("li", "bos-sepet", "Sepetiniz boş."));
  }

  for (const kalem of sepet) {
    const urun = tumUrunler.find((u) => u.id === kalem.urunId);
    const ad = urun ? urun.ad : "Ürün #" + kalem.urunId;
    if (urun) {
      toplam += urun.fiyat * kalem.adet;
    }

    const satir = ogeOlustur("li", "sepet-satir");
    const azalt = ogeOlustur("button", "kucuk-buton", "−");
    const artir = ogeOlustur("button", "kucuk-buton", "+");
    const cikar = ogeOlustur("button", "kucuk-buton sil", "Çıkar");
    for (const b of [azalt, artir, cikar]) {
      b.type = "button";
    }
    azalt.setAttribute("aria-label", ad + " adedini azalt");
    artir.setAttribute("aria-label", ad + " adedini artır");
    azalt.addEventListener("click", () => islemler.azalt(kalem.urunId));
    artir.addEventListener("click", () => islemler.artir(kalem.urunId));
    cikar.addEventListener("click", () => islemler.cikar(kalem.urunId));

    satir.append(ogeOlustur("span", "sepet-ad", ad), azalt, ogeOlustur("span", "adet", String(kalem.adet)), artir, cikar);
    liste.append(satir);
  }

  toplamAlani.textContent = sepet.length > 0 ? "Tahmini toplam: " + toplam + " TL" : "";
}

function kalemListesi(siparis) {
  const liste = ogeOlustur("ul", "kalemler");
  for (const kalem of siparis.kalemler) {
    liste.append(
      ogeOlustur("li", "", kalem.adet + " × " + kalem.ad + " (" + kalem.birimFiyat + " TL) = " + kalem.araToplam + " TL")
    );
  }
  return liste;
}

function durumRozeti(durum) {
  return ogeOlustur("span", "rozet durum-" + durum, DURUM_ADLARI[durum] || durum);
}

// Sunucunun döndürdüğü siparişi gösterir (onay ve takip ekranı).
export function siparisKartiCiz(alan, siparis, baslik) {
  alan.replaceChildren();
  const kart = ogeOlustur("div", "siparis-kart");
  const durumSatiri = ogeOlustur("p", "", "Durum: ");
  durumSatiri.append(durumRozeti(siparis.durum));
  kart.append(
    ogeOlustur("h3", "", baslik + " — Sipariş no: " + siparis.id),
    ogeOlustur("p", "", "Masa: " + siparis.masaNo),
    kalemListesi(siparis),
    ogeOlustur("p", "toplam", "Toplam: " + siparis.toplam + " TL"),
    durumSatiri
  );
  alan.append(kart);
}

export function istatistikCiz(alan, istatistik) {
  alan.replaceChildren();
  const kartlar = [
    ["Ürün sayısı", istatistik.urunSayisi],
    ["Ortalama fiyat", istatistik.ortalamaFiyat + " TL"],
    ["Stokta olmayan", istatistik.stoktaOlmayan],
  ];
  for (const kategori of KATEGORILER) {
    kartlar.push([KATEGORI_ADLARI[kategori], istatistik.kategoriler[kategori] ?? 0]);
  }
  for (const [ad, deger] of kartlar) {
    const kart = ogeOlustur("div", "istatistik-kart");
    kart.append(ogeOlustur("strong", "", String(deger)), ogeOlustur("span", "", ad));
    alan.append(kart);
  }
}

export function yonetimListesiCiz(liste, urunler, duzenle, sil) {
  liste.replaceChildren();
  for (const urun of urunler) {
    const satir = ogeOlustur("li", urun.stokta ? "yonetim-satir" : "yonetim-satir tukendi");
    const bilgi = ogeOlustur("div", "satir-bilgi");
    bilgi.append(
      ogeOlustur("strong", "", urun.ad),
      ogeOlustur(
        "span",
        "kucuk",
        (KATEGORI_ADLARI[urun.kategori] || urun.kategori) + " · " + urun.fiyat + " TL · " + (urun.stokta ? "Stokta" : "Tükendi")
      )
    );

    const duzenleButon = ogeOlustur("button", "kucuk-buton", "Düzenle");
    const silButon = ogeOlustur("button", "kucuk-buton sil", "Sil");
    duzenleButon.type = "button";
    silButon.type = "button";
    duzenleButon.addEventListener("click", () => duzenle(urun));
    silButon.addEventListener("click", () => sil(urun, silButon));

    satir.append(bilgi, duzenleButon, silButon);
    liste.append(satir);
  }
}

const SONRAKI_DURUM = { hazirlaniyor: "hazir", hazir: "teslim-edildi" };

export function siparisPaneliCiz(liste, siparisler, islemler) {
  liste.replaceChildren();
  for (const siparis of siparisler) {
    const satir = ogeOlustur("li", "panel-satir");
    const ust = ogeOlustur("div", "panel-ust");
    ust.append(
      ogeOlustur("strong", "", "#" + siparis.id + " · Masa " + siparis.masaNo),
      ogeOlustur("span", "kucuk", saatYaz(siparis.olusturmaTarihi)),
      durumRozeti(siparis.durum)
    );

    const butonlar = ogeOlustur("div", "buton-grubu");
    const sonraki = SONRAKI_DURUM[siparis.durum];
    if (sonraki) {
      const ileri = ogeOlustur("button", "kucuk-buton", DURUM_ADLARI[sonraki]);
      ileri.type = "button";
      ileri.addEventListener("click", () => islemler.ilerlet(siparis.id, sonraki, ileri));
      butonlar.append(ileri);
    }
    if (siparis.durum === "hazirlaniyor") {
      const iptal = ogeOlustur("button", "kucuk-buton sil", "İptal et");
      iptal.type = "button";
      iptal.addEventListener("click", () => islemler.iptal(siparis.id, iptal));
      butonlar.append(iptal);
    }

    satir.append(ust, kalemListesi(siparis), ogeOlustur("p", "toplam", "Toplam: " + siparis.toplam + " TL"), butonlar);
    liste.append(satir);
  }
}
