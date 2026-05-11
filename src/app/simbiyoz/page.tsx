import Link from "next/link";
import { Plus, Recycle, Leaf, ListChecks } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/shared/StatCard";
import { SimbiyozClient } from "@/components/simbiyoz/SimbiyozClient";
import {
  getActiveListingsCount,
  getApprovedMatchesCount,
  getStat,
  listIlanlar,
} from "@/db/queries";
import { formatInt, formatNumber } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function SimbiyozPage() {
  const [rows, aktifSayi, eslesmeSayi, co2] = await Promise.all([
    listIlanlar({ sadeceAktif: true }),
    getActiveListingsCount(),
    getApprovedMatchesCount(),
    getStat("kumulatif_co2_tasarrufu"),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      <PageHeader
        title="Simbiyoz Marketplace"
        description="Atık, atık ısı, yan ürün ve fazla enerji ilanları. Akıllı eşleştirme algoritması ile CO₂ tasarrufu ve ekonomik fayda."
        breadcrumbs={[{ href: "/", label: "Anasayfa" }, { label: "Simbiyoz Marketplace" }]}
        action={
          <>
            <Button variant="outline" asChild>
              <Link href="/simbiyoz/eslesmeler">
                <ListChecks className="mr-1 h-4 w-4" />
                Eşleşmeler
              </Link>
            </Button>
            <Button asChild>
              <Link href="/simbiyoz/yeni">
                <Plus className="mr-1 h-4 w-4" />
                Yeni İlan
              </Link>
            </Button>
          </>
        }
      />

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <StatCard
          icon={Recycle}
          label="Aktif İlan"
          value={formatInt(aktifSayi)}
          hint="Pazaryerinde yayında"
          tone="warning"
        />
        <StatCard
          icon={ListChecks}
          label="Gerçekleşen Eşleşme"
          value={formatInt(eslesmeSayi)}
          hint="Onaylı simbiyoz"
          tone="positive"
        />
        <StatCard
          icon={Leaf}
          label="Tasarruf"
          value={`${formatNumber(co2, 2)} ton`}
          hint="Kümülatif CO₂e"
          tone="positive"
        />
      </div>

      <SimbiyozClient rows={rows} />
    </div>
  );
}
