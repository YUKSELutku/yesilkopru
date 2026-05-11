"use server";
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { incrementStat } from "@/db/queries";
import { calculateSavings } from "@/lib/matching/savings";
import { haversineKm } from "@/lib/utils";

export type CreateListingInput = {
  firmaId: string;
  tip: "atik" | "yan_urun" | "atik_isi" | "fazla_enerji" | "ihtiyac";
  kategori: string;
  baslik: string;
  miktar: number;
  birim: string;
  siklik: string;
  kalite?: string;
  mevcutBertaraf?: string;
  mevcutBertarafMaliyeti?: number;
  aciklama?: string;
  lat: number;
  lng: number;
};

export async function createListing(input: CreateListingInput) {
  const id = `ilan-${randomUUID().slice(0, 8)}`;
  db.insert(schema.ilanlar)
    .values({
      id,
      ...input,
      durum: "aktif",
      yayinTarihi: new Date(),
    })
    .run();
  revalidatePath("/simbiyoz");
  revalidatePath("/");
  redirect(`/simbiyoz/${id}`);
}

export async function approveMatch(srcIlanId: string, dstIlanId: string) {
  const src = db.select().from(schema.ilanlar).where(eq(schema.ilanlar.id, srcIlanId)).get();
  const dst = db.select().from(schema.ilanlar).where(eq(schema.ilanlar.id, dstIlanId)).get();
  if (!src || !dst) throw new Error("İlan bulunamadı");

  const mesafe = haversineKm(
    { lat: src.lat, lng: src.lng },
    { lat: dst.lat, lng: dst.lng },
  );
  const arz = src.tip === "ihtiyac" ? dst : src;
  const ihtiyac = src.tip === "ihtiyac" ? src : dst;
  const savings = calculateSavings(arz, ihtiyac, mesafe);

  const id = randomUUID();
  db.insert(schema.eslesmeler)
    .values({
      id,
      ilan1Id: srcIlanId,
      ilan2Id: dstIlanId,
      uyumSkoru: 85,
      mesafeKm: mesafe,
      co2Tasarrufu: savings.netCO2Tasarruf,
      ekonomikFayda: savings.netEkonomikFayda,
      durum: "onaylandi",
      olusturmaTarihi: new Date(),
    })
    .run();

  await incrementStat("kumulatif_co2_tasarrufu", savings.netCO2Tasarruf);

  db.update(schema.ilanlar)
    .set({ durum: "eslesti" })
    .where(sql`${schema.ilanlar.id} IN (${srcIlanId}, ${dstIlanId})`)
    .run();

  revalidatePath("/simbiyoz");
  revalidatePath("/simbiyoz/eslesmeler");
  revalidatePath("/");
  return { co2: savings.netCO2Tasarruf, fayda: savings.netEkonomikFayda };
}
