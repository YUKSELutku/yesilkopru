import fs from "node:fs";
import path from "node:path";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type Term = {
  id: string;
  baslik: string;
  kategori: string;
  tanim: string;
  oyun_karsiligi: string;
};

export default function SozlukPage() {
  const glossary = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), "public", "seed", "glossary.json"), "utf8"),
  ) as { terimler: Term[] };
  const terimler = [...glossary.terimler].sort((a, b) => a.baslik.localeCompare(b.baslik, "tr"));

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <PageHeader
        title="Sözlük"
        description={`${terimler.length} sürdürülebilirlik terimi`}
        breadcrumbs={[
          { href: "/", label: "Anasayfa" },
          { href: "/oyun", label: "Oyun" },
          { label: "Sözlük" },
        ]}
      />
      <div className="space-y-3">
        {terimler.map((t) => (
          <Card key={t.id} id={t.id} className="p-5">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-lg font-semibold text-slate-900">{t.baslik}</h3>
              <Badge variant="secondary">{t.kategori}</Badge>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">{t.tanim}</p>
            <p className="mt-3 rounded-lg bg-brand-50/60 px-3 py-2 text-xs text-brand-800">
              <strong className="font-semibold">Oyun içi karşılığı:</strong> {t.oyun_karsiligi}
            </p>
          </Card>
        ))}
      </div>
    </div>
  );
}
