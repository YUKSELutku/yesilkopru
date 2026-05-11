"use server";
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db, schema } from "@/db";
import { eq } from "drizzle-orm";
import { calculate } from "@/lib/carbon/calculator";
import type {
  FirmaInfo,
  Scope1Input,
  Scope2Input,
  Scope3Input,
  DataQualityItem,
} from "@/lib/carbon/types";

type SubmitPayload = {
  firma: FirmaInfo;
  scope1: Scope1Input;
  scope2: Scope2Input;
  scope3: Scope3Input;
  veriKalitesi: DataQualityItem[];
  notlar?: string;
};

export async function submitKarbonRaporu(payload: SubmitPayload) {
  const { firma, scope1, scope2, scope3, veriKalitesi, notlar } = payload;

  let firmaId = firma.firmaId;
  if (!firmaId) {
    firmaId = `firma-${randomUUID().slice(0, 8)}`;
    db.insert(schema.firmalar)
      .values({
        id: firmaId,
        unvan: firma.unvan,
        vergiNo: firma.vergiNo,
        sektor: firma.sektor,
        calisanSayisi: firma.calisanSayisi,
        ciroAraligi: firma.ciroAraligi,
        uretimHacmi: firma.uretimHacmi,
        uretimBirimi: firma.uretimBirimi,
        adres: firma.adres,
        lat: firma.lat,
        lng: firma.lng,
        faaliyetSiniri: firma.faaliyetSiniri,
        iletisimKisi: "",
        iletisimTelefon: "",
        olusturmaTarihi: new Date(),
      })
      .run();
  } else {
    const existing = db
      .select()
      .from(schema.firmalar)
      .where(eq(schema.firmalar.id, firmaId))
      .get();
    if (!existing) {
      throw new Error(`Firma bulunamadı: ${firmaId}`);
    }
  }

  const sonuc = calculate(firma, scope1, scope2, scope3, veriKalitesi);
  const belirsizlik =
    ((sonuc.uncertainty.high - sonuc.uncertainty.low) / 2 / sonuc.totalGross) * 100;

  const id = `rapor-${randomUUID().slice(0, 8)}`;
  db.insert(schema.karbonRaporlari)
    .values({
      id,
      firmaId,
      donemBaslangic: new Date(firma.donemBaslangic),
      donemBitis: new Date(firma.donemBitis),
      scope1Data: scope1 as never,
      scope2Data: scope2 as never,
      scope3Data: scope3 as never,
      sonuc: sonuc as never,
      scope1Total: sonuc.scope1.total,
      scope2Total: sonuc.scope2.total,
      scope3Total: sonuc.scope3.total,
      toplamEmisyon: sonuc.totalGross,
      veriKalitesi: veriKalitesi as never,
      belirsizlik: Number.isFinite(belirsizlik) ? belirsizlik : 8,
      notlar: notlar ?? "",
      olusturmaTarihi: new Date(),
    })
    .run();

  revalidatePath("/karbon");
  revalidatePath("/");
  redirect(`/karbon/${id}`);
}
