"use client";
import { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  BarChart,
  Bar,
} from "recharts";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDate, formatNumber } from "@/lib/utils";
import type { KarbonRapor, Firma } from "@/db/schema";

type Row = { rapor: KarbonRapor; firma: Firma | null };

export function KiyaslaClient({ rows }: { rows: Row[] }) {
  const [selected, setSelected] = useState<Set<string>>(new Set(rows.slice(0, Math.min(3, rows.length)).map((r) => r.rapor.id)));

  const items = rows.filter((r) => selected.has(r.rapor.id));

  const lineData = useMemo(() => {
    return items
      .map((r) => ({
        ad: `${r.firma?.unvan?.split(" ")[0] ?? "?"} · ${formatDate(r.rapor.donemBitis, "MMM yy")}`,
        Toplam: r.rapor.toplamEmisyon,
        Scope1: r.rapor.scope1Total,
        Scope2: r.rapor.scope2Total,
        Scope3: r.rapor.scope3Total,
      }))
      .sort((a, b) => a.ad.localeCompare(b.ad));
  }, [items]);

  function toggle(id: string) {
    setSelected((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Rapor Seç</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {rows.map((r) => (
              <Label
                key={r.rapor.id}
                className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition-colors ${
                  selected.has(r.rapor.id) ? "border-brand-300 bg-brand-50/40" : "border-slate-200"
                }`}
              >
                <Checkbox
                  checked={selected.has(r.rapor.id)}
                  onCheckedChange={() => toggle(r.rapor.id)}
                />
                <div className="flex-1">
                  <p className="text-sm font-medium">{r.firma?.unvan ?? "—"}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(r.rapor.donemBaslangic, "MMM yy")} —{" "}
                    {formatDate(r.rapor.donemBitis, "MMM yy")}
                  </p>
                </div>
                <Badge variant="secondary">{formatNumber(r.rapor.toplamEmisyon, 0)} t</Badge>
              </Label>
            ))}
          </div>
        </CardContent>
      </Card>

      {items.length < 1 ? (
        <Card>
          <CardContent className="p-12 text-center text-sm text-muted-foreground">
            Kıyaslamak için en az bir rapor seç.
          </CardContent>
        </Card>
      ) : (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Toplam Emisyon Trendi</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={320}>
                <LineChart data={lineData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="ad" tick={{ fontSize: 11 }} />
                  <YAxis tickFormatter={(v) => formatNumber(v, 0)} />
                  <Tooltip formatter={(v) => [`${formatNumber(Number(v), 1)} tCO₂e`, ""]} />
                  <Legend />
                  <Line type="monotone" dataKey="Toplam" stroke="#047857" strokeWidth={3} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Scope Dağılımı (Yığılmış)</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={lineData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="ad" tick={{ fontSize: 11 }} />
                  <YAxis tickFormatter={(v) => formatNumber(v, 0)} />
                  <Tooltip formatter={(v) => [`${formatNumber(Number(v), 1)} tCO₂e`, ""]} />
                  <Legend />
                  <Bar dataKey="Scope1" stackId="a" fill="#047857" />
                  <Bar dataKey="Scope2" stackId="a" fill="#3B82F6" />
                  <Bar dataKey="Scope3" stackId="a" fill="#F59E0B" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Detay Tablosu</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <table className="w-full text-sm">
                <thead className="bg-slate-50">
                  <tr className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                    <th className="p-3">Firma / Dönem</th>
                    <th className="p-3 text-right">Scope 1</th>
                    <th className="p-3 text-right">Scope 2</th>
                    <th className="p-3 text-right">Scope 3</th>
                    <th className="p-3 text-right">Toplam</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((r) => (
                    <tr key={r.rapor.id}>
                      <td className="p-3">
                        <p className="font-medium">{r.firma?.unvan ?? "—"}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(r.rapor.donemBaslangic, "d MMM yy")} —{" "}
                          {formatDate(r.rapor.donemBitis, "d MMM yy")}
                        </p>
                      </td>
                      <td className="p-3 text-right font-mono">
                        {formatNumber(r.rapor.scope1Total, 1)}
                      </td>
                      <td className="p-3 text-right font-mono">
                        {formatNumber(r.rapor.scope2Total, 1)}
                      </td>
                      <td className="p-3 text-right font-mono">
                        {formatNumber(r.rapor.scope3Total, 1)}
                      </td>
                      <td className="p-3 text-right font-mono font-bold">
                        {formatNumber(r.rapor.toplamEmisyon, 1)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
