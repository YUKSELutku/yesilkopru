import sectorJson from "../../../public/seed/sector-averages.json";

const data = sectorJson as {
  sektorler: Record<
    string,
    {
      tCO2ePerCalisan: number;
      tCO2ePerMilyonTRY: number;
      tCO2ePerUretim: { deger: number; birim: string };
      TR_ortalama: number;
      AB_ortalama: number;
      scope_dagilim: { scope1: number; scope2: number; scope3: number };
    }
  >;
  TR_sanayi_ortalama: number;
  AB_sanayi_ortalama: number;
};

export function getBenchmark(sektor: string) {
  return data.sektorler[sektor] ?? data.sektorler["Diğer"];
}

export function compareToBenchmark(total: number, sektor: string) {
  const bm = getBenchmark(sektor);
  return {
    sektorOrtalama: bm.TR_ortalama,
    sapmaYuzde: ((total - bm.TR_ortalama) / bm.TR_ortalama) * 100,
    abOrtalama: bm.AB_ortalama,
    trSanayi: data.TR_sanayi_ortalama,
    abSanayi: data.AB_sanayi_ortalama,
    scopeDagilim: bm.scope_dagilim,
  };
}

export const sectorAveragesData = data;
