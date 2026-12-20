// Frankfurter API'sinden Türk lirası tabanlı avro ve dolar kurlarını alır (v1 sürümü).
const DOVIZ_ADRESI = "https://api.frankfurter.dev/v1/latest";

// Hata olursa kendisi yakalar ve null döndürür; böylece menü döviz olmadan da çizilir.
export async function kurlariGetir() {
  const parametreler = new URLSearchParams({ base: "TRY", symbols: "EUR,USD" });
  try {
    const cevap = await fetch(DOVIZ_ADRESI + "?" + parametreler.toString());
    if (!cevap.ok) {
      return null;
    }
    const veri = await cevap.json();
    return { tarih: veri.date, eur: veri.rates.EUR, usd: veri.rates.USD };
  } catch {
    return null;
  }
}
