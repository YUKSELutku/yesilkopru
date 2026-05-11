"use client";
import { Lightbulb, TrendingUp, TrendingDown, Smile, Activity, Zap, Wallet } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useGameStore } from "@/store/gameStore";
import { formatInt } from "@/lib/utils";

export function TurnSummary() {
  const summary = useGameStore((s) => s.turnSummary);
  const event = useGameStore((s) => s.lastEvent);
  const ack = useGameStore((s) => s.acknowledgeTurnSummary);
  const ackEv = useGameStore((s) => s.acknowledgeEvent);
  const gameOver = useGameStore((s) => s.gameOver);

  if (!summary || gameOver || event) return null;

  return (
    <Dialog open onOpenChange={() => ack()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Tur {summary.turn} Sonuçları</DialogTitle>
          <DialogDescription>Bu turda fabrikan şu performansı gösterdi.</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-2">
          <StatRow icon={Wallet} label="Net" value={`${summary.net > 0 ? "+" : ""}${formatInt(summary.net)} ₺`} tone={summary.net >= 0 ? "green" : "red"} />
          <StatRow icon={Activity} label="Emisyon" value={`${formatInt(summary.emisyon)} t`} tone={summary.emisyon < 30 ? "green" : "red"} />
          <StatRow icon={Zap} label="Enerji" value={formatInt(summary.enerji)} tone={summary.enerji >= 0 ? "green" : "red"} />
          <StatRow icon={Smile} label="Memnuniyet" value={`${summary.memnuniyet}/100`} tone={summary.memnuniyet >= 50 ? "green" : "amber"} />
        </div>
        <div className="rounded-xl border border-blue-200 bg-blue-50/40 p-3">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-blue-900">
            <Lightbulb className="h-3.5 w-3.5" />
            Bu Turda Öğrendin
          </p>
          <p className="mt-1 text-xs text-blue-800">{summary.ogrendin}</p>
        </div>
        <DialogFooter>
          <Button onClick={() => { ack(); ackEv(); }}>Devam</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function StatRow({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: typeof Wallet;
  label: string;
  value: string;
  tone: "green" | "red" | "amber";
}) {
  const tones = {
    green: "border-emerald-200 bg-emerald-50/40 text-emerald-700",
    red: "border-red-200 bg-red-50/40 text-red-700",
    amber: "border-amber-200 bg-amber-50/40 text-amber-700",
  };
  const TrendIcon = tone === "green" ? TrendingUp : tone === "red" ? TrendingDown : Activity;
  return (
    <div className={`flex items-center gap-2 rounded-lg border p-2 text-xs ${tones[tone]}`}>
      <Icon className="h-4 w-4" />
      <div className="flex-1">
        <p className="text-[10px] uppercase opacity-80">{label}</p>
        <p className="font-bold">{value}</p>
      </div>
      <TrendIcon className="h-3 w-3 opacity-60" />
    </div>
  );
}
