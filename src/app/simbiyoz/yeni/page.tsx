import { PageHeader } from "@/components/layout/PageHeader";
import { ListingForm } from "@/components/simbiyoz/ListingForm";
import { listFirmalar } from "@/db/queries";

export const dynamic = "force-dynamic";

export default async function YeniIlanPage() {
  const firmalar = await listFirmalar();
  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <PageHeader
        title="Yeni İlan Oluştur"
        description="Atık, atık ısı, yan ürün veya ihtiyaç ilanı yayınla."
        breadcrumbs={[
          { href: "/", label: "Anasayfa" },
          { href: "/simbiyoz", label: "Simbiyoz" },
          { label: "Yeni İlan" },
        ]}
      />
      <ListingForm firmalar={firmalar} />
    </div>
  );
}
