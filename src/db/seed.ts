import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { db, schema } from "./index";
import { eq } from "drizzle-orm";

const SEED_DIR = path.join(process.cwd(), "public", "seed");

function readJson<T>(name: string): T {
  return JSON.parse(fs.readFileSync(path.join(SEED_DIR, name), "utf8"));
}

type SeedFirma = {
  id: string;
  unvan: string;
  vergiNo: string;
  sektor: string;
  calisanSayisi: number;
  ciroAraligi: string;
  uretimHacmi: number;
  uretimBirimi: string;
  adres: string;
  lat: number;
  lng: number;
  faaliyetSiniri: string;
  iletisimKisi: string;
  iletisimTelefon: string;
};

type SeedIlan = {
  id: string;
  firmaId: string;
  tip: string;
  kategori: string;
  baslik: string;
  miktar: number;
  birim: string;
  siklik: string;
  kalite: string;
  mevcutBertaraf: string;
  mevcutBertarafMaliyeti: number;
  aciklama: string;
  lat: number;
  lng: number;
  durum: string;
};

async function clearAll() {
  console.log("→ Mevcut veriler temizleniyor...");
  db.delete(schema.eslesmeler).run();
  db.delete(schema.karbonRaporlari).run();
  db.delete(schema.oyunSkorlari).run();
  db.delete(schema.ilanlar).run();
  db.delete(schema.firmalar).run();
  db.delete(schema.istatistikler).run();
}

async function seedFirmalar() {
  const data = readJson<SeedFirma[]>("seed-firms.json");
  for (const f of data) {
    db.insert(schema.firmalar)
      .values({
        ...f,
        olusturmaTarihi: new Date(),
      })
      .run();
  }
  console.log(`✓ ${data.length} firma eklendi.`);
}

async function seedIlanlar() {
  const data = readJson<SeedIlan[]>("seed-listings.json");
  const now = Date.now();
  for (let i = 0; i < data.length; i++) {
    const il = data[i];
    db.insert(schema.ilanlar)
      .values({
        ...il,
        yayinTarihi: new Date(now - i * 1000 * 60 * 60 * 24 * 2),
      })
      .run();
  }
  console.log(`✓ ${data.length} ilan eklendi.`);
}

async function seedDemoRaporlar() {
  const firmalar = ["firma-001", "firma-002", "firma-003"];
  const sektorler = ["Tekstil", "Gıda", "Makine"];
  const baselineEmisyon = [1640, 1280, 1450];
  for (let i = 0; i < firmalar.length; i++) {
    const fid = firmalar[i];
    const total = baselineEmisyon[i];
    const s1 = total * 0.25;
    const s2 = total * 0.40;
    const s3 = total * 0.35;
    const sonuc = {
      scope1: {
        total: s1,
        breakdown: [
          { source: "Doğalgaz (sabit)", tCO2e: s1 * 0.6, pct: 60 },
          { source: "Dizel (filo)", tCO2e: s1 * 0.3, pct: 30 },
          { source: "Soğutucu kaçağı", tCO2e: s1 * 0.1, pct: 10 },
        ],
        kategori: {
          sabit: s1 * 0.6,
          hareketli: s1 * 0.3,
          proses: 0,
          kacak: s1 * 0.1,
        },
      },
      scope2: { total: s2, locationBased: s2, marketBased: s2 * 0.9, breakdown: [{ source: "Şebeke elektrik", tCO2e: s2, pct: 100 }] },
      scope3: {
        total: s3,
        categories: [
          { id: "K1", name: "Satın alınan mal/hizmet", tCO2e: s3 * 0.4, included: true },
          { id: "K4", name: "Yukarı taşıma", tCO2e: s3 * 0.2, included: true },
          { id: "K6", name: "İş seyahati", tCO2e: s3 * 0.1, included: true },
          { id: "K7", name: "Çalışan ulaşımı", tCO2e: s3 * 0.15, included: true },
          { id: "K5", name: "Atıklar", tCO2e: s3 * 0.15, included: true },
        ],
      },
      totalGross: total,
      emissionIntensity: { perEmployee: total / 150, perRevenue: 0, perOutput: 0 },
      uncertainty: { low: total * 0.95, medium: total, high: total * 1.08 },
    };
    db.insert(schema.karbonRaporlari)
      .values({
        id: `rapor-demo-${i + 1}`,
        firmaId: fid,
        donemBaslangic: new Date(Date.now() - 1000 * 60 * 60 * 24 * 365),
        donemBitis: new Date(),
        scope1Data: { dogalgaz_m3: s1 / 0.00204 } as never,
        scope2Data: { elektrik_kWh: s2 / 0.000442, sebeke: "TR_grid_2024" } as never,
        scope3Data: {} as never,
        sonuc: sonuc as never,
        scope1Total: s1,
        scope2Total: s2,
        scope3Total: s3,
        toplamEmisyon: total,
        veriKalitesi: { ortalama: 3 } as never,
        belirsizlik: 8,
        notlar: `Demo rapor: ${sektorler[i]} sektörü için örnek karbon ayak izi hesabı.`,
        olusturmaTarihi: new Date(Date.now() - 1000 * 60 * 60 * 24 * (10 - i * 3)),
      })
      .run();
  }
  console.log(`✓ 3 demo karbon raporu eklendi.`);
}

async function seedDemoEslesmeler() {
  const matches = [
    { ilan1: "ilan-001", ilan2: "ilan-007", co2: 3.8, fayda: 32000, mesafe: 2.4 },
    { ilan1: "ilan-003", ilan2: "ilan-020", co2: 9.7, fayda: 92000, mesafe: 3.2 },
    { ilan1: "ilan-009", ilan2: "ilan-025", co2: 5.2, fayda: 48000, mesafe: 3.0 },
    { ilan1: "ilan-006", ilan2: "ilan-008", co2: 2.1, fayda: 22000, mesafe: 4.5 },
    { ilan1: "ilan-013", ilan2: "ilan-030", co2: 1.9, fayda: 18000, mesafe: 1.8 },
  ];
  for (const m of matches) {
    db.insert(schema.eslesmeler)
      .values({
        id: randomUUID(),
        ilan1Id: m.ilan1,
        ilan2Id: m.ilan2,
        uyumSkoru: 82 + Math.random() * 12,
        mesafeKm: m.mesafe,
        co2Tasarrufu: m.co2,
        ekonomikFayda: m.fayda,
        durum: "onaylandi",
        olusturmaTarihi: new Date(Date.now() - 1000 * 60 * 60 * 24 * Math.floor(Math.random() * 30)),
      })
      .run();
  }
  console.log(`✓ ${matches.length} demo eşleşme eklendi.`);
}

async function seedDemoSkorlar() {
  const scores = [
    { ad: "Ali Y.", mod: "senaryo_1", skor: 2450, tur: 30 },
    { ad: "Zeynep K.", mod: "senaryo_1", skor: 2280, tur: 30 },
    { ad: "Mehmet B.", mod: "senaryo_2", skor: 2120, tur: 30 },
    { ad: "Ayşe D.", mod: "senaryo_3", skor: 1980, tur: 30 },
    { ad: "Burak O.", mod: "serbest", skor: 1850, tur: 30 },
    { ad: "Selin A.", mod: "egitim", skor: 1600, tur: 30 },
    { ad: "Onur K.", mod: "senaryo_2", skor: 1720, tur: 30 },
    { ad: "Defne P.", mod: "serbest", skor: 1490, tur: 30 },
  ];
  for (const s of scores) {
    db.insert(schema.oyunSkorlari)
      .values({
        id: randomUUID(),
        oyuncuAdi: s.ad,
        mod: s.mod,
        skor: s.skor,
        tur: s.tur,
        toplamEmisyon: 40 + Math.random() * 40,
        toplamKar: 4500 + Math.random() * 3000,
        memnuniyet: 55 + Math.floor(Math.random() * 35),
        rozetler: [] as never,
        olusturmaTarihi: new Date(Date.now() - 1000 * 60 * 60 * 24 * Math.floor(Math.random() * 30)),
      })
      .run();
  }
  console.log(`✓ ${scores.length} demo oyun skoru eklendi.`);
}

async function initStats() {
  const totalCo2 = db
    .select()
    .from(schema.eslesmeler)
    .where(eq(schema.eslesmeler.durum, "onaylandi"))
    .all()
    .reduce((acc, m) => acc + m.co2Tasarrufu, 0);

  const stats: Array<[string, number]> = [
    ["kumulatif_co2_tasarrufu", totalCo2],
    ["seed_versiyon", 1],
  ];
  for (const [k, v] of stats) {
    db.insert(schema.istatistikler)
      .values({ anahtar: k, deger: v })
      .onConflictDoUpdate({ target: schema.istatistikler.anahtar, set: { deger: v } })
      .run();
  }
  console.log(`✓ İstatistikler başlatıldı.`);
}

async function main() {
  console.log("→ Seed başlatılıyor...");
  await clearAll();
  await seedFirmalar();
  await seedIlanlar();
  await seedDemoRaporlar();
  await seedDemoEslesmeler();
  await seedDemoSkorlar();
  await initStats();
  console.log("✓ Seed tamamlandı.");
  process.exit(0);
}

main().catch((err) => {
  console.error("✗ Seed hatası:", err);
  process.exit(1);
});
