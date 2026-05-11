import factorsJson from "../../../public/seed/emission-factors.json";

export const factors = factorsJson as {
  elektrik: { TR_grid_2024: { deger: number }; TR_yesil_sertifikali: { deger: number }; TR_karma: { deger: number } };
  sabit_yanma: Record<"dogalgaz" | "fuel_oil" | "lpg" | "komur_linyit" | "biokutle", { deger: number }>;
  hareketli_yanma: Record<"dizel" | "benzin" | "lpg_otomotiv", { deger: number }>;
  sogutucu_GWP: Record<string, number>;
  satin_alinan_enerji: Record<"buhar_GJ" | "isi_GJ" | "sogutma_GJ", { deger: number }>;
  lojistik: Record<"kamyon_ton_km" | "gemi_ton_km" | "tren_ton_km" | "hava_ton_km", { deger: number }>;
  is_seyahati: Record<"araba_km" | "ucak_kisa_km" | "ucak_uzun_km" | "tren_km", { deger: number }>;
  calisan_ulasimi_km: { deger: number };
  atik_bertaraf: Record<"duzenli_depolama_ton" | "yakma_ton" | "geri_kazanim_ton" | "kompost_ton" | "tehlikeli_ton", { deger: number }>;
  harcama_bazli: { ortalama_TRY: { deger: number } };
  urun_kullanim: { ortalama_kWh_yil: { deger: number } };
};
