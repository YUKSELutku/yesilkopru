"use client";
import { Sparkles, GraduationCap } from "lucide-react";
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

export function EventDialog() {
  const event = useGameStore((s) => s.lastEvent);
  const ack = useGameStore((s) => s.acknowledgeEvent);
  const gameOver = useGameStore((s) => s.gameOver);

  if (!event || gameOver) return null;

  return (
    <Dialog open onOpenChange={() => ack()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <Sparkles className="h-5 w-5" />
            </span>
            <div>
              <DialogTitle>Rastgele Olay</DialogTitle>
              <DialogDescription className="text-xs">Bu tur özel bir gelişme oldu.</DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div>
          <h3 className="text-lg font-bold text-slate-900">{event.baslik}</h3>
          <p className="mt-2 text-sm text-slate-700">{event.aciklama}</p>
        </div>

        <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-3">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-900">
            <GraduationCap className="h-3.5 w-3.5" />
            Öğrendin
          </p>
          <p className="mt-1 text-xs text-emerald-800">{event.ogrendin}</p>
        </div>

        <DialogFooter>
          <Button onClick={() => ack()}>Anladım</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
