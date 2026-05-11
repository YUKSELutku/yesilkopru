import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import { GitCompare } from "lucide-react";
import { listRaporlar } from "@/db/queries";
import { KiyaslaClient } from "@/components/karbon/KiyaslaClient";

export const dynamic = "force-dynamic";

export default async function KiyaslaPage() {
  const rows = await listRaporlar();

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      <PageHeader
        title="Dönem Kıyaslama"
        description="Birden fazla raporu yan yana kıyasla — trend, scope dağılımı ve detay tablosu."
        breadcrumbs={[
          { href: "/", label: "Anasayfa" },
          { href: "/karbon", label: "Karbon Asistanı" },
          { label: "Kıyaslama" },
        ]}
      />
      {rows.length === 0 ? (
        <EmptyState
          icon={GitCompare}
          title="Kıyaslayacak rapor yok"
          description="Önce en az iki rapor oluşturmalısın."
        />
      ) : (
        <KiyaslaClient rows={rows} />
      )}
    </div>
  );
}
