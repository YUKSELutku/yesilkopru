import { factors } from "@/lib/carbon/factors";
import type { Ilan } from "@/db/schema";

const BERTARAF_KG: Record<string, number> = {
  "Düzenli depolama": factors.atik_bertaraf.duzenli_depolama_ton.deger,
  "Yakma": factors.atik_bertaraf.yakma_ton.deger,
  "Yakma (kazan)": 800,
  "Hurdacı": 50,
  "Hurdacıya satış": 50,
  "Düzenli depolama (tehlikeli)": factors.atik_bertaraf.tehlikeli_ton.deger,
  "Soğutma kulesi": 0,
  "Atmosfere salım": 0,
  "Şebekeye satış": 0,
  "Şebekeye geri satış (düşük tarife)": 0,
};

const MIKTAR_FAKTOR: Record<string, number> = {
  "kg/ay": 12 / 1000,
  "kg/yıl": 1 / 1000,
  "ton/ay": 12,
  "ton/yıl": 1,
  "L/ay": 12 / 1000,
  "L/yıl": 1 / 1000,
  "GJ/yıl": 1,
  "kWh/yıl": 1,
};

function toAnnualTons(miktar: number, birim: string) {
  return miktar * (MIKTAR_FAKTOR[birim] ?? (birim.includes("yıl") ? 1 / 1000 : 12 / 1000));
}

export type SavingsResult = {
  yillikTonajTahmin: number;
  mevcutBertarafCO2: number;
  lojistikCO2: number;
  netCO2Tasarruf: number;
  mevcutBertarafMaliyet: number;
  lojistikMaliyet: number;
  netEkonomikFayda: number;
};

export function calculateSavings(
  src: Ilan,
  dst: Ilan,
  mesafeKm: number,
): SavingsResult {
  const tonYil = toAnnualTons(src.miktar, src.birim);

  const bertarafFaktor = BERTARAF_KG[src.mevcutBertaraf ?? ""] ?? 200;
  const mevcutBertarafCO2 = (tonYil * bertarafFaktor) / 1000;

  const lojistikCO2 = (tonYil * mesafeKm * factors.lojistik.kamyon_ton_km.deger) / 1000;

  const netCO2Tasarruf = Math.max(0, mevcutBertarafCO2 - lojistikCO2);

  const mevcutBertarafMaliyet = src.mevcutBertarafMaliyeti ?? 0;
  const lojistikMaliyet = tonYil * mesafeKm * 2.5;

  const netEkonomikFayda = mevcutBertarafMaliyet - lojistikMaliyet;

  return {
    yillikTonajTahmin: tonYil,
    mevcutBertarafCO2,
    lojistikCO2,
    netCO2Tasarruf,
    mevcutBertarafMaliyet,
    lojistikMaliyet,
    netEkonomikFayda,
  };
}
