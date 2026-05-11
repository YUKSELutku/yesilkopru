"use client";
import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Filter, MapPin, Recycle, Search } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EmptyState } from "@/components/shared/EmptyState";
import { haversineKm, formatNumber, formatRelative } from "@/lib/utils";
import type { Ilan, Firma } from "@/db/schema";

const ListingMap = dynamic(
  () => import("./ListingMap").then((m) => m.ListingMap),
  { ssr: false, loading: () => <div className="h-full w-full animate-pulse rounded-2xl bg-slate-100" /> },
);

const TIPLER = [
  { id: "atik", ad: "Atık", renk: "bg-red-500" },
  { id: "yan_urun", ad: "Yan Ürün", renk: "bg-amber-500" },
  { id: "atik_isi", ad: "Atık Isı", renk: "bg-orange-500" },
  { id: "fazla_enerji", ad: "Fazla Enerji", renk: "bg-emerald-500" },
  { id: "ihtiyac", ad: "İhtiyaç", renk: "bg-blue-500" },
];

const TIP_BADGE: Record<string, "default" | "warning" | "info" | "destructive" | "secondary"> = {
  atik: "destructive",
  yan_urun: "warning",
  atik_isi: "warning",
  fazla_enerji: "default",
  ihtiyac: "info",
};

const TIP_AD: Record<string, string> = {
  atik: "Atık",
  yan_urun: "Yan Ürün",
  atik_isi: "Atık Isı",
  fazla_enerji: "Fazla Enerji",
  ihtiyac: "İhtiyaç",
};

const MANISA_OSB = { lat: 38.6191, lng: 27.4289 };

type Row = { ilan: Ilan; firma: Firma | null };

export function SimbiyozClient({ rows }: { rows: Row[] }) {
  const [search, setSearch] = useState("");
  const [activeTipler, setActiveTipler] = useState<Set<string>>(new Set(TIPLER.map((t) => t.id)));
  const [activeSektorler, setActiveSektorler] = useState<Set<string>>(new Set());
  const [maxKm, setMaxKm] = useState(20);
  const [sort, setSort] = useState("yeni");

  const sektorler = useMemo(() => {
    const s = new Set<string>();
    rows.forEach((r) => r.firma?.sektor && s.add(r.firma.sektor));
    return Array.from(s).sort();
  }, [rows]);

  const filtered = useMemo(() => {
    let list = rows
      .map((r) => ({
        ...r,
        mesafe: haversineKm(MANISA_OSB, { lat: r.ilan.lat, lng: r.ilan.lng }),
      }))
      .filter((r) => activeTipler.has(r.ilan.tip))
      .filter((r) => activeSektorler.size === 0 || activeSektorler.has(r.firma?.sektor ?? ""))
      .filter((r) => r.mesafe <= maxKm)
      .filter((r) => {
        if (!search) return true;
        const q = search.toLocaleLowerCase("tr");
        return (
          r.ilan.baslik.toLocaleLowerCase("tr").includes(q) ||
          r.ilan.kategori.toLocaleLowerCase("tr").includes(q) ||
          (r.firma?.unvan ?? "").toLocaleLowerCase("tr").includes(q)
        );
      });
    if (sort === "yeni") list = list.sort((a, b) => b.ilan.yayinTarihi.getTime() - a.ilan.yayinTarihi.getTime());
    if (sort === "yakin") list = list.sort((a, b) => a.mesafe - b.mesafe);
    if (sort === "miktar") list = list.sort((a, b) => b.ilan.miktar - a.ilan.miktar);
    return list;
  }, [rows, activeTipler, activeSektorler, maxKm, search, sort]);

  const aktifSayi = rows.filter((r) => r.ilan.durum === "aktif").length;

  const mapItems = filtered.map((r) => ({
    id: r.ilan.id,
    baslik: r.ilan.baslik,
    tip: r.ilan.tip,
    kategori: r.ilan.kategori,
    miktar: r.ilan.miktar,
    birim: r.ilan.birim,
    lat: r.ilan.lat,
    lng: r.ilan.lng,
    firmaUnvan: r.firma?.unvan,
  }));

  function toggleTip(tip: string) {
    setActiveTipler((s) => {
      const next = new Set(s);
      if (next.has(tip)) next.delete(tip);
      else next.add(tip);
      return next;
    });
  }

  function toggleSektor(sek: string) {
    setActiveSektorler((s) => {
      const next = new Set(s);
      if (next.has(sek)) next.delete(sek);
      else next.add(sek);
      return next;
    });
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <aside className="lg:col-span-3">
        <Card className="sticky top-20">
          <CardContent className="space-y-5 p-5">
            <div>
              <h3 className="flex items-center gap-2 text-sm font-semibold">
                <Filter className="h-4 w-4" /> Filtreler
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                {filtered.length} / {aktifSayi} ilan
              </p>
            </div>

            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-wide text-muted-foreground">Ara</Label>
              <div className="relative">
                <Search className="absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <Input
                  className="pl-7"
                  placeholder="Başlık, kategori, firma..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-wide text-muted-foreground">Tip</Label>
              <div className="space-y-1.5">
                {TIPLER.map((t) => (
                  <Label key={t.id} className="flex cursor-pointer items-center gap-2 text-sm">
                    <Checkbox checked={activeTipler.has(t.id)} onCheckedChange={() => toggleTip(t.id)} />
                    <span className={`h-2 w-2 rounded-full ${t.renk}`} />
                    {t.ad}
                  </Label>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-wide text-muted-foreground">
                Mesafe (OSB merkezinden): {maxKm} km
              </Label>
              <Slider
                value={[maxKm]}
                min={1}
                max={50}
                step={1}
                onValueChange={(v) => setMaxKm(v[0])}
              />
            </div>

            {sektorler.length > 0 ? (
              <div className="space-y-2">
                <Label className="text-xs uppercase tracking-wide text-muted-foreground">Sektör</Label>
                <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                  {sektorler.map((s) => (
                    <Label key={s} className="flex cursor-pointer items-center gap-2 text-xs">
                      <Checkbox
                        checked={activeSektorler.has(s)}
                        onCheckedChange={() => toggleSektor(s)}
                      />
                      {s}
                    </Label>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-wide text-muted-foreground">Sırala</Label>
              <Select value={sort} onValueChange={setSort}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="yeni">En yeni</SelectItem>
                  <SelectItem value="yakin">En yakın</SelectItem>
                  <SelectItem value="miktar">En çok miktar</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      </aside>

      <section className="lg:col-span-5 space-y-4">
        {filtered.length === 0 ? (
          <EmptyState
            icon={Recycle}
            title="Filtreler ile eşleşen ilan yok"
            description="Mesafeyi genişlet veya farklı tip seç."
          />
        ) : (
          filtered.map(({ ilan, firma, mesafe }) => (
            <Link key={ilan.id} href={`/simbiyoz/${ilan.id}`}>
              <Card className="transition-all hover:-translate-y-0.5 hover:shadow-md">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <Badge variant={TIP_BADGE[ilan.tip]}>{TIP_AD[ilan.tip] ?? ilan.tip}</Badge>
                        <Badge variant="outline">{ilan.kategori.replace(/_/g, " ")}</Badge>
                      </div>
                      <h3 className="mt-2 text-base font-semibold text-slate-900">{ilan.baslik}</h3>
                      <p className="text-xs text-muted-foreground">{firma?.unvan ?? "—"}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-slate-900">
                        {formatNumber(ilan.miktar, 0)}
                      </p>
                      <p className="text-xs text-muted-foreground">{ilan.birim}</p>
                    </div>
                  </div>
                  <p className="mt-3 line-clamp-2 text-sm text-slate-700">{ilan.aciklama}</p>
                  <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {formatNumber(mesafe, 1)} km
                    </span>
                    <span>{formatRelative(ilan.yayinTarihi)}</span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))
        )}
      </section>

      <aside className="lg:col-span-4">
        <div className="sticky top-20 h-[calc(100vh-7rem)] min-h-[500px]">
          <ListingMap items={mapItems} />
        </div>
      </aside>
    </div>
  );
}

