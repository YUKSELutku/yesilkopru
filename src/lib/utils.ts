import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, formatDistanceToNow } from "date-fns";
import { tr } from "date-fns/locale";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const trNumInt = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 });
const trTry = new Intl.NumberFormat("tr-TR", {
  style: "currency",
  currency: "TRY",
  maximumFractionDigits: 0,
});

export function formatNumber(n: number, decimals = 2): string {
  if (!Number.isFinite(n)) return "—";
  if (decimals === 0) return trNumInt.format(n);
  return new Intl.NumberFormat("tr-TR", {
    maximumFractionDigits: decimals,
    minimumFractionDigits: 0,
  }).format(n);
}

export function formatInt(n: number): string {
  if (!Number.isFinite(n)) return "—";
  return trNumInt.format(n);
}

export function formatTRY(n: number): string {
  if (!Number.isFinite(n)) return "—";
  return trTry.format(n);
}

export function formatDate(d: Date | number | string, pattern = "d MMMM yyyy"): string {
  const date = typeof d === "string" ? new Date(d) : d;
  return format(date, pattern, { locale: tr });
}

export function formatRelative(d: Date | number | string): string {
  const date = typeof d === "string" ? new Date(d) : d;
  return formatDistanceToNow(date, { locale: tr, addSuffix: true });
}

export function uid(): string {
  return crypto.randomUUID();
}

export function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

export function pct(part: number, total: number): number {
  if (!total) return 0;
  return (part / total) * 100;
}

export function haversineKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  const R = 6371;
  const toRad = (x: number) => (x * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.sin(dLng / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);
  return 2 * R * Math.asin(Math.sqrt(x));
}
