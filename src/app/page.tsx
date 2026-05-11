import Link from "next/link";
import {
  ArrowRight,
  Leaf,
  Recycle,
  Gamepad2,
  BarChart3,
  FileText,
  Sparkles,
  Target,
  MapPin,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StatCard } from "@/components/shared/StatCard";
import {
  countRows,
  getActiveListingsCount,
  getApprovedMatchesCount,
  getStat,
} from "@/db/queries";
import { formatInt, formatNumber } from "@/lib/utils";

export default async function HomePage() {
  const [raporSayisi, ilanSayisi, eslesmeSayisi, co2Tasarruf] = await Promise.all([
    countRows("karbon_raporlari"),
    getActiveListingsCount(),
    getApprovedMatchesCount(),
    getStat("kumulatif_co2_tasarrufu"),
  ]);

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-50 via-white to-slate-50">
        <div className="relative mx-auto max-w-7xl px-6 pt-20 pb-16 lg:pt-28 lg:pb-24">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <Badge variant="default" className="mb-5">
                <Sparkles className="mr-1 h-3 w-3" />
                Erasmus+ EmpowerED · Manisa OSB
              </Badge>
              <h1 className="text-balance text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
                Karbonu Ölç, Atığı Eşleştir,{" "}
                <span className="bg-gradient-to-r from-brand-600 to-brand-800 bg-clip-text text-transparent">
                  Geleceği Tasarla
                </span>
              </h1>
              <p className="mt-6 max-w-xl text-balance text-lg text-muted-foreground">
                Yeşil dönüşüm için tek noktadan portal: GHG Protocol uyumlu karbon raporu, endüstriyel
                simbiyoz pazaryeri ve sürdürülebilir fabrika simülasyonu — hepsi tamamen lokal.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button size="lg" asChild>
                  <Link href="/karbon/yeni">
                    Hemen Başla — Karbonunu Hesapla
                    <ArrowRight className="ml-1 h-4 w-4" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link href="/oyun">
                    <Gamepad2 className="mr-1 h-4 w-4" />
                    Simülasyonu Oyna
                  </Link>
                </Button>
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  GHG Protocol & ISO 14064-1 Uyumlu
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-blue-500" />
                  Tamamen Lokal
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-amber-500" />
                  CBAM Hazır
                </span>
              </div>
            </div>

            <div className="relative">
              <div className="grid grid-cols-2 gap-4">
                <Card className="rounded-3xl border-brand-200 bg-gradient-to-br from-white to-brand-50/40">
                  <CardContent className="flex flex-col items-start gap-3 p-6">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
                      <FileText className="h-5 w-5" />
                    </div>
                    <p className="text-sm font-medium text-slate-700">
                      14 Bölümlü Kurumsal Karbon Raporu
                    </p>
                    <p className="text-xs text-muted-foreground">GHG Protocol, ISO 14064-1, CBAM</p>
                  </CardContent>
                </Card>
                <Card className="mt-8 rounded-3xl border-amber-200 bg-gradient-to-br from-white to-amber-50/40">
                  <CardContent className="flex flex-col items-start gap-3 p-6">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                      <Recycle className="h-5 w-5" />
                    </div>
                    <p className="text-sm font-medium text-slate-700">
                      Endüstriyel Simbiyoz Pazaryeri
                    </p>
                    <p className="text-xs text-muted-foreground">Atık-ısı-enerji eşleştirmesi</p>
                  </CardContent>
                </Card>
                <Card className="rounded-3xl border-blue-200 bg-gradient-to-br from-white to-blue-50/40">
                  <CardContent className="flex flex-col items-start gap-3 p-6">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
                      <Gamepad2 className="h-5 w-5" />
                    </div>
                    <p className="text-sm font-medium text-slate-700">
                      Eğitici Fabrika Simülasyonu
                    </p>
                    <p className="text-xs text-muted-foreground">3 senaryo + serbest mod</p>
                  </CardContent>
                </Card>
                <Card className="mt-8 rounded-3xl border-violet-200 bg-gradient-to-br from-white to-violet-50/40">
                  <CardContent className="flex flex-col items-start gap-3 p-6">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                      <Target className="h-5 w-5" />
                    </div>
                    <p className="text-sm font-medium text-slate-700">Türkiye 2053 Net Sıfır Yolu</p>
                    <p className="text-xs text-muted-foreground">Sektör kıyas + öneriler</p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">Üç Sekme, Üç Etki</h2>
          <p className="mt-3 text-muted-foreground">
            Her bir modül kendi başına güçlü, birlikte ise dönüştürücü.
          </p>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          <ModuleCard
            href="/karbon"
            icon={Leaf}
            tone="emerald"
            badge={`${raporSayisi} rapor hazırlandı`}
            title="Karbon Asistanı"
            description="Scope 1-2-3 hesabı, sektör kıyaslaması, 14 bölümlü kurumsal PDF raporu. GHG Protocol ve ISO 14064-1 uyumlu, CBAM hazır."
            ctaLabel="Yeni rapor hazırla"
          />
          <ModuleCard
            href="/simbiyoz"
            icon={Recycle}
            tone="amber"
            badge={`${ilanSayisi} aktif ilan`}
            title="Simbiyoz Marketplace"
            description="Atık, atık ısı, yan ürün ve fazla enerji ilanları. Akıllı eşleştirme ile ekonomik fayda ve CO₂ tasarrufu hesabı, harita üzerinde."
            ctaLabel="İlanları keşfet"
          />
          <ModuleCard
            href="/oyun"
            icon={Gamepad2}
            tone="blue"
            badge="3 senaryo + serbest mod"
            title="Fabrika Simülasyonu"
            description="Phaser 3 tabanlı eğitici simülasyon. 18 bina, komşuluk simbiyozu, 15 rastgele olay, SKM haritası. Endüstri 5.0 vizyonunu deneyimle."
            ctaLabel="Oyuna başla"
          />
        </div>
      </section>

      <section className="bg-slate-50/60 py-20">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">Sayılarla YeşilKöprü</h2>
            <p className="mt-3 text-muted-foreground">Lokal veritabanından canlı değerler.</p>
          </div>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              icon={FileText}
              label="Toplam Rapor"
              value={formatInt(raporSayisi)}
              hint="Hazırlanan karbon raporu"
            />
            <StatCard
              icon={Recycle}
              label="Aktif İlan"
              value={formatInt(ilanSayisi)}
              hint="Pazaryerinde yayında"
              tone="warning"
            />
            <StatCard
              icon={MapPin}
              label="Gerçekleşen Eşleşme"
              value={formatInt(eslesmeSayisi)}
              hint="Onaylı simbiyoz anlaşması"
              tone="positive"
            />
            <StatCard
              icon={Leaf}
              label="Tasarruf Edilen CO₂"
              value={`${formatNumber(co2Tasarruf, 2)} ton`}
              hint="Kümülatif eşleşme tasarrufu"
              tone="positive"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">Nasıl Çalışır?</h2>
          <p className="mt-3 text-muted-foreground">Dört adımda kurumsal yeşil dönüşüm.</p>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-4">
          <StepCard
            n={1}
            title="Karbonunu Ölç"
            desc="5 adımlı form ile Scope 1-2-3 hesabı. Sektör ortalamasıyla kıyas."
            icon={BarChart3}
          />
          <StepCard
            n={2}
            title="Atığını İlana Çevir"
            desc="Atık, atık ısı veya yan ürün ilan ver. Harita üzerinde görünür ol."
            icon={Recycle}
          />
          <StepCard
            n={3}
            title="Eşleşmeleri Bul"
            desc="Akıllı algoritma en uygun simbiyoz partnerini bulur. Tasarrufu hesaplar."
            icon={MapPin}
          />
          <StepCard
            n={4}
            title="Geleceği Tasarla"
            desc="Simülasyonda yeşil fabrikanı kur. Senaryoları geç, kavramları öğren."
            icon={Gamepad2}
          />
        </div>
      </section>

      <section className="border-t border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-4xl px-6 text-center">
          <Badge variant="outline" className="mb-3">
            Proje Hakkında
          </Badge>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">EmpowerED Projesi</h2>
          <p className="mt-4 text-balance text-muted-foreground">
            YeşilKöprü Portalı, Erasmus+ KA220-HED <strong>EmpowerED</strong> projesi kapsamında,
            Manisa Celal Bayar Üniversitesi öğrencileri tarafından, Manisa OSB&apos;deki sanayi
            firmalarının yeşil dönüşümünü desteklemek üzere geliştirilmiş açık kaynaklı bir
            prototiptir. Tamamen lokal çalışır, hiçbir cloud servis bağımlılığı yoktur.
          </p>
        </div>
      </section>
    </>
  );
}

function ModuleCard({
  href,
  icon: Icon,
  tone,
  badge,
  title,
  description,
  ctaLabel,
}: {
  href: string;
  icon: typeof Leaf;
  tone: "emerald" | "amber" | "blue";
  badge: string;
  title: string;
  description: string;
  ctaLabel: string;
}) {
  const tones = {
    emerald: "bg-brand-100 text-brand-700",
    amber: "bg-amber-100 text-amber-700",
    blue: "bg-blue-100 text-blue-700",
  } as const;
  return (
    <Link href={href} className="group block">
      <Card className="h-full transition-all group-hover:-translate-y-0.5 group-hover:shadow-md">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${tones[tone]}`}>
              <Icon className="h-5 w-5" />
            </div>
            <Badge variant="secondary">{badge}</Badge>
          </div>
          <CardTitle className="mt-3 text-xl">{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">{description}</p>
          <p className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-brand-700">
            {ctaLabel}
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
          </p>
        </CardContent>
      </Card>
    </Link>
  );
}

function StepCard({
  n,
  title,
  desc,
  icon: Icon,
}: {
  n: number;
  title: string;
  desc: string;
  icon: typeof Leaf;
}) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-sm font-semibold text-white">
            {n}
          </span>
          <Icon className="h-5 w-5 text-slate-400" />
        </div>
        <h3 className="mt-4 text-lg font-semibold text-slate-900">{title}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{desc}</p>
      </CardContent>
    </Card>
  );
}
