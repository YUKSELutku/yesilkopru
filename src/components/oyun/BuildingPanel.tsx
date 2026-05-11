"use client";
import { useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useGameStore } from "@/store/gameStore";
import { buildingsData } from "@/lib/game/data";

const KATEGORI_LABELS: Record<string, string> = {
  uretim: "Üretim",
  destek: "Destek",
  enerji: "Enerji",
  donusum: "Dönüşüm",
  cevre: "Çevre",
  sosyal: "Sosyal",
};

export function BuildingPanel() {
  const [search, setSearch] = useState("");
  const selectedId = useGameStore((s) => s.selectedBuildingId);
  const setSelected = useGameStore((s) => s.selectBuilding);
  const butce = useGameStore((s) => s.butce);

  const filtered = buildingsData.binalar.filter((b) =>
    !search ||
    b.ad.toLocaleLowerCase("tr").includes(search.toLocaleLowerCase("tr")) ||
    b.kategori.includes(search.toLocaleLowerCase("tr")),
  );

  const grouped = filtered.reduce<Record<string, typeof filtered>>((acc, b) => {
    (acc[b.kategori] ??= []).push(b);
    return acc;
  }, {});

  return (
    <Card className="flex flex-col h-full">
      <div className="border-b border-slate-200 p-3">
        <h3 className="text-sm font-semibold">Binalar</h3>
        <p className="text-[10px] text-muted-foreground">Yerleştir → Grid&apos;te tıkla</p>
        <div className="relative mt-2">
          <Search className="absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <Input
            className="pl-7 text-xs"
            placeholder="Ara..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-2 space-y-3 max-h-[500px]">
        {Object.entries(grouped).map(([kategori, binas]) => (
          <div key={kategori}>
            <p className="px-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              {KATEGORI_LABELS[kategori] ?? kategori}
            </p>
            <div className="mt-1 grid grid-cols-2 gap-1.5">
              {binas.map((b) => {
                const can = butce >= b.maliyet;
                const isSelected = selectedId === b.id;
                return (
                  <Tooltip key={b.id}>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        onClick={() => setSelected(isSelected ? null : b.id)}
                        className={`flex flex-col items-center gap-0.5 rounded-lg border p-2 text-center transition-all ${
                          isSelected
                            ? "border-emerald-500 bg-emerald-50 shadow-sm scale-[1.02]"
                            : can
                              ? "border-slate-200 bg-white hover:border-emerald-200 hover:bg-emerald-50/40"
                              : "border-slate-200 bg-slate-100/50 opacity-50"
                        }`}
                        disabled={!can}
                      >
                        <span className="text-xl">{b.ikon}</span>
                        <span className="text-[10px] font-medium leading-tight">{b.ad}</span>
                        <Badge variant={can ? "secondary" : "outline"} className="text-[9px]">
                          {b.maliyet}₺
                        </Badge>
                      </button>
                    </TooltipTrigger>
                    <TooltipContent className="max-w-xs">
                      <p className="font-semibold">{b.ad}</p>
                      <p className="mt-1 text-[10px] opacity-90">{b.aciklama}</p>
                      <div className="mt-2 grid grid-cols-2 gap-x-2 gap-y-0.5 text-[10px]">
                        <span>Kâr: {b.kar > 0 ? "+" : ""}{b.kar}</span>
                        <span>Emisyon: {b.emisyon > 0 ? "+" : ""}{b.emisyon}</span>
                        <span>Enerji: {b.enerji > 0 ? "+" : ""}{b.enerji}</span>
                        <span>Memnuniyet: {b.memnuniyet > 0 ? "+" : ""}{b.memnuniyet}</span>
                      </div>
                      <p className="mt-2 text-[9px] italic opacity-70">{b.ogretici_not}</p>
                    </TooltipContent>
                  </Tooltip>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
