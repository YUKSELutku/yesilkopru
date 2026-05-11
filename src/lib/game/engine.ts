import { buildingsData, getBuilding, scenarioData } from "./data";
import type { GameState, PlacedBuilding, TurnLog, GameEvent } from "./types";

export function neighbors(x: number, y: number) {
  return [
    [x - 1, y],
    [x + 1, y],
    [x, y - 1],
    [x, y + 1],
  ];
}

export function buildingAt(state: GameState, x: number, y: number) {
  return state.placed.find((p) => p.x === x && p.y === y);
}

export function neighborBuildings(state: GameState, x: number, y: number) {
  return neighbors(x, y)
    .map(([nx, ny]) => buildingAt(state, nx, ny))
    .filter((b): b is PlacedBuilding => !!b);
}

export function computeNeighborBonus(state: GameState, p: PlacedBuilding) {
  const out = { emisyon: 0, kar: 0, memnuniyet: 0, enerji: 0, kavramlar: [] as string[] };
  const myBuilding = getBuilding(p.binaId);
  if (!myBuilding) return out;
  for (const bonus of buildingsData.komsuluk_bonuslari) {
    if (bonus.bina !== p.binaId) continue;
    const ns = neighborBuildings(state, p.x, p.y);
    for (const n of ns) {
      const nbBuilding = getBuilding(n.binaId);
      if (!nbBuilding) continue;
      if (bonus.komsu_kategori !== "*" && nbBuilding.kategori !== bonus.komsu_kategori) continue;
      out.emisyon += bonus.ekstra_emisyon ?? 0;
      out.kar += bonus.ekstra_kar ?? 0;
      out.memnuniyet += bonus.ekstra_memnuniyet ?? 0;
      out.enerji += bonus.ekstra_enerji ?? 0;
      if (!out.kavramlar.includes(bonus.kavram)) out.kavramlar.push(bonus.kavram);
    }
  }
  return out;
}

export function computeTurnDeltas(state: GameState) {
  let gelir = 0;
  let emisyon = 0;
  let enerji = 0;
  let memnuniyetDelta = -2;

  for (const p of state.placed) {
    const b = getBuilding(p.binaId);
    if (!b) continue;
    gelir += b.kar;
    emisyon += b.emisyon;
    enerji += b.enerji;
    memnuniyetDelta += b.memnuniyet;

    const bonus = computeNeighborBonus(state, p);
    gelir += bonus.kar;
    emisyon += bonus.emisyon;
    enerji += bonus.enerji;
    memnuniyetDelta += bonus.memnuniyet;
  }

  if (state.memnuniyet < 30) gelir = Math.floor(gelir * 0.7);
  if (emisyon > 80) memnuniyetDelta -= 5;
  if (emisyon < -10) memnuniyetDelta += 3;

  return { gelir, gider: 0, net: gelir, emisyon, enerji, memnuniyetDelta };
}

export function applyTurn(state: GameState, randomEvent?: GameEvent): { state: GameState; log: TurnLog } {
  const deltas = computeTurnDeltas(state);
  let net = deltas.net;

  const log: TurnLog = {
    turn: state.tur + 1,
    gelir: deltas.gelir,
    gider: 0,
    net,
    emisyon: deltas.emisyon,
    enerji: deltas.enerji,
    memnuniyet: Math.max(0, Math.min(100, state.memnuniyet + deltas.memnuniyetDelta)),
    ogrendin: pickOgretici(state),
  };

  let butce = state.butce;
  const memnuniyet = log.memnuniyet;
  let lastEvent: GameEvent | undefined;

  if (randomEvent) {
    log.event = randomEvent;
    lastEvent = randomEvent;
    const effect = randomEvent.etki ?? {};
    if (typeof effect.tur_ek_maliyet_emisyon_basina === "number" && deltas.emisyon > 0) {
      net -= effect.tur_ek_maliyet_emisyon_basina * deltas.emisyon;
    }
    if (typeof effect.tur_kar_carpan === "number") {
      net = Math.floor(net * effect.tur_kar_carpan);
    }
    if (typeof effect.simbiyoz_bonus === "number") {
      const simCount = state.placed.filter((p) => p.binaId === "simbiyoz_isi").length;
      net += simCount * effect.simbiyoz_bonus;
    }
    if (typeof effect.tur_enerji_carpan === "number" && deltas.enerji < 0) {
      net -= Math.abs(deltas.enerji) * 5 * (effect.tur_enerji_carpan - 1);
    }
    if (typeof effect.ceza === "number" && typeof effect.emisyon_kontrol === "number") {
      if (deltas.emisyon > effect.emisyon_kontrol) net -= effect.ceza;
    }
    if (typeof effect.yesil_bonus === "number" && typeof effect.min_yesil === "number") {
      const yesilSayi = state.placed.filter((p) => {
        const b = getBuilding(p.binaId);
        return b && (b.emisyon < 0 || b.kategori === "enerji" || b.kategori === "donusum" || b.kategori === "cevre");
      }).length;
      if (yesilSayi >= effect.min_yesil) net += effect.yesil_bonus;
    }
    if (typeof effect.bina_kontrol === "string") {
      const has = state.placed.some((p) => p.binaId === effect.bina_kontrol);
      if (has && typeof effect.bonus === "number") net += effect.bonus;
      if (!has && typeof effect.yoksa_ceza === "number") net -= effect.yoksa_ceza;
    }
    if (typeof effect.bina_sayisi_kontrol === "string" && typeof effect.min === "number" && typeof effect.bonus === "number") {
      const cnt = state.placed.filter((p) => p.binaId === effect.bina_sayisi_kontrol).length;
      if (cnt >= effect.min) net += effect.bonus;
    }
  }

  butce += net;
  log.net = net;

  const newState: GameState = {
    ...state,
    tur: state.tur + 1,
    butce,
    memnuniyet,
    emisyonTur: deltas.emisyon,
    emisyonToplam: state.emisyonToplam + Math.max(0, deltas.emisyon),
    enerji: state.enerji + deltas.enerji,
    kar: state.kar + net,
    turnLogs: [...state.turnLogs, log],
    lastEvent,
    turnSummary: log,
    skor: computeScore({ ...state, kar: state.kar + net, emisyonToplam: state.emisyonToplam + Math.max(0, deltas.emisyon), memnuniyet }),
  };

  if (newState.tur >= newState.hedefTur) {
    newState.gameOver = true;
  }

  return { state: newState, log };
}

export function rollRandomEvent(state: GameState): GameEvent | undefined {
  const eligible = scenarioData.olaylar.filter((e) => {
    const minTur = (e as GameEvent & { min_tur?: number }).min_tur ?? 1;
    return state.tur >= minTur;
  });
  if (eligible.length === 0) return undefined;
  if (Math.random() > 0.18) return undefined;
  const pick = eligible[Math.floor(Math.random() * eligible.length)];
  return pick;
}

function pickOgretici(state: GameState): string {
  const tips = [
    "Endüstriyel simbiyoz, komşu işletmelerin atık akışlarını paylaşmasıdır. Atık Isı Değiştirici binası ile bu kavramı uygula.",
    "Scope 2 emisyonları satın alınan elektrikten kaynaklanır. Yenilenebilir (Güneş/Rüzgar) ile Scope 2'yi sıfırlayabilirsin.",
    "Döngüsel ekonomi, atığı kaynak olarak görür. Atık Geri Kazanım binası bu ilkenin kalbidir.",
    "Endüstri 5.0, insanı merkezine alan sürdürülebilir üretim vizyonudur. Eğitim ve Ar-Ge binaları bu yönde adımlardır.",
    "Karbon offset, gerçek azaltımın yerine geçmemelidir. Önce emisyonunu düşür.",
    "Yeşil alanlar küçük ama kümülatif karbon yutaklarıdır. Çalışan memnuniyetini de artırırlar.",
    "Su ve karbon ayak izi birbirini etkiler. Su arıtma binası operasyonel verimliliği artırır.",
    "I-REC sertifikalı elektrik, Scope 2 raporlamasında piyasa bazlı yaklaşımda 0 emisyon olarak sayılır.",
  ];
  const idx = (state.placed.length + state.tur) % tips.length;
  return tips[idx];
}

export function computeScore(s: Partial<GameState>): number {
  const kar = s.kar ?? 0;
  const placed = s.placed ?? [];
  const emisyonToplam = s.emisyonToplam ?? 0;
  const memnuniyet = s.memnuniyet ?? 50;

  const yesilSayi = placed.filter((p) => {
    const b = getBuilding(p.binaId);
    return b && (b.emisyon < 0 || b.kategori === "enerji" || b.kategori === "donusum" || b.kategori === "cevre");
  }).length;

  let simbiyozCount = 0;
  for (const p of placed) {
    if (p.binaId === "simbiyoz_isi" || p.binaId === "atik_geri") {
      simbiyozCount++;
    }
  }

  return Math.max(
    0,
    Math.round(
      kar / 10 +
        yesilSayi * 15 +
        simbiyozCount * 25 +
        memnuniyet * 2 -
        emisyonToplam * 3,
    ),
  );
}

export function checkScenarioCompletion(state: GameState): { passed: boolean; rozet?: string } {
  if (!state.scenarioId || !state.hedefler) return { passed: false };
  const h = state.hedefler;

  if (typeof h.emisyon_max === "number" && state.emisyonTur > h.emisyon_max) {
    return { passed: false };
  }
  if (typeof h.kar_min === "number" && state.kar < h.kar_min) {
    return { passed: false };
  }
  if (typeof h.memnuniyet_min === "number" && state.memnuniyet < h.memnuniyet_min) {
    return { passed: false };
  }
  if (typeof h.atik_geri_min === "number") {
    const c = state.placed.filter((p) => p.binaId === "atik_geri").length;
    if (c < h.atik_geri_min) return { passed: false };
  }
  if (typeof h.biokutle_min === "number") {
    const c = state.placed.filter((p) => p.binaId === "biokutle").length;
    if (c < h.biokutle_min) return { passed: false };
  }
  if (typeof h.arge_egitim_min === "number") {
    const c = state.placed.filter((p) => p.binaId === "arge" || p.binaId === "egitim").length;
    if (c < h.arge_egitim_min) return { passed: false };
  }

  return { passed: true };
}
