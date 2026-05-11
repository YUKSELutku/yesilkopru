"use client";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { ArrowRight, CheckCircle2, Leaf, Truck, Wallet, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { approveMatch } from "@/app/simbiyoz/actions";
import { formatNumber, formatTRY } from "@/lib/utils";
import type { Ilan } from "@/db/schema";

type Props = {
  open: boolean;
  onClose: () => void;
  source: Ilan;
  candidate: {
    ilan: Ilan;
    firmaUnvan?: string;
    uyumSkoru: number;
    mesafeKm: number;
    savings: {
      yillikTonajTahmin: number;
      mevcutBertarafCO2: number;
      lojistikCO2: number;
      netCO2Tasarruf: number;
      mevcutBertarafMaliyet: number;
      lojistikMaliyet: number;
      netEkonomikFayda: number;
    };
  };
};

export function MatchDialog({ open, onClose, source, candidate }: Props) {
  const [pending, startTransition] = useTransition();
  const [confirmed, setConfirmed] = useState(false);

  function approve() {
    startTransition(async () => {
      try {
        const res = await approveMatch(source.id, candidate.ilan.id);
        toast.success(
          `Eşleşme onaylandı! ${formatNumber(res.co2, 2)} ton CO₂e tasarruf, ${formatTRY(res.fayda)} ekonomik fayda.`,
        );
        setConfirmed(true);
        setTimeout(() => {
          onClose();
        }, 1500);
      } catch (e) {
        toast.error("Eşleşme onaylanamadı: " + (e instanceof Error ? e.message : String(e)));
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Eşleşmeyi Onayla</DialogTitle>
          <DialogDescription>
            Bu eşleşmeyi onayladığında her iki ilan da kapanır ve simbiyoz envanterine eklenir.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr,auto,1fr] sm:items-center">
            <Card className="p-4">
              <Badge variant="secondary">VEREN</Badge>
              <p className="mt-2 text-sm font-semibold">{source.baslik}</p>
              <p className="text-xs text-muted-foreground">
                {formatNumber(source.miktar, 0)} {source.birim}
              </p>
            </Card>
            <ArrowRight className="hidden h-6 w-6 text-brand-600 sm:block" />
            <Card className="p-4">
              <Badge variant="info">ALAN</Badge>
              <p className="mt-2 text-sm font-semibold">{candidate.ilan.baslik}</p>
              <p className="text-xs text-muted-foreground">{candidate.firmaUnvan ?? "—"}</p>
            </Card>
          </div>

          <Card className="bg-slate-50 p-4">
            <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Tasarruf Hesabı (Yıllık)
            </h4>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div className="flex items-center gap-3">
                <Leaf className="h-8 w-8 text-emerald-500" />
                <div>
                  <p className="text-2xl font-bold text-emerald-700">
                    {formatNumber(candidate.savings.netCO2Tasarruf, 2)}
                  </p>
                  <p className="text-xs text-muted-foreground">ton CO₂e tasarruf</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Wallet className="h-8 w-8 text-amber-500" />
                <div>
                  <p className="text-2xl font-bold text-amber-700">
                    {formatTRY(candidate.savings.netEkonomikFayda)}
                  </p>
                  <p className="text-xs text-muted-foreground">ekonomik fayda</p>
                </div>
              </div>
            </div>

            <div className="mt-4 space-y-1 text-xs text-muted-foreground">
              <Row label="Yıllık tahmini tonaj" value={`${formatNumber(candidate.savings.yillikTonajTahmin, 1)} ton`} />
              <Row label="Mevcut bertaraf emisyonu" value={`${formatNumber(candidate.savings.mevcutBertarafCO2, 2)} tCO₂e`} />
              <Row
                label="Lojistik emisyonu (–)"
                value={`${formatNumber(candidate.savings.lojistikCO2, 2)} tCO₂e`}
              />
              <Row
                label="Mesafe"
                value={`${formatNumber(candidate.mesafeKm, 1)} km`}
                icon={<Truck className="h-3 w-3" />}
              />
              <Row label="Mevcut bertaraf maliyeti" value={formatTRY(candidate.savings.mevcutBertarafMaliyet)} />
              <Row label="Lojistik maliyeti (–)" value={formatTRY(candidate.savings.lojistikMaliyet)} />
            </div>
          </Card>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={pending}>
            Vazgeç
          </Button>
          <Button onClick={approve} disabled={pending || confirmed}>
            {pending ? (
              <Loader2 className="mr-1 h-4 w-4 animate-spin" />
            ) : confirmed ? (
              <CheckCircle2 className="mr-1 h-4 w-4" />
            ) : null}
            Eşleşmeyi Onayla
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Row({ label, value, icon }: { label: string; value: string; icon?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between">
      <span className="flex items-center gap-1">
        {icon}
        {label}
      </span>
      <span className="font-mono text-slate-700">{value}</span>
    </div>
  );
}
