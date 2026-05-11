"use client";
import { useGameStore } from "@/store/gameStore";
import { getBuilding } from "@/lib/game/data";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

const CELL_SIZE = 56;

export function GameGrid() {
  const grid = useGameStore((s) => s.grid);
  const placed = useGameStore((s) => s.placed);
  const selectedBuildingId = useGameStore((s) => s.selectedBuildingId);
  const placeBuilding = useGameStore((s) => s.placeBuilding);
  const removeBuilding = useGameStore((s) => s.removeBuilding);
  const butce = useGameStore((s) => s.butce);

  const selectedB = selectedBuildingId ? getBuilding(selectedBuildingId) : null;
  const canAfford = selectedB ? butce >= selectedB.maliyet : false;

  const engellerMap = new Map<string, (typeof grid.engeller)[0]>();
  grid.engeller.forEach((e) => engellerMap.set(`${e.x},${e.y}`, e));

  const placedMap = new Map<string, (typeof placed)[0]>();
  placed.forEach((p) => placedMap.set(`${p.x},${p.y}`, p));

  return (
    <div
      className="relative inline-block rounded-2xl border-2 border-emerald-700/20 bg-gradient-to-br from-emerald-50 to-green-100 p-4 shadow-inner"
      style={{ touchAction: "none" }}
    >
      <div
        className="grid gap-0.5"
        style={{
          gridTemplateColumns: `repeat(${grid.w}, ${CELL_SIZE}px)`,
          gridTemplateRows: `repeat(${grid.h}, ${CELL_SIZE}px)`,
        }}
      >
        {Array.from({ length: grid.h }).map((_, y) =>
          Array.from({ length: grid.w }).map((__, x) => {
            const engel = engellerMap.get(`${x},${y}`);
            const p = placedMap.get(`${x},${y}`);
            const isInteractive = !engel && !p && selectedBuildingId && canAfford;

            let bg = "bg-emerald-100/60";
            let content: React.ReactNode = null;
            let title = "";
            if (engel) {
              if (engel.t === "su") bg = "bg-blue-300/70";
              else if (engel.t === "orman") bg = "bg-emerald-700/70";
              else if (engel.t === "yol") bg = "bg-slate-300/70";
              content = (
                <span className="text-lg opacity-60">
                  {engel.t === "su" ? "💧" : engel.t === "orman" ? "🌲" : "🛣️"}
                </span>
              );
            } else if (p) {
              const b = getBuilding(p.binaId);
              if (b) {
                bg = "bg-white shadow-sm ring-2 ring-emerald-200";
                content = (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        className="flex h-full w-full items-center justify-center text-2xl transition-transform hover:scale-110"
                        onClick={() => removeBuilding(p.uid)}
                        title="Kaldır (%50 iade)"
                      >
                        {b.ikon}
                      </button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="font-semibold">{b.ad}</p>
                      <p className="text-[10px] opacity-80">Kaldırmak için tıkla</p>
                    </TooltipContent>
                  </Tooltip>
                );
                title = b.ad;
              }
            } else if (isInteractive) {
              bg = "bg-emerald-200/60 hover:bg-emerald-300/80 cursor-pointer";
              content = (
                <span className="opacity-0 hover:opacity-50 transition-opacity text-2xl">
                  {selectedB?.ikon}
                </span>
              );
            } else if (selectedBuildingId && !canAfford && !engel && !p) {
              bg = "bg-red-50/40";
            }

            return (
              <button
                key={`${x},${y}`}
                type="button"
                disabled={!isInteractive}
                className={`relative flex items-center justify-center rounded-md transition-colors ${bg}`}
                style={{ width: CELL_SIZE, height: CELL_SIZE }}
                onClick={() => isInteractive && placeBuilding(x, y)}
                title={title}
              >
                {content}
              </button>
            );
          }),
        )}
      </div>
      {selectedB && !canAfford ? (
        <div className="absolute inset-x-4 -bottom-4 mx-auto w-fit rounded-full bg-red-100 px-3 py-1 text-xs font-medium text-red-800 shadow">
          Bütçe yetersiz ({selectedB.ad} için {selectedB.maliyet}₺ gerekli)
        </div>
      ) : null}
    </div>
  );
}
