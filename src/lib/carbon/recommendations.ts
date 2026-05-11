import type { EmissionResult, Recommendation } from "./types";

const LIBRARY: Recommendation[] = [
  {
    id: "R1",
    baslik: "Çatı Üstü Güneş Enerjisi Santrali Kur",
    aciklama:
      "Tesis çatınıza güneş paneli kurarak elektrik tüketiminizin %30-50'sini yenilenebilir kaynaktan karşılayın. Scope 2 emisyonlarınızda büyük düşüş.",
    hedefScope: 2,
    hedefKaynak: "elektrik",
    etkiYuzde: 35,
    yatirimSeviyesi: "₺₺",
    geriOdemeAy: 60,
    sdg: [7, 13],
    vade: "orta",
  },
  {
    id: "R2",
    baslik: "Yeşil Sertifikalı Elektrik Tedariği (I-REC)",
    aciklama:
      "Mevcut tedarikçinizden I-REC sertifikalı elektrik alarak Scope 2 emisyonunuzu hızlıca sıfırlayın. Yatırım gerektirmez.",
    hedefScope: 2,
    hedefKaynak: "elektrik",
    etkiYuzde: 95,
    yatirimSeviyesi: "₺",
    geriOdemeAy: 0,
    sdg: [7, 13],
    vade: "kisa",
  },
  {
    id: "R3",
    baslik: "Doğalgaz Kazanlarını Yüksek Verimli Modellerle Değiştir",
    aciklama:
      "Yoğuşmalı (condensing) kazanlar doğalgaz tüketimini %15-25 azaltır. Aynı zamanda Scope 1 emisyonunu düşürür.",
    hedefScope: 1,
    hedefKaynak: "dogalgaz",
    etkiYuzde: 20,
    yatirimSeviyesi: "₺₺",
    geriOdemeAy: 36,
    sdg: [7, 9, 13],
    vade: "orta",
  },
  {
    id: "R4",
    baslik: "Atık Isı Geri Kazanım Sistemi (Heat Recovery)",
    aciklama:
      "Proses baca gazlarından atık ısı geri kazanımı %20-40 enerji tasarrufu sağlar. Atık ısı ön ısıtmada kullanılır.",
    hedefScope: 1,
    hedefKaynak: "proses",
    etkiYuzde: 25,
    yatirimSeviyesi: "₺₺",
    geriOdemeAy: 48,
    sdg: [7, 9, 12],
    vade: "orta",
  },
  {
    id: "R5",
    baslik: "Endüstriyel Simbiyoz: Atıkları Komşu Firmaya Yönlendir",
    aciklama:
      "Üretim atıklarınızı düzenli depolama yerine, komşu fabrikaların hammadde olarak kullanımına sunun. YeşilKöprü Marketplace üzerinden eşleştirme.",
    hedefScope: 3,
    hedefKaynak: "atik",
    etkiYuzde: 80,
    yatirimSeviyesi: "₺",
    geriOdemeAy: 6,
    sdg: [12, 9],
    vade: "kisa",
  },
  {
    id: "R6",
    baslik: "Filo Elektrifikasyonu",
    aciklama:
      "Dizel/benzin filo araçlarını elektriklilerle aşamalı değiştir. Yenilenebilir elektrikle birlikte net emisyon -%70 azalır.",
    hedefScope: 1,
    hedefKaynak: "hareketli",
    etkiYuzde: 65,
    yatirimSeviyesi: "₺₺₺",
    geriOdemeAy: 60,
    sdg: [7, 11, 13],
    vade: "uzun",
  },
  {
    id: "R7",
    baslik: "LED Aydınlatma Geçişi",
    aciklama:
      "Tüm tesis aydınlatmasını LED'e geçirmek elektrik tüketimini %50-70 azaltır. Hızlı geri ödeme.",
    hedefScope: 2,
    hedefKaynak: "elektrik",
    etkiYuzde: 8,
    yatirimSeviyesi: "₺",
    geriOdemeAy: 24,
    sdg: [7, 9],
    vade: "kisa",
  },
  {
    id: "R8",
    baslik: "Frekans Konvertörü (VFD) Uygulaması",
    aciklama:
      "Motor sistemlerine VFD ekleyerek değişken yük altında enerji tasarrufu sağla. Tipik %20-30 elektrik tasarrufu.",
    hedefScope: 2,
    hedefKaynak: "elektrik",
    etkiYuzde: 15,
    yatirimSeviyesi: "₺₺",
    geriOdemeAy: 30,
    sdg: [7, 9],
    vade: "orta",
  },
  {
    id: "R9",
    baslik: "Çalışan Servis Optimizasyonu + Karpooling",
    aciklama:
      "Çalışan ulaşımı (Scope 3 K7) emisyonlarını rota optimizasyonu ve servis araç sayısı azaltımıyla -%30 düşür.",
    hedefScope: 3,
    hedefKaynak: "calisan_ulasimi",
    etkiYuzde: 30,
    yatirimSeviyesi: "₺",
    geriOdemeAy: 12,
    sdg: [11, 13],
    vade: "kisa",
  },
  {
    id: "R10",
    baslik: "Yerel Tedarikçi Tercihi (K1 Emisyonu)",
    aciklama:
      "Satın alınan mal ve hizmetler için yerel tedarikçileri tercih ederek lojistik emisyonlarını -%40 azalt.",
    hedefScope: 3,
    hedefKaynak: "k1_satinalma",
    etkiYuzde: 12,
    yatirimSeviyesi: "₺",
    geriOdemeAy: 6,
    sdg: [12, 8],
    vade: "kisa",
  },
];

export function selectRecommendations(result: EmissionResult): Recommendation[] {
  const topSources: { scope: number; weight: number; tag: string }[] = [];

  topSources.push({ scope: 1, weight: result.scope1.total, tag: "scope1" });
  topSources.push({ scope: 2, weight: result.scope2.total, tag: "scope2" });
  topSources.push({ scope: 3, weight: result.scope3.total, tag: "scope3" });

  const scopeWeights = new Map<number, number>();
  topSources.forEach((s) => scopeWeights.set(s.scope, (scopeWeights.get(s.scope) ?? 0) + s.weight));

  const scored = LIBRARY.map((rec) => {
    const w = scopeWeights.get(rec.hedefScope) ?? 0;
    const score = w * rec.etkiYuzde + (rec.yatirimSeviyesi === "₺" ? 50 : rec.yatirimSeviyesi === "₺₺" ? 20 : 0);
    return { rec, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, 8).map((x) => x.rec);
}

export const recommendationLibrary = LIBRARY;
