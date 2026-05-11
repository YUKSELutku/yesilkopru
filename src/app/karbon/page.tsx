import Link from "next/link";
import { Plus, FileText, GitCompare } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/shared/EmptyState";
import { listRaporlar } from "@/db/queries";
import { formatDate, formatNumber } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function KarbonListPage() {
  const rows = await listRaporlar();

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      <PageHeader
        title="Karbon Asistanı"
        description="Kurumsal karbon ayak izi raporlarınız. GHG Protocol ve ISO 14064-1 uyumlu."
        breadcrumbs={[{ href: "/", label: "Anasayfa" }, { label: "Karbon Asistanı" }]}
        action={
          <>
            <Button variant="outline" asChild>
              <Link href="/karbon/kiyasla">
                <GitCompare className="mr-1 h-4 w-4" />
                Dönem Kıyasla
              </Link>
            </Button>
            <Button asChild>
              <Link href="/karbon/yeni">
                <Plus className="mr-1 h-4 w-4" />
                Yeni Rapor
              </Link>
            </Button>
          </>
        }
      />

      {rows.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="Henüz rapor yok"
          description="İlk karbon ayak izi raporunu oluşturmak için 5 adımlı formu doldur."
          action={
            <Button asChild>
              <Link href="/karbon/yeni">
                <Plus className="mr-1 h-4 w-4" />
                İlk Raporu Oluştur
              </Link>
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {rows.map(({ rapor, firma }) => (
            <Link key={rapor.id} href={`/karbon/${rapor.id}`}>
              <Card className="h-full p-5 transition-all hover:-translate-y-0.5 hover:shadow-md">
                <div className="flex items-start justify-between">
                  <div>
                    <Badge variant="secondary">{firma?.sektor ?? "—"}</Badge>
                    <h3 className="mt-3 text-base font-semibold text-slate-900">
                      {firma?.unvan ?? "—"}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(rapor.donemBaslangic, "MMM yyyy")} —{" "}
                      {formatDate(rapor.donemBitis, "MMM yyyy")}
                    </p>
                  </div>
                </div>
                <div className="mt-5 border-t border-slate-100 pt-4">
                  <p className="text-3xl font-bold text-slate-900">
                    {formatNumber(rapor.toplamEmisyon, 1)}
                    <span className="ml-1 text-xs font-medium text-muted-foreground">tCO₂e</span>
                  </p>
                  <div className="mt-2 flex gap-1 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                    <span>S1 {formatNumber((rapor.scope1Total / rapor.toplamEmisyon) * 100, 0)}%</span>
                    <span>·</span>
                    <span>S2 {formatNumber((rapor.scope2Total / rapor.toplamEmisyon) * 100, 0)}%</span>
                    <span>·</span>
                    <span>S3 {formatNumber((rapor.scope3Total / rapor.toplamEmisyon) * 100, 0)}%</span>
                  </div>
                </div>
                <p className="mt-4 text-xs text-muted-foreground">
                  {formatDate(rapor.olusturmaTarihi)} tarihinde oluşturuldu
                </p>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
