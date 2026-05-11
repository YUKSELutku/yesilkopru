import { factors } from "./factors";
import type {
  EmissionResult,
  FirmaInfo,
  Scope1Input,
  Scope2Input,
  Scope3Input,
  Scope1Result,
  Scope2Result,
  Scope3Result,
  DataQualityItem,
  EmissionBreakdown,
} from "./types";

const KG_TO_T = 1 / 1000;

function pctList(items: { source: string; tCO2e: number }[]): EmissionBreakdown[] {
  const total = items.reduce((a, x) => a + x.tCO2e, 0);
  return items
    .filter((x) => x.tCO2e > 0)
    .map((x) => ({ ...x, pct: total ? (x.tCO2e / total) * 100 : 0 }))
    .sort((a, b) => b.tCO2e - a.tCO2e);
}

export function calcScope1(input: Scope1Input): Scope1Result {
  const raw: { source: string; tCO2e: number; kategori: keyof Scope1Result["kategori"] }[] = [];

  if (input.dogalgaz_m3)
    raw.push({
      source: "Doğalgaz (sabit)",
      tCO2e: input.dogalgaz_m3 * factors.sabit_yanma.dogalgaz.deger * KG_TO_T,
      kategori: "sabit",
    });
  if (input.fuel_oil_L)
    raw.push({
      source: "Fuel-oil (sabit)",
      tCO2e: input.fuel_oil_L * factors.sabit_yanma.fuel_oil.deger * KG_TO_T,
      kategori: "sabit",
    });
  if (input.lpg_kg)
    raw.push({
      source: "LPG (sabit)",
      tCO2e: input.lpg_kg * factors.sabit_yanma.lpg.deger * KG_TO_T,
      kategori: "sabit",
    });
  if (input.komur_ton)
    raw.push({
      source: "Kömür/Linyit",
      tCO2e: input.komur_ton * 1000 * factors.sabit_yanma.komur_linyit.deger * KG_TO_T,
      kategori: "sabit",
    });
  if (input.dizel_L)
    raw.push({
      source: "Dizel (filo)",
      tCO2e: input.dizel_L * factors.hareketli_yanma.dizel.deger * KG_TO_T,
      kategori: "hareketli",
    });
  if (input.benzin_L)
    raw.push({
      source: "Benzin (filo)",
      tCO2e: input.benzin_L * factors.hareketli_yanma.benzin.deger * KG_TO_T,
      kategori: "hareketli",
    });
  if (input.lpg_otomotiv_kg)
    raw.push({
      source: "LPG (filo)",
      tCO2e: input.lpg_otomotiv_kg * factors.hareketli_yanma.lpg_otomotiv.deger * KG_TO_T,
      kategori: "hareketli",
    });
  if (input.proses_emisyon_tCO2e)
    raw.push({
      source: "Proses emisyonları",
      tCO2e: input.proses_emisyon_tCO2e,
      kategori: "proses",
    });
  if (input.sogutucu_sizinti_kg && input.sogutucu_tipi) {
    const gwp = factors.sogutucu_GWP[input.sogutucu_tipi] ?? 2000;
    raw.push({
      source: `Soğutucu kaçağı (${input.sogutucu_tipi})`,
      tCO2e: input.sogutucu_sizinti_kg * gwp * KG_TO_T,
      kategori: "kacak",
    });
  }
  if (input.yangin_sondurme_kg)
    raw.push({
      source: "Yangın söndürme dolumu",
      tCO2e: input.yangin_sondurme_kg * 1500 * KG_TO_T,
      kategori: "kacak",
    });

  const total = raw.reduce((a, x) => a + x.tCO2e, 0);
  const kategori = {
    sabit: raw.filter((x) => x.kategori === "sabit").reduce((a, x) => a + x.tCO2e, 0),
    hareketli: raw.filter((x) => x.kategori === "hareketli").reduce((a, x) => a + x.tCO2e, 0),
    proses: raw.filter((x) => x.kategori === "proses").reduce((a, x) => a + x.tCO2e, 0),
    kacak: raw.filter((x) => x.kategori === "kacak").reduce((a, x) => a + x.tCO2e, 0),
  };

  return {
    total,
    breakdown: pctList(raw.map((x) => ({ source: x.source, tCO2e: x.tCO2e }))),
    kategori,
  };
}

export function calcScope2(input: Scope2Input): Scope2Result {
  const sebeke = input.sebeke ?? "TR_grid_2024";
  const elFaktor = factors.elektrik[sebeke].deger;
  const locFaktor = factors.elektrik.TR_grid_2024.deger;

  const items: { source: string; tCO2e: number }[] = [];
  if (input.elektrik_kWh)
    items.push({
      source: `Satın alınan elektrik (${sebeke === "TR_grid_2024" ? "Ulusal şebeke" : sebeke === "TR_yesil_sertifikali" ? "Yeşil sertifikalı" : "Karma"})`,
      tCO2e: input.elektrik_kWh * elFaktor * KG_TO_T,
    });
  if (input.buhar_GJ)
    items.push({
      source: "Satın alınan buhar",
      tCO2e: input.buhar_GJ * factors.satin_alinan_enerji.buhar_GJ.deger * KG_TO_T,
    });
  if (input.isi_GJ)
    items.push({
      source: "Satın alınan ısı",
      tCO2e: input.isi_GJ * factors.satin_alinan_enerji.isi_GJ.deger * KG_TO_T,
    });
  if (input.sogutma_GJ)
    items.push({
      source: "Satın alınan soğutma",
      tCO2e: input.sogutma_GJ * factors.satin_alinan_enerji.sogutma_GJ.deger * KG_TO_T,
    });

  const marketBased = items.reduce((a, x) => a + x.tCO2e, 0);
  const elektrik_kWh = input.elektrik_kWh ?? 0;
  const buhar = input.buhar_GJ ? input.buhar_GJ * factors.satin_alinan_enerji.buhar_GJ.deger * KG_TO_T : 0;
  const isi = input.isi_GJ ? input.isi_GJ * factors.satin_alinan_enerji.isi_GJ.deger * KG_TO_T : 0;
  const sogutma = input.sogutma_GJ ? input.sogutma_GJ * factors.satin_alinan_enerji.sogutma_GJ.deger * KG_TO_T : 0;
  const locationBased = elektrik_kWh * locFaktor * KG_TO_T + buhar + isi + sogutma;

  return {
    total: marketBased,
    locationBased,
    marketBased,
    breakdown: pctList(items),
    sebeke,
  };
}

export function calcScope3(input: Scope3Input): Scope3Result {
  const cats: { id: string; name: string; tCO2e: number; included: boolean }[] = [
    { id: "K1", name: "Satın alınan mal ve hizmetler", tCO2e: 0, included: false },
    { id: "K3", name: "Yakıt ve enerji ile ilgili faaliyetler", tCO2e: 0, included: false },
    { id: "K4", name: "Yukarı yönlü taşıma ve dağıtım", tCO2e: 0, included: false },
    { id: "K5", name: "Operasyonel atıklar", tCO2e: 0, included: false },
    { id: "K6", name: "İş seyahatleri", tCO2e: 0, included: false },
    { id: "K7", name: "Çalışan ulaşımı", tCO2e: 0, included: false },
    { id: "K9", name: "Aşağı yönlü taşıma ve dağıtım", tCO2e: 0, included: false },
    { id: "K11", name: "Satılan ürünlerin kullanımı", tCO2e: 0, included: false },
    { id: "K12", name: "Satılan ürünlerin son işleme tabi tutulması", tCO2e: 0, included: false },
  ];

  const set = (id: string, v: number) => {
    const c = cats.find((x) => x.id === id);
    if (c) {
      c.tCO2e = v;
      c.included = true;
    }
  };

  if (input.k1_harcama_TRY)
    set("K1", input.k1_harcama_TRY * factors.harcama_bazli.ortalama_TRY.deger);

  if (input.k4_yukari_taşıma_ton_km) {
    const modu = input.k4_taşıma_modu ?? "kamyon";
    const fk = factors.lojistik[`${modu}_ton_km` as keyof typeof factors.lojistik].deger;
    set("K4", input.k4_yukari_taşıma_ton_km * fk * KG_TO_T);
  }

  const k5Total =
    (input.k5_atik_normal_ton ?? 0) * factors.atik_bertaraf.duzenli_depolama_ton.deger * KG_TO_T +
    (input.k5_atik_tehlikeli_ton ?? 0) * factors.atik_bertaraf.tehlikeli_ton.deger * KG_TO_T +
    (input.k5_atik_geri_kazanim_ton ?? 0) * factors.atik_bertaraf.geri_kazanim_ton.deger * KG_TO_T;
  if (k5Total > 0) set("K5", k5Total);

  const k6Total =
    (input.k6_seyahat_araba_km ?? 0) * factors.is_seyahati.araba_km.deger * KG_TO_T +
    (input.k6_seyahat_ucak_km ?? 0) * factors.is_seyahati.ucak_kisa_km.deger * KG_TO_T;
  if (k6Total > 0) set("K6", k6Total);

  if (input.k7_calisan_km_gun && input.k7_is_gunu) {
    const k7 =
      input.k7_calisan_km_gun *
      input.k7_is_gunu *
      factors.calisan_ulasimi_km.deger *
      KG_TO_T;
    set("K7", k7);
  }

  if (input.k9_asagi_taşıma_ton_km)
    set("K9", input.k9_asagi_taşıma_ton_km * factors.lojistik.kamyon_ton_km.deger * KG_TO_T);

  if (input.k11_urun_omru_yil && input.k11_yillik_enerji_kWh)
    set(
      "K11",
      input.k11_urun_omru_yil * input.k11_yillik_enerji_kWh * factors.urun_kullanim.ortalama_kWh_yil.deger * KG_TO_T,
    );

  if (input.k12_son_isleme_ton)
    set("K12", input.k12_son_isleme_ton * factors.atik_bertaraf.duzenli_depolama_ton.deger * KG_TO_T);

  const total = cats.reduce((a, c) => a + c.tCO2e, 0);
  return { total, categories: cats };
}

export function calcUncertainty(quality: DataQualityItem[], total: number) {
  if (!quality.length) return { low: total * 0.92, medium: total, high: total * 1.08 };
  const weights = { dusuk: 0.05, orta: 0.10, yuksek: 0.18 } as const;
  const avg =
    quality.reduce((a, q) => a + weights[q.belirsizlik], 0) / quality.length;
  return { low: total * (1 - avg), medium: total, high: total * (1 + avg) };
}

export function calculate(
  firma: FirmaInfo,
  s1Input: Scope1Input,
  s2Input: Scope2Input,
  s3Input: Scope3Input,
  quality: DataQualityItem[],
): EmissionResult {
  const scope1 = calcScope1(s1Input);
  const scope2 = calcScope2(s2Input);
  const scope3 = calcScope3(s3Input);
  const totalGross = scope1.total + scope2.total + scope3.total;

  const revenueMid: Record<string, number> = {
    "<1M": 0.5,
    "1-10M": 5.5,
    "10-50M": 30,
    "50-250M": 150,
    ">250M": 400,
  };
  const cirMid = revenueMid[firma.ciroAraligi] ?? 30;

  const intensity = {
    perEmployee: firma.calisanSayisi ? totalGross / firma.calisanSayisi : 0,
    perRevenue: cirMid ? totalGross / cirMid : 0,
    perOutput: firma.uretimHacmi ? totalGross / firma.uretimHacmi : 0,
  };

  const uncertainty = calcUncertainty(quality, totalGross);

  return {
    scope1,
    scope2,
    scope3,
    totalGross,
    emissionIntensity: intensity,
    uncertainty,
  };
}
