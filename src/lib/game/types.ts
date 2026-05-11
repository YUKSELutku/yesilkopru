export type BuildingType = {
  id: string;
  ad: string;
  kategori: string;
  ikon: string;
  maliyet: number;
  kar: number;
  emisyon: number;
  enerji: number;
  memnuniyet: number;
  sdg: number[];
  aciklama: string;
  ogretici_not: string;
};

export type KomsulukBonus = {
  bina: string;
  komsu_kategori: string;
  ekstra_emisyon?: number;
  ekstra_kar?: number;
  ekstra_memnuniyet?: number;
  ekstra_enerji?: number;
  kavram: string;
};

export type BuildingsData = {
  binalar: BuildingType[];
  komsuluk_bonuslari: KomsulukBonus[];
};

export type PlacedBuilding = {
  uid: string;
  binaId: string;
  x: number;
  y: number;
  turnPlaced: number;
};

export type TileType = "bos" | "yol" | "su" | "orman" | "engel";

export type GameEvent = {
  id: string;
  baslik: string;
  aciklama: string;
  ogrendin: string;
  etki?: Record<string, number | string | boolean>;
  appliedThisTurn?: boolean;
};

export type Achievement = {
  id: string;
  ad: string;
  ikon: string;
  aciklama: string;
};

export type Scenario = {
  id: string;
  ad: string;
  kisa: string;
  uzun: string;
  baslangic_butce: number;
  baslangic_binalar: { tip: string; x: number; y: number }[];
  hedef_tur: number;
  hedefler: Record<string, number>;
  rozet: Achievement;
  ogretici_kavramlar: string[];
};

export type ScenarioFile = {
  senaryolar: Scenario[];
  olaylar: GameEvent[];
};

export type TurnLog = {
  turn: number;
  net: number;
  gelir: number;
  gider: number;
  emisyon: number;
  enerji: number;
  memnuniyet: number;
  event?: GameEvent;
  ogrendin: string;
};

export type GameState = {
  mod: string;
  scenarioId?: string;
  hedefTur: number;
  hedefler?: Record<string, number>;
  butce: number;
  tur: number;
  emisyonToplam: number;
  emisyonTur: number;
  enerji: number;
  memnuniyet: number;
  kar: number;
  skor: number;
  placed: PlacedBuilding[];
  grid: { w: number; h: number; engeller: { x: number; y: number; t: TileType }[] };
  selectedBuildingId: string | null;
  turnLogs: TurnLog[];
  gameOver: boolean;
  rozetler: Achievement[];
  lastEvent?: GameEvent;
  turnSummary?: TurnLog;
};
