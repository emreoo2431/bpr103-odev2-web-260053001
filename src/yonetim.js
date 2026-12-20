// Yönetim sekmesinin olayları: istatistikler, ürün ekleme-düzenleme-silme ve sipariş paneli.
import {
  urunleriGetir,
  istatistikGetir,
  urunEkle,
  urunGuncelle,
  urunSil,
  siparisleriGetir,
  siparisDurumuDegistir,
  siparisIptal,
} from "./api.js";
import {
  KATEGORILER,
  KATEGORI_ADLARI,
  durumYaz,
  hataMesaji,
  hataListesiCiz,
  istatistikCiz,
  yonetimListesiCiz,
  siparisPaneliCiz,
} from "./ekran.js";

const istatistikDurum = document.querySelector("#istatistik-durum");
const istatistikKartlari = document.querySelector("#istatistik-kartlari");

const formBaslik = document.querySelector("#form-baslik");
const formMesaj = document.querySelector("#form-mesaj");
const formHatalari = document.querySelector("#form-hatalari");
const urunFormu = document.querySelector("#urun-formu");
const adKutusu = document.querySelector("#urun-ad");
const kategoriListesi = document.querySelector("#urun-kategori");
const fiyatKutusu = document.querySelector("#urun-fiyat");
const aciklamaKutusu = document.querySelector("#urun-aciklama");
const vejetaryenKutusu = document.querySelector("#urun-vejetaryen");
const stoktaKutusu = document.querySelector("#urun-stokta");
const kaydetButon = document.querySelector("#kaydet-buton");
const vazgecButon = document.querySelector("#vazgec-buton");

const yonetimDurum = document.querySelector("#yonetim-durum");
const yonetimListesi = document.querySelector("#yonetim-listesi");

const durumFiltreleri = document.querySelectorAll(".durum-filtre");
const yenileButon = document.querySelector("#yenile-buton");
const panelDurum = document.querySelector("#siparis-paneli-durum");
const siparisPaneli = document.querySelector("#siparis-paneli");

let duzenlenenId = null; // null ise form "Ekle" modunda.
let seciliDurum = "";

// ---------- İstatistikler ve ürün listesi ----------

async function istatistikleriYukle() {
  durumYaz(istatistikDurum, "Yükleniyor...", "yukleniyor");
  try {
    const istatistik = await istatistikGetir();
    durumYaz(istatistikDurum, "");
    istatistikCiz(istatistikKartlari, istatistik);
  } catch (hata) {
    istatistikKartlari.replaceChildren();
    durumYaz(istatistikDurum, hataMesaji(hata), "hata");
  }
}

async function urunListesiniYukle() {
  durumYaz(yonetimDurum, "Yükleniyor...", "yukleniyor");
  yonetimListesi.replaceChildren();
  try {
    const urunler = await urunleriGetir();
    if (urunler.length === 0) {
      durumYaz(yonetimDurum, "Henüz ürün yok.", "bos");
      return;
    }
    durumYaz(yonetimDurum, "");
    yonetimListesiCiz(yonetimListesi, urunler, formuDoldur, urunuSil);
  } catch (hata) {
    durumYaz(yonetimDurum, hataMesaji(hata), "hata");
  }
}

function urunleriYenile() {
  istatistikleriYukle();
  urunListesiniYukle();
}

// ---------- Ürün formu ----------

function formuTemizle() {
  duzenlenenId = null;
  urunFormu.reset();
  stoktaKutusu.checked = true;
  formBaslik.textContent = "Yeni ürün";
  kaydetButon.textContent = "Ekle";
  formHatalari.replaceChildren();
}

function formuDoldur(urun) {
  duzenlenenId = urun.id;
  adKutusu.value = urun.ad;
  kategoriListesi.value = urun.kategori;
  fiyatKutusu.value = urun.fiyat;
  aciklamaKutusu.value = urun.aciklama;
  vejetaryenKutusu.checked = urun.vejetaryen;
  stoktaKutusu.checked = urun.stokta;
  formBaslik.textContent = "Ürünü düzenle: " + urun.ad;
  kaydetButon.textContent = "Güncelle";
  formHatalari.replaceChildren();
  formMesaj.textContent = "";
  urunFormu.scrollIntoView({ behavior: "smooth", block: "start" });
}

function basariGoster(metin) {
  formMesaj.textContent = metin;
  setTimeout(() => {
    if (formMesaj.textContent === metin) {
      formMesaj.textContent = "";
    }
  }, 3000);
}

async function formuKaydet(olay) {
  olay.preventDefault();
  formHatalari.replaceChildren();
  formMesaj.textContent = "";

  // Fiyat sayı olarak gönderilir; kontrol sunucuda yapılır.
  const urun = {
    ad: adKutusu.value,
    kategori: kategoriListesi.value,
    fiyat: Number(fiyatKutusu.value),
    aciklama: aciklamaKutusu.value,
    vejetaryen: vejetaryenKutusu.checked,
    stokta: stoktaKutusu.checked,
  };

  kaydetButon.disabled = true;
  try {
    if (duzenlenenId === null) {
      const eklenen = await urunEkle(urun);
      basariGoster(eklenen.ad + " eklendi.");
    } else {
      const guncel = await urunGuncelle(duzenlenenId, urun);
      basariGoster(guncel.ad + " güncellendi.");
    }
    formuTemizle();
    urunleriYenile();
  } catch (hata) {
    hataListesiCiz(formHatalari, hata);
  } finally {
    kaydetButon.disabled = false;
  }
}

async function urunuSil(urun, buton) {
  if (!confirm(urun.ad + " silinsin mi?")) {
    return;
  }
  buton.disabled = true;
  try {
    await urunSil(urun.id);
    if (duzenlenenId === urun.id) {
      formuTemizle();
    }
    basariGoster(urun.ad + " silindi.");
    urunleriYenile();
  } catch (hata) {
    buton.disabled = false;
    formHatalari.replaceChildren();
    hataListesiCiz(formHatalari, hata);
  }
}

// ---------- Sipariş paneli ----------

async function siparisleriYukle(baslatan) {
  for (const buton of durumFiltreleri) {
    buton.classList.toggle("secili", buton.dataset.durum === seciliDurum);
  }
  durumYaz(panelDurum, "Yükleniyor...", "yukleniyor");
  siparisPaneli.replaceChildren();
  if (baslatan) {
    baslatan.disabled = true;
  }
  try {
    const siparisler = await siparisleriGetir(seciliDurum);
    if (siparisler.length === 0) {
      durumYaz(panelDurum, "Henüz sipariş yok.", "bos");
      return;
    }
    durumYaz(panelDurum, "");
    siparisPaneliCiz(siparisPaneli, siparisler, { ilerlet, iptal });
  } catch (hata) {
    durumYaz(panelDurum, hataMesaji(hata), "hata");
  } finally {
    if (baslatan) {
      baslatan.disabled = false;
    }
  }
}

async function ilerlet(id, yeniDurum, buton) {
  buton.disabled = true;
  try {
    await siparisDurumuDegistir(id, yeniDurum);
    siparisleriYukle();
  } catch (hata) {
    buton.disabled = false;
    durumYaz(panelDurum, hataMesaji(hata), "hata");
  }
}

async function iptal(id, buton) {
  if (!confirm(id + " numaralı sipariş iptal edilsin mi?")) {
    return;
  }
  buton.disabled = true;
  try {
    await siparisIptal(id);
    siparisleriYukle();
  } catch (hata) {
    buton.disabled = false;
    durumYaz(panelDurum, hataMesaji(hata), "hata");
  }
}

// ---------- Başlatma ----------

export function yonetimYenile() {
  urunleriYenile();
  siparisleriYukle();
}

export function yonetimBaslat() {
  for (const kategori of KATEGORILER) {
    const secenek = document.createElement("option");
    secenek.value = kategori;
    secenek.textContent = KATEGORI_ADLARI[kategori];
    kategoriListesi.append(secenek);
  }

  urunFormu.addEventListener("submit", formuKaydet);
  vazgecButon.addEventListener("click", () => {
    formuTemizle();
    formMesaj.textContent = "";
  });

  for (const buton of durumFiltreleri) {
    buton.addEventListener("click", () => {
      seciliDurum = buton.dataset.durum;
      siparisleriYukle(buton);
    });
  }
  yenileButon.addEventListener("click", () => siparisleriYukle(yenileButon));
}
