import { PageHeader } from "@/components/layout/PageHeader";
import { EmissionForm } from "@/components/karbon/EmissionForm";
import { listFirmalar } from "@/db/queries";

export const dynamic = "force-dynamic";

export default async function YeniRaporPage() {
  const firmalar = await listFirmalar();
  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <PageHeader
        title="Yeni Karbon Raporu"
        description="5 adımlı form ile Scope 1-2-3 hesabı. GHG Protocol Corporate Standard uyumlu."
        breadcrumbs={[
          { href: "/", label: "Anasayfa" },
          { href: "/karbon", label: "Karbon Asistanı" },
          { label: "Yeni Rapor" },
        ]}
      />
      <EmissionForm firmalar={firmalar} />
    </div>
  );
}
