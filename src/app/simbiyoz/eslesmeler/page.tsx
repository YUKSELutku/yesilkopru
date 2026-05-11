import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StatCard } from "@/components/shared/StatCard";
import { EmptyState } from "@/components/shared/EmptyState";
import { Recycle, Leaf, Wallet, Building2 } from "lucide-react";
import { db, schema } from "@/db";
import { eq, inArray } from "drizzle-orm";
import { formatDate, formatInt, formatNumber, formatTRY } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function EslesmelerPage() {
  const eslesmeler = db
    .select()
    .from(schema.eslesmeler)
    .where(eq(schema.eslesmeler.durum, "onaylandi"))
    .all();

  const allIlanIds = Array.from(
    new Set(eslesmeler.flatMap((e) => [e.ilan1Id, e.ilan2Id])),
  );
  const ilanlar = allIlanIds.length
    ? db.select().from(schema.ilanlar).where(inArray(schema.ilanlar.id, allIlanIds)).all()
    : [];
  const ilanMap = new Map(ilanlar.map((i) => [i.id, i]));

  const allFirmaIds = Array.from(new Set(ilanlar.map((i) => i.firmaId)));
  const firmalar = allFirmaIds.length
    ? db.select().from(schema.firmalar).where(inArray(schema.firmalar.id, allFirmaIds)).all()
    : [];
  const firmaMap = new Map(firmalar.map((f) => [f.id, f]));

  const enriched = eslesmeler
    .map((e) => {
      const i1 = ilanMap.get(e.ilan1Id);
      const i2 = ilanMap.get(e.ilan2Id);
      const veren = i1?.tip !== "ihtiyac" ? i1 : i2;
      const alan = i1?.tip === "ihtiyac" ? i1 : i2;
      return {
        eslesme: e,
        veren,
        alan,
        verenFirma: veren ? firmaMap.get(veren.firmaId) : null,
        alanFirma: alan ? firmaMap.get(alan.firmaId) : null,
      };
    })
    .sort((a, b) => b.eslesme.olusturmaTarihi.getTime() - a.eslesme.olusturmaTarihi.getTime());

  const toplam = {
    sayi: enriched.length,
    co2: enriched.reduce((a, e) => a + e.eslesme.co2Tasarrufu, 0),
    fayda: enriched.reduce((a, e) => a + e.eslesme.ekonomikFayda, 0),
    firmaSayisi: new Set([
      ...enriched.map((e) => e.verenFirma?.id),
      ...enriched.map((e) => e.alanFirma?.id),
    ].filter(Boolean)).size,
  };

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      <PageHeader
        title="Gerçekleşen Eşleşmeler"
        description="Onaylı endüstriyel simbiyoz anlaşmaları, kümülatif CO₂ ve ekonomik fayda."
        breadcrumbs={[
          { href: "/", label: "Anasayfa" },
          { href: "/simbiyoz", label: "Simbiyoz" },
          { label: "Eşleşmeler" },
        ]}
      />

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Recycle} label="Toplam Eşleşme" value={formatInt(toplam.sayi)} />
        <StatCard
          icon={Leaf}
          label="CO₂ Tasarrufu"
          value={`${formatNumber(toplam.co2, 2)} ton`}
          tone="positive"
        />
        <StatCard
          icon={Wallet}
          label="Ekonomik Fayda"
          value={formatTRY(toplam.fayda)}
          tone="positive"
        />
        <StatCard
          icon={Building2}
          label="Aktif Firma"
          value={formatInt(toplam.firmaSayisi)}
          hint="Eşleşmeye katılan"
        />
      </div>

      {enriched.length === 0 ? (
        <EmptyState
          icon={Recycle}
          title="Henüz onaylı eşleşme yok"
          description="İlan detay sayfalarından önerilen eşleşmeleri onaylayabilirsin."
        />
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50">
                  <tr className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                    <th className="p-3">Tarih</th>
                    <th className="p-3">Veren</th>
                    <th className="p-3">Alan</th>
                    <th className="p-3">Kategori</th>
                    <th className="p-3 text-right">Mesafe</th>
                    <th className="p-3 text-right">CO₂ Tasarrufu</th>
                    <th className="p-3 text-right">Ekonomik Fayda</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {enriched.map(({ eslesme, veren, alan, verenFirma, alanFirma }) => (
                    <tr key={eslesme.id} className="hover:bg-slate-50">
                      <td className="p-3 text-xs text-muted-foreground">
                        {formatDate(eslesme.olusturmaTarihi, "d MMM yy")}
                      </td>
                      <td className="p-3">
                        <Link
                          href={veren ? `/simbiyoz/${veren.id}` : "#"}
                          className="font-medium hover:text-brand-700"
                        >
                          {verenFirma?.unvan ?? "—"}
                        </Link>
                        <p className="text-xs text-muted-foreground">{veren?.baslik}</p>
                      </td>
                      <td className="p-3">
                        <Link
                          href={alan ? `/simbiyoz/${alan.id}` : "#"}
                          className="font-medium hover:text-brand-700"
                        >
                          {alanFirma?.unvan ?? "—"}
                        </Link>
                        <p className="text-xs text-muted-foreground">{alan?.baslik}</p>
                      </td>
                      <td className="p-3 text-xs">
                        <Badge variant="outline">
                          {veren?.kategori.replace(/_/g, " ") ?? "—"}
                        </Badge>
                      </td>
                      <td className="p-3 text-right font-mono text-xs">
                        {formatNumber(eslesme.mesafeKm, 1)} km
                      </td>
                      <td className="p-3 text-right">
                        <Badge variant="default">
                          {formatNumber(eslesme.co2Tasarrufu, 2)} t
                        </Badge>
                      </td>
                      <td className="p-3 text-right">
                        <Badge variant="warning">{formatTRY(eslesme.ekonomikFayda)}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
