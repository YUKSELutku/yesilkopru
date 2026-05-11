"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Trophy, RefreshCw, ListChecks, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useGameStore } from "@/store/gameStore";
import { saveGameScore } from "@/app/oyun/actions";
import { sdgData, getBuilding } from "@/lib/game/data";
import { formatInt, formatNumber } from "@/lib/utils";

export function EndGameModal() {
  const router = useRouter();
  const gameOver = useGameStore((s) => s.gameOver);
  const skor = useGameStore((s) => s.skor);
  const kar = useGameStore((s) => s.kar);
  const emisyon = useGameStore((s) => s.emisyonToplam);
  const memnuniyet = useGameStore((s) => s.memnuniyet);
  const placed = useGameStore((s) => s.placed);
  const tur = useGameStore((s) => s.tur);
  const mod = useGameStore((s) => s.mod);
  const scenarioId = useGameStore((s) => s.scenarioId);
  const rozetler = useGameStore((s) => s.rozetler);
  const reset = useGameStore((s) => s.reset);

  const [name, setName] = useState("");
  const [saved, setSaved] = useState(false);
  const [pending, startTransition] = useTransition();

  if (!gameOver) return null;

  const seviye =
    skor >= 2000 ? "Altın" : skor >= 1500 ? "Gümüş" : skor >= 1000 ? "Bronz" : "Geliştir";
  const seviyeRenk =
    skor >= 2000 ? "text-amber-500" : skor >= 1500 ? "text-slate-400" : skor >= 1000 ? "text-amber-700" : "text-slate-500";

  const sdgCounts = new Map<number, number>();
  for (const p of placed) {
    const b = getBuilding(p.binaId);
    b?.sdg.forEach((s) => sdgCounts.set(s, (sdgCounts.get(s) ?? 0) + 1));
  }
  const sdgList = sdgData.sdg.filter((s) => sdgCounts.has(s.no));

  function save() {
    if (!name.trim()) {
      toast.error("Liderlik tablosuna eklemek için adınızı girin");
      return;
    }
    startTransition(async () => {
      await saveGameScore({
        oyuncuAdi: name.trim(),
        mod: scenarioId ?? mod,
        skor,
        tur,
        toplamEmisyon: emisyon,
        toplamKar: kar,
        memnuniyet,
        rozetler,
      });
      setSaved(true);
      toast.success("Liderlik tablosuna eklendi!");
    });
  }

  function strategicAdvice() {
    const tips: string[] = [];
    const yesilSayi = placed.filter((p) => {
      const b = getBuilding(p.binaId);
      return b && (b.kategori === "enerji" || b.kategori === "donusum");
    }).length;
    if (yesilSayi < 3)
      tips.push("Erken güneş/rüzgar yatırımı yapsaydın Scope 2 emisyonunu sıfırlardın.");
    if (emisyon > 1500)
      tips.push("Geleneksel üretim hattı yerine Temiz Üretim Hattı tercih etseydin, emisyon yarıya inerdi.");
    const simbiyozAdj = placed.some((p) => p.binaId === "simbiyoz_isi");
    if (!simbiyozAdj)
      tips.push("Atık Isı Değiştirici binasını üretim hattı yanına koyarak Endüstriyel Simbiyoz bonusunu kazanabilirdin.");
    if (memnuniyet < 60)
      tips.push("Eğitim merkezi ve yemekhane çalışan memnuniyetini artırır, üretim verimliliği yükselir.");
    if (tips.length === 0)
      tips.push("Harika strateji! Çok dengeli bir fabrika kurdun. Bu performansla SBTi 1.5°C senaryosuna uyumlu sayılırsın.");
    return tips;
  }

  return (
    <Dialog open onOpenChange={() => {}}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Trophy className={`h-6 w-6 ${seviyeRenk}`} />
            Oyun Bitti
          </DialogTitle>
          <DialogDescription>30 turluk yolculuk sona erdi. İşte sonuçların.</DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          <Card className="border-emerald-200 bg-gradient-to-br from-emerald-50 to-emerald-100/40">
            <CardContent className="flex flex-col items-center py-6 text-center">
              <p className="text-xs uppercase tracking-widest text-emerald-700">Skor</p>
              <p className="text-5xl font-bold text-emerald-900">{formatInt(skor)}</p>
              <p className={`mt-1 text-sm font-semibold ${seviyeRenk}`}>{seviye} Seviye</p>
            </CardContent>
          </Card>

          <div className="grid grid-cols-3 gap-2 text-xs">
            <div className="rounded-lg border p-3 text-center">
              <p className="text-muted-foreground">Kâr</p>
              <p className="font-bold">{formatInt(kar)} ₺</p>
            </div>
            <div className="rounded-lg border p-3 text-center">
              <p className="text-muted-foreground">Toplam Emisyon</p>
              <p className="font-bold">{formatNumber(emisyon, 0)} t</p>
            </div>
            <div className="rounded-lg border p-3 text-center">
              <p className="text-muted-foreground">Memnuniyet</p>
              <p className="font-bold">{memnuniyet}/100</p>
            </div>
          </div>

          {rozetler.length > 0 ? (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Kazanılan Rozetler
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {rozetler.map((r) => (
                  <Badge key={r.id} variant="default" className="px-3 py-1.5">
                    <span className="mr-1 text-base">{r.ikon}</span>
                    {r.ad}
                  </Badge>
                ))}
              </div>
            </div>
          ) : null}

          {sdgList.length > 0 ? (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Katkı Sağladığın SKM Hedefleri
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {sdgList.map((s) => (
                  <span
                    key={s.no}
                    className="flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-medium text-white"
                    style={{ background: s.renk }}
                  >
                    <span>{s.ikon}</span>
                    <span>SKM {s.no}: {s.ad}</span>
                  </span>
                ))}
              </div>
            </div>
          ) : null}

          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Strateji Önerileri
            </p>
            <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
              {strategicAdvice().map((t, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-emerald-600" />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </div>

          {!saved ? (
            <div className="rounded-xl border border-brand-200 bg-brand-50/40 p-4">
              <p className="text-sm font-semibold">Liderlik Tablosuna Ekle</p>
              <div className="mt-2 flex gap-2">
                <Input
                  placeholder="Adın..."
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="bg-white"
                />
                <Button onClick={save} disabled={pending}>
                  {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Kaydet"}
                </Button>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-center text-sm text-emerald-800">
              Skor liderlik tablosuna eklendi ✓
            </div>
          )}
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button variant="outline" onClick={() => router.push("/oyun/liderlik")}>
            <ListChecks className="mr-1 h-4 w-4" />
            Liderlik Tablosu
          </Button>
          <Button onClick={() => reset()}>
            <RefreshCw className="mr-1 h-4 w-4" />
            Tekrar Oyna
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
