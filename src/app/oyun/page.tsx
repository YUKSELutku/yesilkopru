import Link from "next/link";
import { Gamepad2, GraduationCap, Trophy, BookOpen, Sparkles, ArrowRight, Leaf } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { scenarioData } from "@/lib/game/data";

export default function OyunHomePage() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      <PageHeader
        title="Sürdürülebilir Fabrika Simülasyonu"
        description="Endüstri 5.0 vizyonunu deneyimle. 18 bina, 3 senaryo, 15 olay ve zengin öğretici içerik."
        breadcrumbs={[{ href: "/", label: "Anasayfa" }, { label: "Oyun" }]}
        action={
          <>
            <Button variant="outline" asChild>
              <Link href="/oyun/sozluk">
                <BookOpen className="mr-1 h-4 w-4" />
                Sözlük
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/oyun/liderlik">
                <Trophy className="mr-1 h-4 w-4" />
                Liderlik
              </Link>
            </Button>
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="border-blue-200 bg-gradient-to-br from-white to-blue-50/40">
          <CardHeader>
            <div className="flex items-center gap-2">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
                <GraduationCap className="h-5 w-5" />
              </span>
              <Badge variant="info">Yeni Başlayanlar</Badge>
            </div>
            <CardTitle className="mt-3">Eğitim Modu</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              8 aşamalı interaktif rehberli tutorial. Sürdürülebilirlik kavramlarını oyun içinde
              keşfet — Scope emisyonları, yenilenebilir enerji, endüstriyel simbiyoz, döngüsel
              ekonomi.
            </p>
            <Button asChild>
              <Link href="/oyun/oyna/egitim">
                Başla
                <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="border-amber-200 bg-gradient-to-br from-white to-amber-50/40">
          <CardHeader>
            <div className="flex items-center gap-2">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                <Sparkles className="h-5 w-5" />
              </span>
              <Badge variant="warning">Senaryo</Badge>
            </div>
            <CardTitle className="mt-3">Senaryo Modu</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">
              3 gerçek vaka senaryosu. Her birinin kendine özgü hedefleri ve rozetleri var.
            </p>
            <div className="space-y-2">
              {scenarioData.senaryolar.map((s) => (
                <Link key={s.id} href={`/oyun/oyna/${s.id}`}>
                  <div className="flex items-center gap-3 rounded-lg border border-slate-200 p-2.5 transition-colors hover:border-amber-300 hover:bg-amber-50">
                    <span className="text-lg">{s.rozet.ikon}</span>
                    <div className="flex-1 text-xs">
                      <p className="font-medium">{s.ad}</p>
                      <p className="text-muted-foreground">{s.kisa}</p>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-emerald-200 bg-gradient-to-br from-white to-emerald-50/40">
          <CardHeader>
            <div className="flex items-center gap-2">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                <Gamepad2 className="h-5 w-5" />
              </span>
              <Badge variant="default">Sınırsız</Badge>
            </div>
            <CardTitle className="mt-3">Serbest Oyun</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              30 turluk klasik mod, kısıtsız bütçe stratejisi. Liderlik tablosunda en yüksek skora
              ulaşmaya çalış.
            </p>
            <Button asChild>
              <Link href="/oyun/oyna/serbest">
                Hadi Başla
                <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-10 border-brand-200 bg-gradient-to-br from-brand-50/60 via-white to-emerald-50/40">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Leaf className="h-5 w-5 text-brand-600" />
            Öğrenme Hedefleri
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-4 text-sm text-muted-foreground">
            Bu simülasyonda deneyimsel olarak şu kavramları öğreneceksin:
          </p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { ikon: "🏭", ad: "Scope 1-2-3 Emisyonları", desc: "Doğrudan/dolaylı/değer zinciri ayrımı" },
              { ikon: "🔄", ad: "Endüstriyel Simbiyoz", desc: "Komşu firmaların atık paylaşımı" },
              { ikon: "♻️", ad: "Döngüsel Ekonomi", desc: "Atıkları kaynak olarak değerlendirme" },
              { ikon: "☀️", ad: "Yenilenebilir Enerji Geçişi", desc: "Güneş, rüzgar, biyokütle" },
              { ikon: "📊", ad: "Karbon Ayak İzi Yönetimi", desc: "Ölçme, izleme, raporlama" },
              { ikon: "🌍", ad: "Sürdürülebilir Kalkınma (SKM)", desc: "BM 17 küresel hedef" },
              { ikon: "🛡️", ad: "CBAM Uyumu", desc: "AB Karbon Sınır Mekanizması" },
              { ikon: "🌟", ad: "Endüstri 5.0", desc: "İnsan merkezli sürdürülebilirlik" },
              { ikon: "🎓", ad: "Yeşil Yetkinlikler", desc: "Eğitim ve yetenek geliştirme" },
            ].map((it, i) => (
              <div key={i} className="flex items-start gap-2 rounded-lg border border-slate-200 bg-white p-3 text-xs">
                <span className="text-xl">{it.ikon}</span>
                <div>
                  <p className="font-semibold text-slate-900">{it.ad}</p>
                  <p className="mt-0.5 text-muted-foreground">{it.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
