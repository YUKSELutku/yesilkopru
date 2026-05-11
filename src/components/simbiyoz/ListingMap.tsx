"use client";
import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, CircleMarker } from "react-leaflet";
import L from "leaflet";
import Link from "next/link";
import "leaflet/dist/leaflet.css";

const TIP_RENK: Record<string, string> = {
  atik: "#EF4444",
  yan_urun: "#F59E0B",
  atik_isi: "#F97316",
  fazla_enerji: "#10B981",
  ihtiyac: "#3B82F6",
};

const TIP_AD: Record<string, string> = {
  atik: "Atık",
  yan_urun: "Yan Ürün",
  atik_isi: "Atık Isı",
  fazla_enerji: "Fazla Enerji",
  ihtiyac: "İhtiyaç",
};

const MANISA_OSB = { lat: 38.6191, lng: 27.4289 };

export type MapItem = {
  id: string;
  baslik: string;
  tip: string;
  kategori: string;
  miktar: number;
  birim: string;
  lat: number;
  lng: number;
  firmaUnvan?: string;
};

export function ListingMap({ items }: { items: MapItem[] }) {
  useEffect(() => {
    delete (L.Icon.Default.prototype as { _getIconUrl?: () => string })._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl:
        "data:image/svg+xml;base64," +
        btoa(
          '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="36" viewBox="0 0 24 36"><path d="M12 0C5.4 0 0 5.4 0 12c0 7.5 12 24 12 24s12-16.5 12-24c0-6.6-5.4-12-12-12z" fill="#10B981"/><circle cx="12" cy="12" r="4" fill="#fff"/></svg>',
        ),
      iconUrl:
        "data:image/svg+xml;base64," +
        btoa(
          '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="36" viewBox="0 0 24 36"><path d="M12 0C5.4 0 0 5.4 0 12c0 7.5 12 24 12 24s12-16.5 12-24c0-6.6-5.4-12-12-12z" fill="#10B981"/><circle cx="12" cy="12" r="4" fill="#fff"/></svg>',
        ),
      shadowUrl: "",
    });
  }, []);

  return (
    <MapContainer
      center={[MANISA_OSB.lat, MANISA_OSB.lng]}
      zoom={13}
      scrollWheelZoom
      className="h-full w-full rounded-2xl"
    >
      <TileLayer
        attribution="© OpenStreetMap"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {items.map((it) => (
        <CircleMarker
          key={it.id}
          center={[it.lat, it.lng]}
          radius={9}
          pathOptions={{
            color: TIP_RENK[it.tip] ?? "#64748B",
            fillColor: TIP_RENK[it.tip] ?? "#64748B",
            fillOpacity: 0.8,
            weight: 2,
          }}
        >
          <Popup>
            <div className="space-y-1 text-xs">
              <p className="font-semibold text-slate-900">{it.baslik}</p>
              <p className="text-slate-500">{it.firmaUnvan ?? "—"}</p>
              <p>
                <span
                  className="inline-block rounded-full px-2 py-0.5 text-[10px] font-medium text-white"
                  style={{ background: TIP_RENK[it.tip] ?? "#64748B" }}
                >
                  {TIP_AD[it.tip] ?? it.tip}
                </span>
                <span className="ml-2 text-slate-600">
                  {it.miktar.toLocaleString("tr-TR")} {it.birim}
                </span>
              </p>
              <Link
                href={`/simbiyoz/${it.id}`}
                className="mt-1 inline-block text-emerald-700 hover:underline"
              >
                Detayı gör →
              </Link>
            </div>
          </Popup>
          <Marker position={[it.lat, it.lng]} opacity={0}>
            <Popup>{it.baslik}</Popup>
          </Marker>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}
