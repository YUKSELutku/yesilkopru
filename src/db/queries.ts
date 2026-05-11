import { db, schema } from "./index";
import { eq, desc, sql } from "drizzle-orm";

export async function getStat(anahtar: string): Promise<number> {
  try {
    const row = db
      .select()
      .from(schema.istatistikler)
      .where(eq(schema.istatistikler.anahtar, anahtar))
      .get();
    return row?.deger ?? 0;
  } catch {
    return 0;
  }
}

export async function setStat(anahtar: string, deger: number) {
  db.insert(schema.istatistikler)
    .values({ anahtar, deger })
    .onConflictDoUpdate({ target: schema.istatistikler.anahtar, set: { deger } })
    .run();
}

export async function incrementStat(anahtar: string, delta: number) {
  const current = await getStat(anahtar);
  await setStat(anahtar, current + delta);
}

export async function countRows(
  table: "firmalar" | "ilanlar" | "karbon_raporlari" | "eslesmeler" | "oyun_skorlari",
): Promise<number> {
  try {
    const t =
      table === "firmalar"
        ? schema.firmalar
        : table === "ilanlar"
          ? schema.ilanlar
          : table === "karbon_raporlari"
            ? schema.karbonRaporlari
            : table === "eslesmeler"
              ? schema.eslesmeler
              : schema.oyunSkorlari;
    const r = db.select({ c: sql<number>`count(*)` }).from(t).get();
    return r?.c ?? 0;
  } catch {
    return 0;
  }
}

export async function getActiveListingsCount(): Promise<number> {
  try {
    const r = db
      .select({ c: sql<number>`count(*)` })
      .from(schema.ilanlar)
      .where(eq(schema.ilanlar.durum, "aktif"))
      .get();
    return r?.c ?? 0;
  } catch {
    return 0;
  }
}

export async function getApprovedMatchesCount(): Promise<number> {
  try {
    const r = db
      .select({ c: sql<number>`count(*)` })
      .from(schema.eslesmeler)
      .where(eq(schema.eslesmeler.durum, "onaylandi"))
      .get();
    return r?.c ?? 0;
  } catch {
    return 0;
  }
}

export async function listFirmalar() {
  try {
    return db.select().from(schema.firmalar).orderBy(schema.firmalar.unvan).all();
  } catch {
    return [];
  }
}

export async function getFirma(id: string) {
  try {
    return db.select().from(schema.firmalar).where(eq(schema.firmalar.id, id)).get() ?? null;
  } catch {
    return null;
  }
}

export async function listRaporlar() {
  try {
    return db
      .select({
        rapor: schema.karbonRaporlari,
        firma: schema.firmalar,
      })
      .from(schema.karbonRaporlari)
      .leftJoin(schema.firmalar, eq(schema.karbonRaporlari.firmaId, schema.firmalar.id))
      .orderBy(desc(schema.karbonRaporlari.olusturmaTarihi))
      .all();
  } catch {
    return [];
  }
}

export async function getRapor(id: string) {
  try {
    return db
      .select({ rapor: schema.karbonRaporlari, firma: schema.firmalar })
      .from(schema.karbonRaporlari)
      .leftJoin(schema.firmalar, eq(schema.karbonRaporlari.firmaId, schema.firmalar.id))
      .where(eq(schema.karbonRaporlari.id, id))
      .get();
  } catch {
    return null;
  }
}

export async function listIlanlar(opts: { sadeceAktif?: boolean } = {}) {
  try {
    const rows = db
      .select({ ilan: schema.ilanlar, firma: schema.firmalar })
      .from(schema.ilanlar)
      .leftJoin(schema.firmalar, eq(schema.ilanlar.firmaId, schema.firmalar.id))
      .orderBy(desc(schema.ilanlar.yayinTarihi))
      .all();
    return opts.sadeceAktif ? rows.filter((r) => r.ilan.durum === "aktif") : rows;
  } catch {
    return [];
  }
}

export async function getIlan(id: string) {
  try {
    return db
      .select({ ilan: schema.ilanlar, firma: schema.firmalar })
      .from(schema.ilanlar)
      .leftJoin(schema.firmalar, eq(schema.ilanlar.firmaId, schema.firmalar.id))
      .where(eq(schema.ilanlar.id, id))
      .get();
  } catch {
    return null;
  }
}

export async function listEslesmeler(durum?: "onerildi" | "onaylandi") {
  try {
    if (durum) {
      return db
        .select()
        .from(schema.eslesmeler)
        .where(eq(schema.eslesmeler.durum, durum))
        .orderBy(desc(schema.eslesmeler.olusturmaTarihi))
        .all();
    }
    return db
      .select()
      .from(schema.eslesmeler)
      .orderBy(desc(schema.eslesmeler.olusturmaTarihi))
      .all();
  } catch {
    return [];
  }
}

export async function listOyunSkorlari(mod?: string) {
  try {
    if (mod) {
      return db
        .select()
        .from(schema.oyunSkorlari)
        .where(eq(schema.oyunSkorlari.mod, mod))
        .orderBy(desc(schema.oyunSkorlari.skor))
        .all();
    }
    return db
      .select()
      .from(schema.oyunSkorlari)
      .orderBy(desc(schema.oyunSkorlari.skor))
      .all();
  } catch {
    return [];
  }
}
