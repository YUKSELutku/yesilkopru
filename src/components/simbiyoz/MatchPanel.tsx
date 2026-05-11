"use client";
import { useState } from "react";
import { MapPin, Sparkles, Leaf, Wallet } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/shared/EmptyState";
import { MatchDialog } from "./MatchDialog";
import { formatNumber, formatTRY } from "@/lib/utils";
import type { Ilan } from "@/db/schema";
import type { MatchCandidate } from "@/lib/matching/algorithm";

type SerializableMatch = Omit<MatchCandidate, "ilan" | "firma"> & {
  ilan: Ilan;
  firmaUnvan?: string;
};

export function MatchPanel({
  source,
  candidates,
}: {
  source: Ilan;
  candidates: SerializableMatch[];
}) {
  const [selected, setSelected] = useState<SerializableMatch | null>(null);

  if (candidates.length === 0) {
    return (
      <EmptyState
        icon={Sparkles}
        title="Henüz uygun eşleşme yok"
        description="Komşu firmaların ilanlarını bekleyelim. Yakında yeni eşleşmeler bildirilecek."
      />
    );
  }

  return (
    <>
      <div className="space-y-3">
        {candidates.map((c) => (
          <Card key={c.ilan.id} className="overflow-hidden">
            <CardContent className="p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                  <ScoreRing score={c.uyumSkoru} />
                  <Badge variant={c.affinite === "tam" ? "default" : "outline"}>
                    {c.affinite === "tam" ? "Tam uyum" : "Dolaylı uyum"}
                  </Badge>
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-slate-900">{c.ilan.baslik}</h4>
                  <p className="text-xs text-muted-foreground">{c.firmaUnvan ?? "—"}</p>
                  <div className="mt-2 flex flex-wrap gap-2 text-xs">
                    <Badge variant="secondary">
                      <MapPin className="mr-1 h-3 w-3" />
                      {formatNumber(c.mesafeKm, 1)} km
                    </Badge>
                    <Badge variant="default">
                      <Leaf className="mr-1 h-3 w-3" />
                      {formatNumber(c.savings.netCO2Tasarruf, 2)} t/yıl
                    </Badge>
                    <Badge variant="warning">
                      <Wallet className="mr-1 h-3 w-3" />
                      {formatTRY(c.savings.netEkonomikFayda)}
                    </Badge>
                  </div>
                </div>
                <Button onClick={() => setSelected(c)}>Eşleşmeyi Başlat</Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {selected ? (
        <MatchDialog
          open
          onClose={() => setSelected(null)}
          source={source}
          candidate={selected}
        />
      ) : null}
    </>
  );
}

function ScoreRing({ score }: { score: number }) {
  const pct = Math.min(100, score);
  const radius = 22;
  const circ = 2 * Math.PI * radius;
  const offset = circ * (1 - pct / 100);
  const tone = score >= 75 ? "#10B981" : score >= 50 ? "#F59E0B" : "#94A3B8";
  return (
    <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
      <svg className="absolute" width="56" height="56">
        <circle cx="28" cy="28" r={radius} stroke="#E2E8F0" strokeWidth="4" fill="none" />
        <circle
          cx="28"
          cy="28"
          r={radius}
          stroke={tone}
          strokeWidth="4"
          fill="none"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform="rotate(-90 28 28)"
        />
      </svg>
      <span className="relative text-sm font-bold" style={{ color: tone }}>
        {Math.round(pct)}
      </span>
    </div>
  );
}
