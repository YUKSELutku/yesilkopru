import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";

export const firmalar = sqliteTable("firmalar", {
  id: text("id").primaryKey(),
  unvan: text("unvan").notNull(),
  vergiNo: text("vergi_no"),
  sektor: text("sektor").notNull(),
  calisanSayisi: integer("calisan_sayisi"),
  ciroAraligi: text("ciro_araligi"),
  uretimHacmi: real("uretim_hacmi"),
  uretimBirimi: text("uretim_birimi"),
  adres: text("adres"),
  lat: real("lat"),
  lng: real("lng"),
  faaliyetSiniri: text("faaliyet_siniri"),
  iletisimKisi: text("iletisim_kisi"),
  iletisimTelefon: text("iletisim_telefon"),
  olusturmaTarihi: integer("olusturma_tarihi", { mode: "timestamp" }).notNull(),
});

export const karbonRaporlari = sqliteTable("karbon_raporlari", {
  id: text("id").primaryKey(),
  firmaId: text("firma_id")
    .references(() => firmalar.id)
    .notNull(),
  donemBaslangic: integer("donem_baslangic", { mode: "timestamp" }).notNull(),
  donemBitis: integer("donem_bitis", { mode: "timestamp" }).notNull(),
  scope1Data: text("scope1_data", { mode: "json" }).notNull(),
  scope2Data: text("scope2_data", { mode: "json" }).notNull(),
  scope3Data: text("scope3_data", { mode: "json" }).notNull(),
  sonuc: text("sonuc", { mode: "json" }).notNull(),
  scope1Total: real("scope1_total").notNull(),
  scope2Total: real("scope2_total").notNull(),
  scope3Total: real("scope3_total").notNull(),
  toplamEmisyon: real("toplam_emisyon").notNull(),
  veriKalitesi: text("veri_kalitesi", { mode: "json" }).notNull(),
  belirsizlik: real("belirsizlik").notNull(),
  notlar: text("notlar"),
  olusturmaTarihi: integer("olusturma_tarihi", { mode: "timestamp" }).notNull(),
});

export const ilanlar = sqliteTable("ilanlar", {
  id: text("id").primaryKey(),
  firmaId: text("firma_id")
    .references(() => firmalar.id)
    .notNull(),
  tip: text("tip").notNull(),
  kategori: text("kategori").notNull(),
  baslik: text("baslik").notNull(),
  miktar: real("miktar").notNull(),
  birim: text("birim").notNull(),
  siklik: text("siklik").notNull(),
  kalite: text("kalite"),
  mevcutBertaraf: text("mevcut_bertaraf"),
  mevcutBertarafMaliyeti: real("mevcut_bertaraf_maliyeti"),
  aciklama: text("aciklama"),
  fotoBase64: text("foto_base64"),
  lat: real("lat").notNull(),
  lng: real("lng").notNull(),
  durum: text("durum").notNull().default("aktif"),
  yayinTarihi: integer("yayin_tarihi", { mode: "timestamp" }).notNull(),
});

export const eslesmeler = sqliteTable("eslesmeler", {
  id: text("id").primaryKey(),
  ilan1Id: text("ilan1_id")
    .references(() => ilanlar.id)
    .notNull(),
  ilan2Id: text("ilan2_id")
    .references(() => ilanlar.id)
    .notNull(),
  uyumSkoru: real("uyum_skoru").notNull(),
  mesafeKm: real("mesafe_km").notNull(),
  co2Tasarrufu: real("co2_tasarrufu").notNull(),
  ekonomikFayda: real("ekonomik_fayda").notNull(),
  durum: text("durum").notNull().default("onerildi"),
  olusturmaTarihi: integer("olusturma_tarihi", { mode: "timestamp" }).notNull(),
});

export const oyunSkorlari = sqliteTable("oyun_skorlari", {
  id: text("id").primaryKey(),
  oyuncuAdi: text("oyuncu_adi").notNull(),
  mod: text("mod").notNull(),
  skor: integer("skor").notNull(),
  tur: integer("tur").notNull(),
  toplamEmisyon: real("toplam_emisyon").notNull(),
  toplamKar: real("toplam_kar").notNull(),
  memnuniyet: integer("memnuniyet").notNull(),
  rozetler: text("rozetler", { mode: "json" }),
  olusturmaTarihi: integer("olusturma_tarihi", { mode: "timestamp" }).notNull(),
});

export const istatistikler = sqliteTable("istatistikler", {
  anahtar: text("anahtar").primaryKey(),
  deger: real("deger").notNull(),
});

export type Firma = typeof firmalar.$inferSelect;
export type FirmaInsert = typeof firmalar.$inferInsert;
export type KarbonRapor = typeof karbonRaporlari.$inferSelect;
export type KarbonRaporInsert = typeof karbonRaporlari.$inferInsert;
export type Ilan = typeof ilanlar.$inferSelect;
export type IlanInsert = typeof ilanlar.$inferInsert;
export type Eslesme = typeof eslesmeler.$inferSelect;
export type EslesmeInsert = typeof eslesmeler.$inferInsert;
export type OyunSkor = typeof oyunSkorlari.$inferSelect;
export type OyunSkorInsert = typeof oyunSkorlari.$inferInsert;
