import buildingsJson from "../../../public/seed/building-types.json";
import scenariosJson from "../../../public/seed/game-scenarios.json";
import sdgJson from "../../../public/seed/sdg-mapping.json";
import type { BuildingsData, ScenarioFile } from "./types";

export const buildingsData = buildingsJson as unknown as BuildingsData;
export const scenarioData = scenariosJson as unknown as ScenarioFile;
export const sdgData = sdgJson as {
  sdg: { no: number; ad: string; renk: string; ikon: string }[];
  bina_skm_haritasi: Record<string, number[]>;
};

export function getBuilding(id: string) {
  return buildingsData.binalar.find((b) => b.id === id);
}

export function getScenario(id: string) {
  return scenarioData.senaryolar.find((s) => s.id === id);
}
