// Kendi API'mize giden bütün istekler bu dosyadan geçer.
import { API_ADRESI } from "./config.js";

// Tek yardımcı fonksiyon: her istek buradan gönderilir.
async function istekGonder(yol, yontem = "GET", govde) {
  const secenekler = { method: yontem };
  if (govde !== undefined) {
    secenekler.headers = { "Content-Type": "application/json" };
    secenekler.body = JSON.stringify(govde);
  }

  // Sunucu kapalıysa ya da internet yoksa fetch kendisi hata fırlatır (durumKodu olmayan hata).
  const cevap = await fetch(API_ADRESI + yol, secenekler);

  // 204 cevabının gövdesi yoktur; json() çağrılırsa hata verir.
  if (cevap.status === 204) {
    return null;
  }

  const veri = await cevap.json();
  if (!cevap.ok) {
    const hata = new Error(veri.hata);
    hata.durumKodu = cevap.status;
    hata.ayrintilar = veri.ayrintilar || [];
    throw hata;
  }
  return veri;
}

// Seçilmemiş filtreler adrese hiç eklenmez.
export function urunYoluOlustur(filtreler = {}) {
  const parametreler = new URLSearchParams();
  if (filtreler.kategori) {
    parametreler.append("kategori", filtreler.kategori);
  }
  if (filtreler.ara) {
    parametreler.append("ara", filtreler.ara);
  }
  if (filtreler.vejetaryen) {
    parametreler.append("vejetaryen", "true");
  }
  if (filtreler.stokta) {
    parametreler.append("stokta", "true");
  }
  if (filtreler.sirala) {
    parametreler.append("sirala", filtreler.sirala);
  }
  const metin = parametreler.toString();
  return metin ? "/api/urunler?" + metin : "/api/urunler";
}

export function urunleriGetir(filtreler) {
  return istekGonder(urunYoluOlustur(filtreler));
}

export function istatistikGetir() {
  return istekGonder("/api/urunler/istatistik");
}

export function urunEkle(urun) {
  return istekGonder("/api/urunler", "POST", urun);
}

export function urunGuncelle(id, urun) {
  return istekGonder("/api/urunler/" + id, "PUT", urun);
}

export function urunSil(id) {
  return istekGonder("/api/urunler/" + id, "DELETE");
}

export function siparisleriGetir(durum) {
  const parametreler = new URLSearchParams();
  if (durum) {
    parametreler.append("durum", durum);
  }
  const metin = parametreler.toString();
  return istekGonder(metin ? "/api/siparisler?" + metin : "/api/siparisler");
}

export function siparisGetir(id) {
  return istekGonder("/api/siparisler/" + encodeURIComponent(id));
}

export function siparisGonder(siparis) {
  return istekGonder("/api/siparisler", "POST", siparis);
}

export function siparisDurumuDegistir(id, durum) {
  return istekGonder("/api/siparisler/" + id, "PUT", { durum });
}

export function siparisIptal(id) {
  return istekGonder("/api/siparisler/" + id, "DELETE");
}
