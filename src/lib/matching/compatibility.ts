export const COMPATIBILITY: Record<string, string[]> = {
  atik_isi_dusuk: ["ihtiyac_isitma", "ihtiyac_kurutma"],
  atik_isi_orta: ["ihtiyac_isitma", "ihtiyac_kurutma", "ihtiyac_buhar"],
  atik_isi_yuksek: ["ihtiyac_isitma", "ihtiyac_buhar", "ihtiyac_proses_isisi"],

  tekstil_kirpintisi: ["ihtiyac_geri_donusum", "ihtiyac_dolgu_malzemesi"],
  plastik_pe: ["ihtiyac_pe_hammadde", "ihtiyac_geri_donusum"],
  plastik_pp: ["ihtiyac_pe_hammadde", "ihtiyac_geri_donusum"],
  metal_hurda: ["ihtiyac_geri_donusum", "ihtiyac_metal_hammadde"],
  organik_atik: ["ihtiyac_kompost", "ihtiyac_biogaz", "ihtiyac_organik"],
  ahsap_atik: ["ihtiyac_biyokutle", "ihtiyac_pelet"],
  cam_kiriklari: ["ihtiyac_geri_donusum", "ihtiyac_cam_hammadde"],
  polimer_artigi: ["ihtiyac_pe_hammadde", "ihtiyac_geri_donusum"],

  fazla_elektrik_yesil: ["ihtiyac_elektrik", "ihtiyac_geri_donusum"],
  fazla_buhar: ["ihtiyac_buhar", "ihtiyac_proses_isisi", "ihtiyac_isitma"],
  fazla_sicak_su: ["ihtiyac_isitma", "ihtiyac_kurutma"],
};

const SEMI_COMPATIBILITY: Record<string, string[]> = {
  atik_isi_dusuk: ["ihtiyac_buhar"],
  tekstil_kirpintisi: ["ihtiyac_yalitim"],
  organik_atik: ["ihtiyac_hayvan_yemi"],
  cam_kiriklari: ["ihtiyac_yapi_malzemesi"],
};

export function categoryAffinity(srcCategory: string, dstCategory: string): "tam" | "dolayli" | "yok" {
  const direct = COMPATIBILITY[srcCategory];
  if (direct?.includes(dstCategory)) return "tam";
  const semi = SEMI_COMPATIBILITY[srcCategory];
  if (semi?.includes(dstCategory)) return "dolayli";
  return "yok";
}

const TIP_PAIRS: Record<string, string[]> = {
  atik: ["ihtiyac"],
  yan_urun: ["ihtiyac"],
  atik_isi: ["ihtiyac"],
  fazla_enerji: ["ihtiyac"],
  ihtiyac: ["atik", "yan_urun", "atik_isi", "fazla_enerji"],
};

export function tipCanPair(srcTip: string, dstTip: string) {
  return TIP_PAIRS[srcTip]?.includes(dstTip) ?? false;
}
