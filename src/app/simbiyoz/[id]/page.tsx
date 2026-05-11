import { notFound } from "next/navigation";
import { MapPin, Building2, Tag, Package, Calendar, Recycle, AlertCircle } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MatchPanel } from "@/components/simbiyoz/MatchPanel";
import { getIlan, listIlanlar } from "@/db/queries";
import { findMatches } from "@/lib/matching/algorithm";
import { formatNumber, formatDate, formatTRY, formatRelative } from "@/lib/utils";

export const dynamic = "force-dynamic";

const TIP_AD: Record<string, string> = {
  atik: "Atık",
  yan_urun: "Yan Ürün",
  atik_isi: "Atık Isı",
  fazla_enerji: "Fazla Enerji",
  ihtiyac: "İhtiyaç",
};

export default async function IlanDetayPage({ params }: { params: { id: string } }) {
  const data = await getIlan(params.id);
  if (!data) notFound();
  const { ilan, firma } = data;

  const pool = await listIlanlar({ sadeceAktif: true });
  const matches = findMatches(ilan, pool, 10);
  const serializableMatches = matches.map((m) => ({
    ilan: m.ilan,
    firmaUnvan: m.firma?.unvan,
    uyumSkoru: m.uyumSkoru,
    mesafeKm: m.mesafeKm,
    affinite: m.affinite,
    savings: m.savings,
  }));

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      <PageHeader
        title={ilan.baslik}
        description={firma?.unvan ?? "—"}
        breadcrumbs={[
          { href: "/", label: "Anasayfa" },
          { href: "/simbiyoz", label: "Simbiyoz" },
          { label: ilan.baslik },
        ]}
        action={
          <Badge variant={ilan.durum === "aktif" ? "default" : "secondary"}>
            {ilan.durum === "aktif" ? "Aktif" : ilan.durum === "eslesti" ? "Eşleşti" : "Kapalı"}
          </Badge>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-1">
          <Card>
            <CardContent className="p-5 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="default">{TIP_AD[ilan.tip] ?? ilan.tip}</Badge>
                <Badge variant="outline">{ilan.kategori.replace(/_/g, " ")}</Badge>
              </div>
              <div className="text-3xl font-bold text-slate-900">
                {formatNumber(ilan.miktar, 0)}{" "}
                <span className="text-sm font-normal text-muted-foreground">{ilan.birim}</span>
              </div>

              <ul className="mt-3 space-y-2 text-sm">
                <Detail icon={Tag} label="Sıklık" value={ilan.siklik} />
                {ilan.kalite ? (
                  <Detail icon={Package} label="Kalite" value={ilan.kalite} />
                ) : null}
                {firma ? (
                  <Detail icon={Building2} label="Firma" value={firma.unvan} />
                ) : null}
                <Detail
                  icon={MapPin}
                  label="Konum"
                  value={`${formatNumber(ilan.lat, 4)}, ${formatNumber(ilan.lng, 4)}`}
                />
                <Detail icon={Calendar} label="Yayın" value={formatRelative(ilan.yayinTarihi)} />
              </ul>

              {ilan.mevcutBertaraf && ilan.tip !== "ihtiyac" ? (
                <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50/40 p-3 text-xs">
                  <p className="flex items-center gap-1 font-semibold text-amber-900">
                    <AlertCircle className="h-3.5 w-3.5" />
                    Mevcut Bertaraf
                  </p>
                  <p className="mt-1 text-amber-800">{ilan.mevcutBertaraf}</p>
                  {ilan.mevcutBertarafMaliyeti ? (
                    <p className="mt-1 font-mono text-amber-900">
                      Yıllık maliyet: {formatTRY(ilan.mevcutBertarafMaliyeti)}
                    </p>
                  ) : null}
                </div>
              ) : null}

              {ilan.aciklama ? (
                <div className="mt-3">
                  <p className="text-xs font-semibold uppercase text-muted-foreground">Açıklama</p>
                  <p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">{ilan.aciklama}</p>
                </div>
              ) : null}
            </CardContent>
          </Card>

          {firma ? (
            <Card>
              <CardContent className="p-5 space-y-2 text-sm">
                <p className="text-xs font-semibold uppercase text-muted-foreground">
                  Firma Bilgileri
                </p>
                <p className="font-medium text-slate-900">{firma.unvan}</p>
                <p className="text-xs text-muted-foreground">{firma.sektor}</p>
                <p className="text-xs text-muted-foreground">
                  {firma.adres ?? "—"}
                </p>
                {firma.iletisimKisi ? (
                  <p className="text-xs">
                    <strong>İletişim:</strong> {firma.iletisimKisi} ·{" "}
                    {firma.iletisimTelefon ?? "—"}
                  </p>
                ) : null}
              </CardContent>
            </Card>
          ) : null}
        </div>

        <div className="lg:col-span-2">
          <div className="mb-4 flex items-center gap-2">
            <Recycle className="h-5 w-5 text-brand-600" />
            <h2 className="text-xl font-bold">Olası Eşleşmeler</h2>
            <Badge variant="secondary">{serializableMatches.length}</Badge>
          </div>
          {ilan.durum === "aktif" ? (
            <MatchPanel source={ilan} candidates={serializableMatches} />
          ) : (
            <Card className="p-8 text-center">
              <p className="text-sm text-muted-foreground">
                Bu ilan {ilan.durum === "eslesti" ? "eşleşti, eşleşmeler sayfasından detayları görebilirsiniz." : "kapalı."}
              </p>
            </Card>
          )}
        </div>
      </div>

      <p className="mt-10 text-xs text-muted-foreground">
        İlan No: <span className="font-mono">{ilan.id}</span> · Yayın tarihi:{" "}
        {formatDate(ilan.yayinTarihi)}
      </p>
    </div>
  );
}

function Detail({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof MapPin;
  label: string;
  value: string;
}) {
  return (
    <li className="flex items-start gap-2">
      <Icon className="mt-0.5 h-3.5 w-3.5 text-muted-foreground" />
      <span className="text-xs uppercase text-muted-foreground">{label}:</span>
      <span className="flex-1 text-slate-700">{value}</span>
    </li>
  );
}
