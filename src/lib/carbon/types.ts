export type FirmaInfo = {
  firmaId?: string;
  unvan: string;
  vergiNo: string;
  sektor: string;
  calisanSayisi: number;
  ciroAraligi: string;
  uretimHacmi: number;
  uretimBirimi: string;
  adres: string;
  lat: number;
  lng: number;
  faaliyetSiniri: string;
  donemBaslangic: string;
  donemBitis: string;
};

export type Scope1Input = {
  dogalgaz_m3?: number;
  fuel_oil_L?: number;
  lpg_kg?: number;
  komur_ton?: number;
  biokutle_ton?: number;
  dizel_L?: number;
  benzin_L?: number;
  lpg_otomotiv_kg?: number;
  proses_emisyon_tCO2e?: number;
  sogutucu_tipi?: "R-134a" | "R-410A" | "R-22" | "R-404A" | "R-32" | "Diger";
  sogutucu_sizinti_kg?: number;
  yangin_sondurme_kg?: number;
};

export type Scope2Input = {
  elektrik_kWh?: number;
  sebeke?: "TR_grid_2024" | "TR_yesil_sertifikali" | "TR_karma";
  buhar_GJ?: number;
  isi_GJ?: number;
  sogutma_GJ?: number;
};

export type Scope3Input = {
  k1_harcama_TRY?: number;
  k4_yukari_taşıma_ton_km?: number;
  k4_taşıma_modu?: "kamyon" | "gemi" | "tren" | "hava";
  k5_atik_normal_ton?: number;
  k5_atik_tehlikeli_ton?: number;
  k5_atik_geri_kazanim_ton?: number;
  k6_seyahat_araba_km?: number;
  k6_seyahat_ucak_km?: number;
  k7_calisan_km_gun?: number;
  k7_is_gunu?: number;
  k9_asagi_taşıma_ton_km?: number;
  k11_urun_omru_yil?: number;
  k11_yillik_enerji_kWh?: number;
  k12_son_isleme_ton?: number;
};

export type DataQualityItem = {
  alan: string;
  kaynak: "fatura" | "sayac" | "tahmin" | "tedarikci" | "kalibreli";
  belirsizlik: "dusuk" | "orta" | "yuksek";
};

export type EmissionBreakdown = {
  source: string;
  tCO2e: number;
  pct: number;
};

export type Scope1Result = {
  total: number;
  breakdown: EmissionBreakdown[];
  kategori: {
    sabit: number;
    hareketli: number;
    proses: number;
    kacak: number;
  };
};

export type Scope2Result = {
  total: number;
  locationBased: number;
  marketBased: number;
  breakdown: EmissionBreakdown[];
  sebeke: string;
};

export type Scope3Category = {
  id: string;
  name: string;
  tCO2e: number;
  included: boolean;
};

export type Scope3Result = {
  total: number;
  categories: Scope3Category[];
};

export type EmissionResult = {
  scope1: Scope1Result;
  scope2: Scope2Result;
  scope3: Scope3Result;
  totalGross: number;
  emissionIntensity: {
    perEmployee: number;
    perRevenue: number;
    perOutput: number;
  };
  uncertainty: {
    low: number;
    medium: number;
    high: number;
  };
};

export type Recommendation = {
  id: string;
  baslik: string;
  aciklama: string;
  hedefScope: 1 | 2 | 3 | 0;
  hedefKaynak: string;
  etkiYuzde: number;
  yatirimSeviyesi: "₺" | "₺₺" | "₺₺₺";
  geriOdemeAy: number;
  sdg: number[];
  vade: "kisa" | "orta" | "uzun";
};
