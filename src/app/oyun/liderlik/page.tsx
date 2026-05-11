import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { listOyunSkorlari } from "@/db/queries";
import { formatDate, formatInt } from "@/lib/utils";
import { Trophy, Medal, Award } from "lucide-react";

export const dynamic = "force-dynamic";

const MODES = [
  { id: "egitim", ad: "Eğitim" },
  { id: "senaryo_1", ad: "Senaryo: Tekstil" },
  { id: "senaryo_2", ad: "Senaryo: Gıda" },
  { id: "senaryo_3", ad: "Senaryo: Endüstri 5.0" },
  { id: "serbest", ad: "Serbest" },
];

export default async function LiderlikPage() {
  const allScores = await Promise.all(
    MODES.map(async (m) => ({ mod: m, scores: await listOyunSkorlari(m.id) })),
  );

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <PageHeader
        title="Liderlik Tablosu"
        description="Tüm modlardaki en iyi performanslar"
        breadcrumbs={[
          { href: "/", label: "Anasayfa" },
          { href: "/oyun", label: "Oyun" },
          { label: "Liderlik" },
        ]}
      />
      <Tabs defaultValue="senaryo_1">
        <TabsList className="flex h-auto w-full flex-wrap justify-start">
          {MODES.map((m) => (
            <TabsTrigger key={m.id} value={m.id}>
              {m.ad}
            </TabsTrigger>
          ))}
        </TabsList>
        {allScores.map(({ mod, scores }) => (
          <TabsContent key={mod.id} value={mod.id}>
            {scores.length === 0 ? (
              <Card className="p-8 text-center text-sm text-muted-foreground">
                Bu modda henüz skor yok.
              </Card>
            ) : (
              <Card className="overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50">
                    <tr className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                      <th className="px-4 py-3 w-12">#</th>
                      <th className="px-4 py-3">Oyuncu</th>
                      <th className="px-4 py-3 text-right">Skor</th>
                      <th className="px-4 py-3 text-right hidden md:table-cell">Emisyon</th>
                      <th className="px-4 py-3 text-right hidden md:table-cell">Memnuniyet</th>
                      <th className="px-4 py-3 text-right">Tarih</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {scores.map((s, i) => (
                      <tr key={s.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-semibold">
                          {i === 0 ? (
                            <Trophy className="h-4 w-4 text-amber-500" />
                          ) : i === 1 ? (
                            <Medal className="h-4 w-4 text-slate-400" />
                          ) : i === 2 ? (
                            <Award className="h-4 w-4 text-amber-700" />
                          ) : (
                            i + 1
                          )}
                        </td>
                        <td className="px-4 py-3 font-medium text-slate-900">{s.oyuncuAdi}</td>
                        <td className="px-4 py-3 text-right">
                          <Badge variant={i < 3 ? "default" : "secondary"}>{formatInt(s.skor)}</Badge>
                        </td>
                        <td className="px-4 py-3 text-right text-muted-foreground hidden md:table-cell">
                          {formatInt(s.toplamEmisyon)} t
                        </td>
                        <td className="px-4 py-3 text-right text-muted-foreground hidden md:table-cell">
                          {s.memnuniyet}/100
                        </td>
                        <td className="px-4 py-3 text-right text-xs text-muted-foreground">
                          {formatDate(s.olusturmaTarihi, "d MMM yyyy")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Card>
            )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
