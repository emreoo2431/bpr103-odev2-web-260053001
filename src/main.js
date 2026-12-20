// Giriş dosyası: stil, sekmeler ve iki sekmenin başlatılması.
import "./style.css";
import { musteriBaslat, musteriYenile } from "./musteri.js";
import { yonetimBaslat, yonetimYenile } from "./yonetim.js";

const SEKME_ANAHTARI = "odev2-sekme";
const sekmeButonlari = document.querySelectorAll(".sekme-buton");
const bolumler = document.querySelectorAll(".sekme-bolum");

console.log(document.querySelector("#kimlik-satiri").textContent);

let yonetimAcildi = false;

function sekmeAc(ad, ilkAcilis = false) {
  for (const buton of sekmeButonlari) {
    buton.classList.toggle("secili", buton.dataset.sekme === ad);
  }
  for (const bolum of bolumler) {
    bolum.classList.toggle("gizli", bolum.id !== ad);
  }
  localStorage.setItem(SEKME_ANAHTARI, ad);

  if (ad === "yonetim") {
    yonetimYenile();
    yonetimAcildi = true;
  } else if (!ilkAcilis && yonetimAcildi) {
    // Yönetimde yapılan değişiklikler menüye yansısın.
    musteriYenile();
  }
}

for (const buton of sekmeButonlari) {
  buton.addEventListener("click", () => sekmeAc(buton.dataset.sekme));
}

musteriBaslat();
yonetimBaslat();

const kayitliSekme = localStorage.getItem(SEKME_ANAHTARI);
sekmeAc(kayitliSekme === "yonetim" ? "yonetim" : "musteri", true);
