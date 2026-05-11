"use client";
import { Wallet, Activity, Zap, Smile, Trophy, Clock, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useGameStore } from "@/store/gameStore";
import { formatInt, formatNumber } from "@/lib/utils";

export function HudOverlay() {
  const butce = useGameStore((s) => s.butce);
  const tur = useGameStore((s) => s.tur);
  const hedefTur = useGameStore((s) => s.hedefTur);
  const emisyonTur = useGameStore((s) => s.emisyonTur);
  const enerji = useGameStore((s) => s.enerji);
  const memnuniyet = useGameStore((s) => s.memnuniyet);
  const skor = useGameStore((s) => s.skor);
  const gameOver = useGameStore((s) => s.gameOver);
  const endTurn = useGameStore((s) => s.endTurn);

  const turProgress = (tur / hedefTur) * 100;

  return (
    <Card className="border-emerald-200">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Clock className="h-3.5 w-3.5" />
            Tur {tur}/{hedefTur}
          </div>
          <div className="flex items-center gap-1 text-sm font-bold text-emerald-700">
            <Trophy className="h-4 w-4" />
            {formatInt(skor)}
          </div>
        </div>
        <Progress value={turProgress} className="mt-2" />

        <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
          <HudStat icon={Wallet} label="Bütçe" value={`${formatInt(butce)} ₺`} tone="default" />
          <HudStat
            icon={Activity}
            label="Emisyon/tur"
            value={`${formatNumber(emisyonTur, 0)} t`}
            tone={emisyonTur > 60 ? "red" : emisyonTur < 20 ? "green" : "amber"}
          />
          <HudStat
            icon={Zap}
            label="Enerji"
            value={formatInt(enerji)}
            tone={enerji < 0 ? "red" : "green"}
          />
          <HudStat
            icon={Smile}
            label="Memnuniyet"
            value={`${memnuniyet}/100`}
            tone={memnuniyet < 30 ? "red" : memnuniyet > 70 ? "green" : "amber"}
          />
        </div>

        <Button
          className="mt-4 w-full"
          onClick={endTurn}
          disabled={gameOver}
        >
          Turu Bitir
          <ChevronRight className="ml-1 h-4 w-4" />
        </Button>
      </CardContent>
    </Card>
  );
}

function HudStat({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: typeof Wallet;
  label: string;
  value: string;
  tone: "default" | "red" | "green" | "amber";
}) {
  const tones = {
    default: "border-slate-200 bg-slate-50/40 text-slate-700",
    red: "border-red-200 bg-red-50/40 text-red-700",
    green: "border-emerald-200 bg-emerald-50/40 text-emerald-700",
    amber: "border-amber-200 bg-amber-50/40 text-amber-700",
  };
  return (
    <div className={`flex items-center gap-2 rounded-lg border p-2 ${tones[tone]}`}>
      <Icon className="h-4 w-4" />
      <div>
        <p className="text-[10px] uppercase opacity-80">{label}</p>
        <p className="font-bold">{value}</p>
      </div>
    </div>
  );
}
