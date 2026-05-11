"use client";
import { create } from "zustand";
import { randomUUID } from "@/lib/uuid";
import { getBuilding, getScenario, scenarioData } from "@/lib/game/data";
import { applyTurn, checkScenarioCompletion, computeScore, rollRandomEvent } from "@/lib/game/engine";
import type { GameState, PlacedBuilding } from "@/lib/game/types";

const GRID_W = 12;
const GRID_H = 10;

function makeEngeller() {
  return [
    { x: 0, y: 0, t: "su" as const },
    { x: 0, y: 1, t: "su" as const },
    { x: 11, y: 9, t: "orman" as const },
    { x: 10, y: 9, t: "orman" as const },
    { x: 6, y: 0, t: "yol" as const },
    { x: 6, y: 1, t: "yol" as const },
    { x: 6, y: 9, t: "yol" as const },
    { x: 6, y: 8, t: "yol" as const },
  ];
}

function initialState(mod: string, scenarioId?: string): GameState {
  let butce = 5000;
  let placed: PlacedBuilding[] = [];
  let hedefler: Record<string, number> | undefined;

  if (scenarioId) {
    const s = getScenario(scenarioId);
    if (s) {
      butce = s.baslangic_butce;
      placed = s.baslangic_binalar.map((b) => ({
        uid: randomUUID(),
        binaId: b.tip,
        x: b.x,
        y: b.y,
        turnPlaced: 0,
      }));
      hedefler = s.hedefler;
    }
  }

  return {
    mod,
    scenarioId,
    hedefTur: 30,
    hedefler,
    butce,
    tur: 0,
    emisyonToplam: 0,
    emisyonTur: 0,
    enerji: 0,
    memnuniyet: 50,
    kar: 0,
    skor: 0,
    placed,
    grid: { w: GRID_W, h: GRID_H, engeller: makeEngeller() },
    selectedBuildingId: null,
    turnLogs: [],
    gameOver: false,
    rozetler: [],
  };
}

type GameStore = GameState & {
  init: (mod: string, scenarioId?: string) => void;
  selectBuilding: (id: string | null) => void;
  placeBuilding: (x: number, y: number) => void;
  removeBuilding: (uid: string) => void;
  endTurn: () => void;
  acknowledgeTurnSummary: () => void;
  acknowledgeEvent: () => void;
  reset: () => void;
};

export const useGameStore = create<GameStore>((set, get) => ({
  ...initialState("serbest"),

  init: (mod, scenarioId) => set(initialState(mod, scenarioId)),

  selectBuilding: (id) => set({ selectedBuildingId: id }),

  placeBuilding: (x, y) => {
    const s = get();
    if (s.gameOver) return;
    if (!s.selectedBuildingId) return;
    const b = getBuilding(s.selectedBuildingId);
    if (!b) return;
    if (s.butce < b.maliyet) return;
    if (s.grid.engeller.some((e) => e.x === x && e.y === y)) return;
    if (s.placed.some((p) => p.x === x && p.y === y)) return;
    const newPlaced: PlacedBuilding = {
      uid: randomUUID(),
      binaId: s.selectedBuildingId,
      x,
      y,
      turnPlaced: s.tur,
    };
    set({
      placed: [...s.placed, newPlaced],
      butce: s.butce - b.maliyet,
      skor: computeScore({ ...s, placed: [...s.placed, newPlaced] }),
    });
  },

  removeBuilding: (uid) => {
    const s = get();
    if (s.gameOver) return;
    const target = s.placed.find((p) => p.uid === uid);
    if (!target) return;
    const b = getBuilding(target.binaId);
    if (!b) return;
    set({
      placed: s.placed.filter((p) => p.uid !== uid),
      butce: s.butce + Math.floor(b.maliyet * 0.5),
    });
  },

  endTurn: () => {
    const s = get();
    if (s.gameOver) return;
    const event = s.tur >= 2 ? rollRandomEvent(s) : undefined;
    const { state: next } = applyTurn(s, event);
    if (next.gameOver) {
      const completion = checkScenarioCompletion(next);
      const rozet = completion.passed && next.scenarioId
        ? [getScenario(next.scenarioId)?.rozet].filter((r): r is NonNullable<typeof r> => !!r)
        : [];
      const allAchievements = [...rozet];
      if (next.skor >= 2000) {
        allAchievements.push({ id: "altin", ad: "Altın Skor", ikon: "🥇", aciklama: "2000+ skora ulaştın." });
      } else if (next.skor >= 1500) {
        allAchievements.push({ id: "gumus", ad: "Gümüş Skor", ikon: "🥈", aciklama: "1500+ skora ulaştın." });
      } else if (next.skor >= 1000) {
        allAchievements.push({ id: "bronz", ad: "Bronz Skor", ikon: "🥉", aciklama: "1000+ skora ulaştın." });
      }
      set({ ...next, rozetler: allAchievements });
    } else {
      set(next);
    }
  },

  acknowledgeTurnSummary: () => set({ turnSummary: undefined }),
  acknowledgeEvent: () => set({ lastEvent: undefined }),

  reset: () => {
    const s = get();
    set(initialState(s.mod, s.scenarioId));
  },
}));

void scenarioData;
