import { haversineKm } from "@/lib/utils";
import { categoryAffinity, tipCanPair } from "./compatibility";
import { calculateSavings, type SavingsResult } from "./savings";
import type { Ilan, Firma } from "@/db/schema";

export type MatchCandidate = {
  ilan: Ilan;
  firma: Firma | null;
  uyumSkoru: number;
  mesafeKm: number;
  affinite: "tam" | "dolayli";
  savings: SavingsResult;
};

export function findMatches(
  source: Ilan,
  pool: { ilan: Ilan; firma: Firma | null }[],
  limit = 10,
): MatchCandidate[] {
  const candidates: MatchCandidate[] = [];

  for (const cand of pool) {
    if (cand.ilan.id === source.id) continue;
    if (cand.ilan.durum !== "aktif") continue;
    if (!tipCanPair(source.tip, cand.ilan.tip)) continue;

    const affinite =
      source.tip === "ihtiyac"
        ? categoryAffinity(cand.ilan.kategori, source.kategori)
        : categoryAffinity(source.kategori, cand.ilan.kategori);
    if (affinite === "yok") continue;

    const mesafeKm = haversineKm(
      { lat: source.lat, lng: source.lng },
      { lat: cand.ilan.lat, lng: cand.ilan.lng },
    );

    const kategoriPuani = affinite === "tam" ? 50 : 25;
    const mesafePuani = Math.max(0, 30 - mesafeKm * 1.5);
    const ihtiyac = source.tip === "ihtiyac" ? source : cand.ilan;
    const arz = source.tip === "ihtiyac" ? cand.ilan : source;
    const oran = arz.miktar > 0 ? Math.min(1, ihtiyac.miktar / arz.miktar) : 0;
    const miktarPuani = oran * 20;

    const uyumSkoru = Math.min(100, kategoriPuani + mesafePuani + miktarPuani);

    const savings = calculateSavings(
      source.tip === "ihtiyac" ? cand.ilan : source,
      source.tip === "ihtiyac" ? source : cand.ilan,
      mesafeKm,
    );

    candidates.push({
      ilan: cand.ilan,
      firma: cand.firma,
      uyumSkoru,
      mesafeKm,
      affinite,
      savings,
    });
  }

  candidates.sort((a, b) => b.uyumSkoru - a.uyumSkoru);
  return candidates.slice(0, limit);
}
