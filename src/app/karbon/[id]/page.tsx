import { notFound } from "next/navigation";
import Link from "next/link";
import {
  Download,
  GitCompare,
  Building2,
  TrendingDown,
  TrendingUp,
  Activity,
  AlertTriangle,
  Lightbulb,
  Target,
  CheckCircle2,
} from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { StatCard } from "@/components/shared/StatCard";
import {
  ScopeDonut,
  SourceBars,
  Scope3Radar,
  ComparisonBars,
  LocationVsMarketChart,
} from "@/components/karbon/charts";
import { getRapor } from "@/db/queries";
import { compareToBenchmark } from "@/lib/carbon/benchmark";
import { selectRecommendations } from "@/lib/carbon/recommendations";
import type { EmissionResult } from "@/lib/carbon/types";
import { formatDate, formatNumber, pct } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function RaporDetayPage({ params }: { params: { id: string } }) {
  const data = await getRapor(params.id);
  if (!data) notFound();
  const { rapor, firma } = data;
  const sonuc = rapor.sonuc as EmissionResult;
  const benchmark = compareToBenchmark(rapor.toplamEmisyon, firma?.sektor ?? "Diğer");
  const recs = selectRecommendations(sonuc);

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      <PageHeader
        title={firma?.unvan ?? "Karbon Raporu"}
        description={`Rapor dönemi: ${formatDate(rapor.donemBaslangic, "d MMM yyyy")} — ${formatDate(rapor.donemBitis, "d MMM yyyy")}`}
        breadcrumbs={[
          { href: "/", label: "Anasayfa" },
          { href: "/karbon", label: "Karbon Asistanı" },
          { label: firma?.unvan ?? "Rapor" },
        ]}
        action={
          <>
            <Button variant="outline" asChild>
              <Link href="/karbon/kiyasla">
                <GitCompare className="mr-1 h-4 w-4" />
                Kıyasla
              </Link>
            </Button>
            <Button asChild>
              <a href={`/api/pdf?id=${rapor.id}`} target="_blank">
                <Download className="mr-1 h-4 w-4" />
                PDF İndir
              </a>
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={Activity}
          label="Toplam Emisyon"
          value={`${formatNumber(rapor.toplamEmisyon, 1)} t`}
          hint="tCO₂e — Brüt"
        />
        <StatCard
          icon={Building2}
          label="Scope 1"
          value={`${formatNumber(rapor.scope1Total, 1)}`}
          hint={`%${formatNumber(pct(rapor.scope1Total, rapor.toplamEmisyon), 0)} Doğrudan`}
        />
        <StatCard
          icon={Activity}
          label="Scope 2"
          value={`${formatNumber(rapor.scope2Total, 1)}`}
          hint={`%${formatNumber(pct(rapor.scope2Total, rapor.toplamEmisyon), 0)} Enerji`}
          tone="warning"
        />
        <StatCard
          icon={Activity}
          label="Scope 3"
          value={`${formatNumber(rapor.scope3Total, 1)}`}
          hint={`%${formatNumber(pct(rapor.scope3Total, rapor.toplamEmisyon), 0)} Değer zinciri`}
          tone={benchmark.sapmaYuzde > 0 ? "negative" : "positive"}
        />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Scope Dağılımı</CardTitle>
          </CardHeader>
          <CardContent>
            <ScopeDonut
              s1={rapor.scope1Total}
              s2={rapor.scope2Total}
              s3={rapor.scope3Total}
            />
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Sektör Kıyaslaması</CardTitle>
            <Badge variant={benchmark.sapmaYuzde > 0 ? "destructive" : "default"}>
              {benchmark.sapmaYuzde > 0 ? (
                <TrendingUp className="mr-1 h-3 w-3" />
              ) : (
                <TrendingDown className="mr-1 h-3 w-3" />
              )}
              {benchmark.sapmaYuzde > 0 ? "+" : ""}
              {formatNumber(benchmark.sapmaYuzde, 1)}% sapma
            </Badge>
          </CardHeader>
          <CardContent>
            <ComparisonBars
              data={[
                { name: "Bu rapor", value: rapor.toplamEmisyon, fill: "#10B981" },
                { name: `${firma?.sektor ?? "Sektör"} ort.`, value: benchmark.sektorOrtalama, fill: "#3B82F6" },
                { name: "TR sanayi ort.", value: benchmark.trSanayi, fill: "#94A3B8" },
                { name: "AB ort.", value: benchmark.abOrtalama, fill: "#CBD5E1" },
              ]}
            />
          </CardContent>
        </Card>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="p-5">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">
              Çalışan başına
            </p>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {formatNumber(sonuc.emissionIntensity.perEmployee, 2)}{" "}
              <span className="text-xs font-normal text-muted-foreground">tCO₂e</span>
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">
              Milyon ₺ ciro başına
            </p>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {formatNumber(sonuc.emissionIntensity.perRevenue, 2)}{" "}
              <span className="text-xs font-normal text-muted-foreground">tCO₂e/M₺</span>
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">
              Üretim birimi başına
            </p>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {formatNumber(sonuc.emissionIntensity.perOutput, 4)}{" "}
              <span className="text-xs font-normal text-muted-foreground">
                tCO₂e/{firma?.uretimBirimi?.split("/")[0] ?? "br"}
              </span>
            </p>
          </CardContent>
        </Card>
      </div>

      <Accordion type="multiple" defaultValue={["s1", "s2", "s3", "recs"]} className="mt-10">
        <AccordionItem value="s1">
          <AccordionTrigger className="text-base font-semibold">
            Scope 1 Detayı — Doğrudan Emisyonlar
          </AccordionTrigger>
          <AccordionContent>
            <p className="mb-4 text-sm text-muted-foreground">
              Kuruluşun kontrolündeki kaynaklardan doğrudan salınan sera gazları.
            </p>
            {sonuc.scope1.breakdown.length > 0 ? (
              <SourceBars data={sonuc.scope1.breakdown} />
            ) : (
              <p className="text-sm italic text-muted-foreground">Scope 1 verisi girilmedi.</p>
            )}
            {sonuc.scope1.kategori ? (
              <div className="mt-4 grid gap-3 sm:grid-cols-4">
                <KategoriCard label="Sabit yanma" value={sonuc.scope1.kategori.sabit ?? 0} />
                <KategoriCard label="Hareketli yanma" value={sonuc.scope1.kategori.hareketli ?? 0} />
                <KategoriCard label="Proses" value={sonuc.scope1.kategori.proses ?? 0} />
                <KategoriCard label="Kaçak gazlar" value={sonuc.scope1.kategori.kacak ?? 0} />
              </div>
            ) : null}
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="s2">
          <AccordionTrigger className="text-base font-semibold">
            Scope 2 Detayı — Dolaylı Enerji Emisyonları
          </AccordionTrigger>
          <AccordionContent>
            <p className="mb-4 text-sm text-muted-foreground">
              Satın alınan elektrik, buhar, ısı, soğutmadan kaynaklanan emisyonlar. GHG Protocol
              hem location-based hem market-based yaklaşımı önerir.
            </p>
            <div className="grid gap-6 lg:grid-cols-2">
              <div>
                <LocationVsMarketChart
                  loc={sonuc.scope2.locationBased}
                  market={sonuc.scope2.marketBased}
                />
              </div>
              <div className="space-y-3">
                <div className="rounded-xl border border-slate-200 p-4">
                  <p className="text-xs uppercase text-muted-foreground">Location-based</p>
                  <p className="mt-1 text-xl font-bold">
                    {formatNumber(sonuc.scope2.locationBased, 1)} tCO₂e
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Şebeke ortalaması faktörüne göre hesap
                  </p>
                </div>
                <div className="rounded-xl border border-brand-200 bg-brand-50/40 p-4">
                  <p className="text-xs uppercase text-brand-700">Market-based</p>
                  <p className="mt-1 text-xl font-bold text-brand-900">
                    {formatNumber(sonuc.scope2.marketBased, 1)} tCO₂e
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Sözleşmeli tedariğe göre ({sonuc.scope2.sebeke})
                  </p>
                </div>
              </div>
            </div>
            {sonuc.scope2.breakdown.length > 0 ? (
              <div className="mt-6">
                <SourceBars data={sonuc.scope2.breakdown} />
              </div>
            ) : null}
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="s3">
          <AccordionTrigger className="text-base font-semibold">
            Scope 3 Detayı — Değer Zinciri (15 Kategori)
          </AccordionTrigger>
          <AccordionContent>
            <p className="mb-4 text-sm text-muted-foreground">
              GHG Protocol Scope 3 standardı 15 kategori tanımlar. Bu raporda dahil edilen
              kategoriler aşağıda gösterilmektedir.
            </p>
            <div className="grid gap-6 lg:grid-cols-2">
              <Scope3Radar categories={sonuc.scope3.categories} />
              <div className="space-y-2">
                {sonuc.scope3.categories.map((c) => (
                  <div
                    key={c.id}
                    className={`flex items-center justify-between rounded-lg border p-3 text-sm ${
                      c.included
                        ? "border-brand-200 bg-brand-50/40"
                        : "border-slate-200 bg-slate-50/40 opacity-60"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Badge variant={c.included ? "default" : "outline"}>{c.id}</Badge>
                      <span>{c.name}</span>
                    </div>
                    <span className="font-mono font-semibold">
                      {c.included ? `${formatNumber(c.tCO2e, 1)} t` : "—"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="uncertainty">
          <AccordionTrigger className="text-base font-semibold">
            Belirsizlik Analizi
          </AccordionTrigger>
          <AccordionContent>
            <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-5">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-amber-600" />
                <p className="font-semibold text-amber-900">
                  Belirsizlik bandı: ±{formatNumber(rapor.belirsizlik, 1)}%
                </p>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-3 text-sm">
                <div>
                  <p className="text-xs uppercase text-muted-foreground">Düşük tahmin</p>
                  <p className="text-lg font-bold">
                    {formatNumber(sonuc.uncertainty.low, 1)} tCO₂e
                  </p>
                </div>
                <div>
                  <p className="text-xs uppercase text-muted-foreground">Merkez</p>
                  <p className="text-lg font-bold">{formatNumber(sonuc.uncertainty.medium, 1)} tCO₂e</p>
                </div>
                <div>
                  <p className="text-xs uppercase text-muted-foreground">Yüksek tahmin</p>
                  <p className="text-lg font-bold">{formatNumber(sonuc.uncertainty.high, 1)} tCO₂e</p>
                </div>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="recs">
          <AccordionTrigger className="text-base font-semibold">
            Azaltım Önerileri
          </AccordionTrigger>
          <AccordionContent>
            <p className="mb-4 text-sm text-muted-foreground">
              En yüksek emisyon kaynaklarına bakılarak {recs.length} öneri seçildi.
            </p>
            <div className="grid gap-4 lg:grid-cols-2">
              {recs.map((r) => (
                <div key={r.id} className="rounded-xl border border-slate-200 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <Lightbulb className="h-5 w-5 text-amber-500" />
                      <h4 className="font-semibold text-slate-900">{r.baslik}</h4>
                    </div>
                    <Badge variant="outline">{r.yatirimSeviyesi}</Badge>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">{r.aciklama}</p>
                  <div className="mt-4 flex flex-wrap gap-2 text-xs">
                    <Badge variant="default">-{r.etkiYuzde}% etki</Badge>
                    <Badge variant="secondary">
                      Scope {r.hedefScope === 0 ? "Tüm" : r.hedefScope}
                    </Badge>
                    <Badge variant="secondary">
                      {r.geriOdemeAy === 0 ? "Anında" : `${r.geriOdemeAy} ay geri ödeme`}
                    </Badge>
                    {r.sdg.map((s) => (
                      <Badge key={s} variant="outline">
                        SKM {s}
                      </Badge>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="plan">
          <AccordionTrigger className="text-base font-semibold">
            Eylem Planı (Yol Haritası)
          </AccordionTrigger>
          <AccordionContent>
            <div className="grid gap-4 md:grid-cols-3">
              <PlanColumn
                title="Kısa vade (0-6 ay)"
                icon={CheckCircle2}
                items={recs.filter((r) => r.vade === "kisa")}
              />
              <PlanColumn
                title="Orta vade (6-24 ay)"
                icon={Target}
                items={recs.filter((r) => r.vade === "orta")}
              />
              <PlanColumn
                title="Uzun vade (2-5 yıl)"
                icon={TrendingDown}
                items={recs.filter((r) => r.vade === "uzun")}
              />
            </div>
            <div className="mt-6 rounded-xl border border-brand-200 bg-brand-50/40 p-5 text-sm">
              <p className="font-semibold text-brand-900">SBTi Yol Haritası Referansı</p>
              <p className="mt-2 text-brand-800">
                Türkiye Net Sıfır 2053 hedefiyle uyumlu olarak, 1.5°C senaryosu altında yıllık
                ortalama %4.2 mutlak emisyon azaltımı önerilir. Mevcut emisyon seviyenizden 30 yıl
                içinde net sıfıra ulaşabilmek için Bilim Bazlı Hedefler Girişimi&apos;ne (SBTi) başvurabilirsiniz.
              </p>
            </div>
          </AccordionContent>
        </AccordionItem>

        {rapor.notlar ? (
          <AccordionItem value="notlar">
            <AccordionTrigger className="text-base font-semibold">Notlar</AccordionTrigger>
            <AccordionContent>
              <p className="whitespace-pre-wrap text-sm text-slate-700">{rapor.notlar}</p>
            </AccordionContent>
          </AccordionItem>
        ) : null}
      </Accordion>

      <div className="mt-10 grid gap-4 rounded-2xl border border-slate-200 bg-slate-50/40 p-6 text-xs text-muted-foreground sm:grid-cols-3">
        <div>
          <p className="font-semibold text-slate-700">Metodoloji</p>
          <p>GHG Protocol Corporate Standard, ISO 14064-1:2018</p>
        </div>
        <div>
          <p className="font-semibold text-slate-700">Faktör Kaynakları</p>
          <p>DEFRA 2024, IPCC AR6, Türkiye Ulusal Sera Gazı Envanteri, IEA</p>
        </div>
        <div>
          <p className="font-semibold text-slate-700">Rapor No</p>
          <p className="font-mono">{rapor.id}</p>
        </div>
      </div>
    </div>
  );
}

function KategoriCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-slate-200 p-3">
      <p className="text-xs uppercase text-muted-foreground">{label}</p>
      <p className="mt-1 text-base font-bold">{formatNumber(value, 1)}</p>
      <p className="text-[10px] text-muted-foreground">tCO₂e</p>
    </div>
  );
}

function PlanColumn({
  title,
  icon: Icon,
  items,
}: {
  title: string;
  icon: typeof CheckCircle2;
  items: { id: string; baslik: string; etkiYuzde: number }[];
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <h4 className="flex items-center gap-2 font-semibold text-slate-900">
        <Icon className="h-4 w-4 text-brand-600" />
        {title}
      </h4>
      <ul className="mt-3 space-y-2 text-sm">
        {items.length === 0 ? (
          <li className="italic text-muted-foreground">Bu vadede öneri yok.</li>
        ) : (
          items.map((r) => (
            <li key={r.id} className="flex items-start justify-between gap-2 border-b border-slate-100 pb-2 last:border-0">
              <span>{r.baslik}</span>
              <Badge variant="default" className="shrink-0">
                -{r.etkiYuzde}%
              </Badge>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
