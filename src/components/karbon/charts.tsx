"use client";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip as RTooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from "recharts";
import { formatNumber } from "@/lib/utils";

const COLORS = ["#10B981", "#3B82F6", "#F59E0B", "#8B5CF6", "#EF4444", "#0EA5E9", "#84CC16"];

export function ScopeDonut({ s1, s2, s3 }: { s1: number; s2: number; s3: number }) {
  const data = [
    { name: "Scope 1", value: s1, color: "#047857" },
    { name: "Scope 2", value: s2, color: "#3B82F6" },
    { name: "Scope 3", value: s3, color: "#F59E0B" },
  ].filter((d) => d.value > 0);

  return (
    <ResponsiveContainer width="100%" height={280}>
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          innerRadius={60}
          outerRadius={100}
          paddingAngle={2}
        >
          {data.map((d) => (
            <Cell key={d.name} fill={d.color} />
          ))}
        </Pie>
        <RTooltip formatter={(v) => [`${formatNumber(Number(v), 1)} tCO₂e`, ""]} />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function SourceBars({
  data,
}: {
  data: { source: string; tCO2e: number }[];
}) {
  return (
    <ResponsiveContainer width="100%" height={Math.max(200, data.length * 40)}>
      <BarChart data={data} layout="vertical" margin={{ left: 20, right: 30 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
        <XAxis type="number" tickFormatter={(v) => formatNumber(v, 1)} />
        <YAxis
          type="category"
          dataKey="source"
          width={180}
          tick={{ fontSize: 11 }}
        />
        <RTooltip formatter={(v) => [`${formatNumber(Number(v), 1)} tCO₂e`, ""]} />
        <Bar dataKey="tCO2e" fill="#10B981" radius={[0, 4, 4, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function Scope3Radar({
  categories,
}: {
  categories: { id: string; name: string; tCO2e: number; included: boolean }[];
}) {
  const data = categories.map((c) => ({
    name: c.id,
    full: c.name,
    value: c.tCO2e,
  }));
  return (
    <ResponsiveContainer width="100%" height={300}>
      <RadarChart data={data}>
        <PolarGrid />
        <PolarAngleAxis dataKey="name" />
        <PolarRadiusAxis />
        <Radar dataKey="value" stroke="#F59E0B" fill="#F59E0B" fillOpacity={0.4} />
        <RTooltip formatter={(v) => [`${formatNumber(Number(v), 1)} tCO₂e`, ""]} />
      </RadarChart>
    </ResponsiveContainer>
  );
}

export function ComparisonBars({
  data,
}: {
  data: { name: string; value: number; fill?: string }[];
}) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
        <XAxis dataKey="name" tick={{ fontSize: 11 }} />
        <YAxis tickFormatter={(v) => formatNumber(v, 0)} />
        <RTooltip formatter={(v) => [`${formatNumber(Number(v), 1)} tCO₂e`, ""]} />
        <Bar dataKey="value" radius={[6, 6, 0, 0]}>
          {data.map((d, i) => (
            <Cell key={i} fill={d.fill ?? COLORS[i % COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function LocationVsMarketChart({ loc, market }: { loc: number; market: number }) {
  const data = [
    { name: "Location-based", value: loc, fill: "#3B82F6" },
    { name: "Market-based", value: market, fill: "#10B981" },
  ];
  return <ComparisonBars data={data} />;
}
