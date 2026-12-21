// Müşteri sekmesinin olayları: menü, filtreler, sepet, sipariş ve takip.
import confetti from "canvas-confetti";
import { urunleriGetir, urunYoluOlustur, siparisGonder, siparisGetir } from "./api.js";
import { kurlariGetir } from "./doviz.js";
import {
  KATEGORILER,
  KATEGORI_ADLARI,
  durumYaz,
  hataMesaji,
  hataListesiCiz,
  urunKartlariCiz,
  sepetCiz,
  siparisKartiCiz,
} from "./ekran.js";

const SEPET_ANAHTARI = "odev2-sepet";
const SON_SIPARIS_ANAHTARI = "odev2-sonSiparis";

let tumUrunler = []; // Filtresiz liste: sepetteki ürünlerin adı ve fiyatı buradan bulunur.
let kurlar = null;
const filtreler = { kategori: "", ara: "", vejetaryen: false, stokta: false, sirala: "" };
let sepet = sepetiOku();

const urunListesi = document.querySelector("#urun-listesi");
const menuDurum = document.querySelector("#menu-durum");
const istekYolu = document.querySelector("#istek-yolu");
const tekrarButon = document.querySelector("#tekrar-buton");
const kurBilgisi = document.querySelector("#kur-bilgisi");
const kategoriButonlari = document.querySelector("#kategori-butonlari");
const aramaFormu = document.querySelector("#arama-formu");
const aramaKutusu = document.querySelector("#arama-kutusu");
const vejetaryenKutusu = document.querySelector("#vejetaryen-kutusu");
const stoktaKutusu = document.querySelector("#stokta-kutusu");
const siralaButonlari = document.querySelectorAll(".sirala-buton");

const sepetListesi = document.querySelector("#sepet-listesi");
const sepetToplam = document.querySelector("#sepet-toplam");
const siparisFormu = document.querySelector("#siparis-formu");
const masaNo = document.querySelector("#masa-no");
const siparisButon = document.querySelector("#siparis-buton");
const siparisDurum = document.querySelector("#siparis-durum");
const siparisHatalari = document.querySelector("#siparis-hatalari");
const siparisOnayi = document.querySelector("#siparis-onayi");

const takipFormu = document.querySelector("#takip-formu");
const takipNo = document.querySelector("#takip-no");
const takipButon = document.querySelector("#takip-buton");
const takipDurum = document.querySelector("#takip-durum");
const takipSonucu = document.querySelector("#takip-sonucu");

// ---------- Sepet ----------

function sepetiOku() {
  try {
    const kayit = JSON.parse(localStorage.getItem(SEPET_ANAHTARI));
    return Array.isArray(kayit) ? kayit : [];
  } catch {
    return [];
  }
}

function sepetiKaydet() {
  localStorage.setItem(SEPET_ANAHTARI, JSON.stringify(sepet));
}

function sepetiYenile() {
  sepetiKaydet();
  sepetCiz(sepetListesi, sepetToplam, sepet, tumUrunler, { artir, azalt, cikar });
}

function sepeteEkle(urunId) {
  const kalem = sepet.find((k) => k.urunId === urunId);
  if (kalem) {
    sepet = sepet.map((k) => (k.urunId === urunId ? { ...k, adet: Math.min(k.adet + 1, 10) } : k));
  } else {
    sepet = [...sepet, { urunId, adet: 1 }];
  }
  sepetiYenile();
}

function artir(urunId) {
  sepeteEkle(urunId);
}

function azalt(urunId) {
  sepet = sepet
    .map((k) => (k.urunId === urunId ? { ...k, adet: k.adet - 1 } : k))
    .filter((k) => k.adet > 0);
  sepetiYenile();
}

function cikar(urunId) {
  sepet = sepet.filter((k) => k.urunId !== urunId);
  sepetiYenile();
}

// ---------- Menü ----------

function kurBilgisiYaz() {
  if (kurlar) {
    const [yil, ay, gun] = kurlar.tarih.split("-");
    kurBilgisi.textContent = "Döviz kurları " + gun + "." + ay + "." + yil + " tarihli (Frankfurter).";
    kurBilgisi.className = "kucuk";
  } else {
    kurBilgisi.textContent = "Döviz kurları şu an alınamıyor.";
    kurBilgisi.className = "kucuk uyari";
  }
}

function listeyiCiz(urunler) {
  if (urunler.length === 0) {
    urunListesi.replaceChildren();
    durumYaz(menuDurum, "Aradığınız özelliklerde ürün bulunamadı.", "bos");
    return;
  }
  durumYaz(menuDurum, "");
  urunKartlariCiz(urunListesi, urunler, kurlar, sepeteEkle);
}

function filtreButonlariniIsaretle() {
  for (const buton of kategoriButonlari.querySelectorAll("button")) {
    buton.classList.toggle("secili", buton.dataset.kategori === filtreler.kategori);
  }
  for (const buton of siralaButonlari) {
    buton.classList.toggle("secili", buton.dataset.sirala === filtreler.sirala);
  }
}

// Her filtre değişikliğinde API'ye yeni istek gider; isteği başlatan kontrol istek bitene kadar pasif kalır.
async function menuyuYukle(baslatan) {
  filtreButonlariniIsaretle();
  istekYolu.textContent = "İstek: " + urunYoluOlustur(filtreler);
  durumYaz(menuDurum, "Yükleniyor...", "yukleniyor");
  tekrarButon.classList.add("gizli");
  urunListesi.replaceChildren();
  if (baslatan) {
    baslatan.disabled = true;
  }
  try {
    const urunler = await urunleriGetir(filtreler);
    listeyiCiz(urunler);
  } catch (hata) {
    durumYaz(menuDurum, hataMesaji(hata), "hata");
    tekrarButon.classList.remove("gizli");
  } finally {
    if (baslatan) {
      baslatan.disabled = false;
    }
  }
}

function kategoriButonlariniOlustur() {
  const secenekler = [["", "Tümü"], ...KATEGORILER.map((k) => [k, KATEGORI_ADLARI[k]])];
  for (const [deger, ad] of secenekler) {
    const buton = document.createElement("button");
    buton.type = "button";
    buton.textContent = ad;
    buton.dataset.kategori = deger;
    buton.addEventListener("click", () => {
      filtreler.kategori = deger;
      menuyuYukle(buton);
    });
    kategoriButonlari.append(buton);
  }
}

// Sayfa açılışı: ürünler ve döviz kurları aynı anda istenir.
async function ilkYukleme() {
  istekYolu.textContent = "İstek: " + urunYoluOlustur(filtreler);
  durumYaz(menuDurum, "Yükleniyor...", "yukleniyor");
  tekrarButon.classList.add("gizli");
  try {
    const [urunler, gelenKurlar] = await Promise.all([urunleriGetir(), kurlariGetir()]);
    tumUrunler = urunler;
    kurlar = gelenKurlar; // Döviz alınamadıysa null gelir; menü yine çizilir.
    kurBilgisiYaz();
    listeyiCiz(urunler);
  } catch (hata) {
    durumYaz(menuDurum, hataMesaji(hata), "hata");
    tekrarButon.classList.remove("gizli");
  }
  sepetiYenile();
}

// Müşteri sekmesine dönülünce yönetimde yapılan değişiklikler menüye yansısın.
export async function musteriYenile() {
  try {
    tumUrunler = await urunleriGetir();
    sepetiYenile();
  } catch {
    // Hata mesajını menuyuYukle gösterir.
  }
  await menuyuYukle();
}

// ---------- Sipariş ----------

async function siparisiGonder(olay) {
  olay.preventDefault();
  siparisHatalari.replaceChildren();
  siparisOnayi.replaceChildren();

  if (sepet.length === 0) {
    durumYaz(siparisDurum, "Sepetiniz boş.", "hata");
    return;
  }

  const siparis = {
    masaNo: Number(masaNo.value),
    kalemler: sepet.map((k) => ({ urunId: Number(k.urunId), adet: Number(k.adet) })),
  };

  durumYaz(siparisDurum, "Yükleniyor...", "yukleniyor");
  siparisButon.disabled = true;
  try {
    const sonuc = await siparisGonder(siparis);
    durumYaz(siparisDurum, "");
    siparisKartiCiz(siparisOnayi, sonuc, "Siparişiniz alındı");
    localStorage.setItem(SON_SIPARIS_ANAHTARI, String(sonuc.id));
    takipNo.value = sonuc.id;
    sepet = [];
    sepetiYenile();
    confetti({ particleCount: 120, spread: 70, origin: { y: 0.7 } });
  } catch (hata) {
    durumYaz(siparisDurum, hata.durumKodu ? "Sipariş gönderilemedi:" : "", "hata");
    hataListesiCiz(siparisHatalari, hata);
  } finally {
    siparisButon.disabled = false;
  }
}

async function siparisiSorgula(olay) {
  olay.preventDefault();
  takipSonucu.replaceChildren();
  durumYaz(takipDurum, "Yükleniyor...", "yukleniyor");
  takipButon.disabled = true;
  try {
    const siparis = await siparisGetir(takipNo.value);
    durumYaz(takipDurum, "");
    siparisKartiCiz(takipSonucu, siparis, "Sipariş");
  } catch (hata) {
    durumYaz(takipDurum, hataMesaji(hata), "hata");
  } finally {
    takipButon.disabled = false;
  }
}

// ---------- Başlatma ----------

export function musteriBaslat() {
  kategoriButonlariniOlustur();

  aramaFormu.addEventListener("submit", (olay) => {
    olay.preventDefault();
    filtreler.ara = aramaKutusu.value.trim();
    menuyuYukle(aramaFormu.querySelector("button"));
  });

  vejetaryenKutusu.addEventListener("change", () => {
    filtreler.vejetaryen = vejetaryenKutusu.checked;
    menuyuYukle(vejetaryenKutusu);
  });

  stoktaKutusu.addEventListener("change", () => {
    filtreler.stokta = stoktaKutusu.checked;
    menuyuYukle(stoktaKutusu);
  });

  for (const buton of siralaButonlari) {
    buton.addEventListener("click", () => {
      // Seçili sıralamaya tekrar basınca sıralama kalkar.
      filtreler.sirala = filtreler.sirala === buton.dataset.sirala ? "" : buton.dataset.sirala;
      menuyuYukle(buton);
    });
  }

  // Sunucu uykudan uyanırken ilk istek düşebilir; sayfayı yenilemeden yeniden denenir.
  // Ürünler hiç gelmediyse kurlarla birlikte baştan yüklenir.
  tekrarButon.addEventListener("click", () => {
    if (tumUrunler.length === 0) {
      ilkYukleme();
    } else {
      menuyuYukle(tekrarButon);
    }
  });

  siparisFormu.addEventListener("submit", siparisiGonder);
  takipFormu.addEventListener("submit", siparisiSorgula);

  const sonSiparis = localStorage.getItem(SON_SIPARIS_ANAHTARI);
  if (sonSiparis) {
    takipNo.value = sonSiparis;
  }

  filtreButonlariniIsaretle();
  ilkYukleme();
}
