"use client";
import { useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, RefreshCw, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useGameStore } from "@/store/gameStore";
import { GameGrid } from "./GameGrid";
import { HudOverlay } from "./HudOverlay";
import { BuildingPanel } from "./BuildingPanel";
import { EventDialog } from "./EventDialog";
import { TurnSummary } from "./TurnSummary";
import { EndGameModal } from "./EndGameModal";
import { TutorialOverlay } from "./TutorialOverlay";
import { getScenario } from "@/lib/game/data";

export function GameClient({ mod }: { mod: string }) {
  const init = useGameStore((s) => s.init);
  const reset = useGameStore((s) => s.reset);

  useEffect(() => {
    const isScenario = mod.startsWith("senaryo_");
    init(isScenario ? "senaryo" : mod, isScenario ? mod : undefined);
  }, [mod, init]);

  const senaryo = mod.startsWith("senaryo_") ? getScenario(mod) : null;

  return (
    <div className="mx-auto max-w-7xl px-6 py-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/oyun">
              <ArrowLeft className="mr-1 h-4 w-4" />
              Modlara dön
            </Link>
          </Button>
          {senaryo ? (
            <Badge variant="warning" className="text-sm">
              {senaryo.rozet.ikon} {senaryo.ad}
            </Badge>
          ) : (
            <Badge variant="default">{mod === "egitim" ? "Eğitim Modu" : "Serbest Oyun"}</Badge>
          )}
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href="/oyun/sozluk">
              <BookOpen className="mr-1 h-4 w-4" />
              Sözlük
            </Link>
          </Button>
          <Button variant="outline" size="sm" onClick={() => reset()}>
            <RefreshCw className="mr-1 h-4 w-4" />
            Sıfırla
          </Button>
        </div>
      </div>

      {senaryo ? (
        <Card className="mb-4 border-amber-200 bg-amber-50/40">
          <CardContent className="p-4 text-sm">
            <p className="text-amber-900">
              <strong>Senaryo:</strong> {senaryo.uzun}
            </p>
            <p className="mt-2 text-xs text-amber-800">
              <strong>Hedefler:</strong>{" "}
              {Object.entries(senaryo.hedefler)
                .map(([k, v]) => `${k}: ${v}`)
                .join(" · ")}
            </p>
          </CardContent>
        </Card>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-[1fr,280px]">
        <div className="space-y-4">
          <div className="overflow-x-auto">
            <GameGrid />
          </div>
          <HudOverlay />
        </div>
        <div>
          <BuildingPanel />
        </div>
      </div>

      <EventDialog />
      <TurnSummary />
      <EndGameModal />
      {mod === "egitim" ? <TutorialOverlay /> : null}
    </div>
  );
}
