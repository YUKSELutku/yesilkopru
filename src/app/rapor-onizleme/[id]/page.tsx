import { notFound } from "next/navigation";
import { Leaf } from "lucide-react";
import { getRapor } from "@/db/queries";
import { compareToBenchmark } from "@/lib/carbon/benchmark";
import { selectRecommendations } from "@/lib/carbon/recommendations";
import type { EmissionResult, Scope1Input, Scope2Input, DataQualityItem } from "@/lib/carbon/types";
import { formatDate, formatNumber, pct } from "@/lib/utils";
import { factors } from "@/lib/carbon/factors";

export const dynamic = "force-dynamic";

const CBAM_SEKTORLERI = ["Metal", "Kimya", "Cam-Seramik", "Tekstil"];

export default async function RaporOnizleme({ params }: { params: { id: string } }) {
  const data = await getRapor(params.id);
  if (!data) notFound();
  const { rapor, firma } = data;
  const sonuc = rapor.sonuc as EmissionResult;
  const benchmark = compareToBenchmark(rapor.toplamEmisyon, firma?.sektor ?? "Diğer");
  const recs = selectRecommendations(sonuc);
  const cbamUygulanir = CBAM_SEKTORLERI.includes(firma?.sektor ?? "");
  const s1Input = rapor.scope1Data as Scope1Input;
  const s2Input = rapor.scope2Data as Scope2Input;
  const veriKalitesi = rapor.veriKalitesi as DataQualityItem[];

  return (
    <div className="bg-white text-slate-900" style={{ fontFamily: "Inter, sans-serif" }}>
      {/* SAYFA 1: KAPAK */}
      <Section>
        <div className="flex h-[260mm] flex-col items-center justify-center text-center">
          <div className="mb-12 flex items-center gap-3">
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-700 text-white">
              <Leaf className="h-8 w-8" />
            </span>
            <span className="text-2xl font-bold text-emerald-700">YeşilKöprü</span>
          </div>
          <p className="mb-2 text-sm uppercase tracking-[0.3em] text-slate-500">
            Kurumsal Karbon Ayak İzi
          </p>
          <h1 className="text-balance text-4xl font-bold leading-tight text-slate-900">
            {firma?.unvan ?? "Firma"}
          </h1>
          <p className="mt-3 text-base text-slate-500">
            {firma?.sektor ?? "—"} Sektörü · {firma?.adres ?? "—"}
          </p>
          <div className="mt-12 inline-block rounded-2xl border border-emerald-200 bg-emerald-50 px-6 py-3">
            <p className="text-sm font-medium text-emerald-700">Raporlama Dönemi</p>
            <p className="mt-1 text-lg font-bold text-emerald-900">
              {formatDate(rapor.donemBaslangic, "d MMMM yyyy")} —{" "}
              {formatDate(rapor.donemBitis, "d MMMM yyyy")}
            </p>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-12 text-xs text-slate-500">
            <div>
              <p className="font-semibold uppercase tracking-wider">Hazırlanma Tarihi</p>
              <p className="mt-1 text-sm text-slate-700">{formatDate(rapor.olusturmaTarihi)}</p>
            </div>
            <div>
              <p className="font-semibold uppercase tracking-wider">Rapor No</p>
              <p className="mt-1 font-mono text-sm text-slate-700">{rapor.id}</p>
            </div>
          </div>
          <div className="mt-12 max-w-md rounded-xl border border-slate-200 bg-slate-50 p-4 text-center text-xs text-slate-600">
            <p className="font-semibold text-slate-700">Uyumluluk</p>
            <p className="mt-1">
              GHG Protocol Corporate Standard · ISO 14064-1:2018 · CSRD/ESRS uyumlu
            </p>
          </div>
          <p className="mt-auto text-[10px] text-slate-400">
            Bu rapor YeşilKöprü Portalı tarafından otomatik olarak üretilmiştir.
          </p>
        </div>
      </Section>

      {/* SAYFA 2: YÖNETİCİ ÖZETİ */}
      <Section title="1. Yönetici Özeti" pageNo={2}>
        <div className="grid grid-cols-3 gap-4">
          <KpiBox label="Toplam Emisyon" value={`${formatNumber(rapor.toplamEmisyon, 1)} tCO₂e`} />
          <KpiBox
            label="Sektör Sapması"
            value={`${benchmark.sapmaYuzde > 0 ? "+" : ""}${formatNumber(benchmark.sapmaYuzde, 1)}%`}
            tone={benchmark.sapmaYuzde > 0 ? "red" : "green"}
          />
          <KpiBox label="Çalışan Başına" value={`${formatNumber(sonuc.emissionIntensity.perEmployee, 2)} t`} />
        </div>

        <div className="mt-6 grid grid-cols-3 gap-4">
          <ScopeStat label="Scope 1" value={rapor.scope1Total} total={rapor.toplamEmisyon} color="#047857" />
          <ScopeStat label="Scope 2" value={rapor.scope2Total} total={rapor.toplamEmisyon} color="#3B82F6" />
          <ScopeStat label="Scope 3" value={rapor.scope3Total} total={rapor.toplamEmisyon} color="#F59E0B" />
        </div>

        <SubTitle>Önemli Bulgular</SubTitle>
        <ul className="space-y-2 text-sm text-slate-700">
          <li className="flex gap-2">
            <span className="text-emerald-600">▸</span>
            <span>
              Toplam karbon ayak izi <strong>{formatNumber(rapor.toplamEmisyon, 1)} ton CO₂e</strong>,
              sektör ortalamasının {benchmark.sapmaYuzde > 0 ? "üzerinde" : "altında"} (
              {formatNumber(Math.abs(benchmark.sapmaYuzde), 1)}% sapma).
            </span>
          </li>
          <li className="flex gap-2">
            <span className="text-emerald-600">▸</span>
            <span>
              En büyük katkı:{" "}
              <strong>
                Scope {rapor.scope1Total > rapor.scope2Total && rapor.scope1Total > rapor.scope3Total ? "1" : rapor.scope2Total > rapor.scope3Total ? "2" : "3"}
              </strong>{" "}
              ile toplam emisyonun{" "}
              <strong>
                %{formatNumber(Math.max(pct(rapor.scope1Total, rapor.toplamEmisyon), pct(rapor.scope2Total, rapor.toplamEmisyon), pct(rapor.scope3Total, rapor.toplamEmisyon)), 0)}
              </strong>
              &apos;i.
            </span>
          </li>
          <li className="flex gap-2">
            <span className="text-emerald-600">▸</span>
            <span>
              Belirsizlik bandı <strong>±{formatNumber(rapor.belirsizlik, 1)}%</strong>; sonuç{" "}
              {formatNumber(sonuc.uncertainty.low, 1)} – {formatNumber(sonuc.uncertainty.high, 1)} ton
              CO₂e aralığındadır.
            </span>
          </li>
          <li className="flex gap-2">
            <span className="text-emerald-600">▸</span>
            <span>
              Bu rapordaki önerilerin uygulanması ile tahmini <strong>%30-45 emisyon azaltımı</strong>{" "}
              mümkündür (3-5 yıllık vadede).
            </span>
          </li>
        </ul>
      </Section>

      {/* SAYFA 3: FİRMA PROFİLİ */}
      <Section title="2. Firma Profili" pageNo={3}>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
          <table className="w-full text-sm">
            <tbody className="divide-y divide-slate-200">
              <Row label="Unvan" value={firma?.unvan ?? "—"} />
              <Row label="Vergi Kimlik No" value={firma?.vergiNo ?? "—"} />
              <Row label="Sektör" value={firma?.sektor ?? "—"} />
              <Row label="Çalışan Sayısı" value={`${formatNumber(firma?.calisanSayisi ?? 0, 0)}`} />
              <Row label="Ciro Aralığı" value={firma?.ciroAraligi ? `${firma.ciroAraligi} ₺` : "—"} />
              <Row
                label="Üretim Hacmi"
                value={
                  firma?.uretimHacmi
                    ? `${formatNumber(firma.uretimHacmi, 0)} ${firma.uretimBirimi ?? ""}`
                    : "—"
                }
              />
              <Row label="Adres" value={firma?.adres ?? "—"} />
              <Row label="Koordinat" value={`${firma?.lat}, ${firma?.lng}`} />
              <Row label="Faaliyet Sınırları Yaklaşımı" value={firma?.faaliyetSiniri ?? "—"} />
              <Row
                label="Raporlama Dönemi"
                value={`${formatDate(rapor.donemBaslangic)} — ${formatDate(rapor.donemBitis)}`}
              />
            </tbody>
          </table>
        </div>
      </Section>

      {/* SAYFA 4: METODOLOJİ */}
      <Section title="3. Metodoloji" pageNo={4}>
        <SubTitle>Standart Referansları</SubTitle>
        <ul className="ml-4 list-disc space-y-1 text-sm text-slate-700">
          <li>GHG Protocol Corporate Accounting and Reporting Standard (Revised, 2004)</li>
          <li>GHG Protocol Scope 2 Guidance (2015)</li>
          <li>GHG Protocol Corporate Value Chain (Scope 3) Standard (2011)</li>
          <li>ISO 14064-1:2018 — Greenhouse gases (Part 1)</li>
          <li>ISO 14064-3:2019 — Doğrulama prensipleri (referans)</li>
        </ul>

        <SubTitle>Hesaplama Yaklaşımı</SubTitle>
        <p className="text-sm text-slate-700">
          Tüm sera gazı emisyonları <strong>faaliyet verisi × emisyon faktörü</strong> formülü ile
          hesaplanmıştır. Sonuçlar küresel ısınma potansiyeli (GWP) ile çarpılarak ton CO₂ eşdeğeri
          (tCO₂e) cinsinden ifade edilmiştir. CO₂, CH₄, N₂O, HFC, PFC, SF₆ ve NF₃ gazları kapsam
          içindedir.
        </p>

        <SubTitle>Emisyon Faktör Kaynakları</SubTitle>
        <ul className="ml-4 list-disc space-y-1 text-sm text-slate-700">
          <li>
            <strong>Elektrik (TR):</strong> TEİAŞ 2023 raporu, ulusal şebeke ortalaması ~0.442 kg
            CO₂e/kWh
          </li>
          <li>
            <strong>Yakıt yanması:</strong> DEFRA 2024 Greenhouse Gas Reporting Conversion Factors
          </li>
          <li>
            <strong>Proses emisyonları:</strong> IPCC AR6, Türkiye Ulusal Sera Gazı Envanteri
          </li>
          <li>
            <strong>Soğutucu gazlar:</strong> IPCC AR6 GWP100 değerleri
          </li>
          <li>
            <strong>Lojistik:</strong> DEFRA 2024 (ton-km bazlı)
          </li>
        </ul>

        <SubTitle>Önemli Varsayımlar ve Sınırlandırmalar</SubTitle>
        <ul className="ml-4 list-disc space-y-1 text-sm text-slate-700">
          <li>
            Scope 3 K2 (sermaye malları), K8 (yukarı kiralanan varlıklar), K10 (satılan ürünlerin
            işlenmesi), K13-K15 (aşağı kiralama, franchise, yatırımlar) kategorileri kapsam dışında
            tutulmuştur.
          </li>
          <li>
            Biyokütle yanmasından kaynaklanan biyojenik CO₂ ayrı raporlanmış, brüt envantere dahil
            edilmemiştir.
          </li>
          <li>
            Harcama bazlı tahminlerde (Scope 3 K1) yüksek belirsizlik bulunmaktadır (±%18).
          </li>
        </ul>
      </Section>

      {/* SAYFA 5: OPERASYONEL SINIRLAR */}
      <Section title="4. Operasyonel Sınırlar" pageNo={5}>
        <SubTitle>Konsolidasyon Yaklaşımı</SubTitle>
        <p className="text-sm text-slate-700">
          GHG Protocol&apos;e göre üç konsolidasyon yaklaşımı mevcuttur: Eşitlik payı, finansal
          kontrol ve operasyonel kontrol. Bu rapor{" "}
          <strong>{firma?.faaliyetSiniri ?? "Operasyonel kontrol"}</strong> yaklaşımıyla
          hazırlanmıştır.
        </p>

        <SubTitle>Coğrafi Kapsam</SubTitle>
        <p className="text-sm text-slate-700">
          {firma?.adres ?? "—"} adresinde bulunan tüm operasyonlar kapsama dahildir.
        </p>

        <SubTitle>Zaman Kapsamı</SubTitle>
        <p className="text-sm text-slate-700">
          {formatDate(rapor.donemBaslangic, "d MMMM yyyy")} — {formatDate(rapor.donemBitis, "d MMMM yyyy")}{" "}
          ({Math.round((rapor.donemBitis.getTime() - rapor.donemBaslangic.getTime()) / (1000 * 60 * 60 * 24))}{" "}
          gün)
        </p>

        <SubTitle>Dahil Edilen Sera Gazları</SubTitle>
        <div className="grid grid-cols-4 gap-2 text-xs">
          {[
            ["CO₂", "Karbondioksit"],
            ["CH₄", "Metan"],
            ["N₂O", "Diazot oksit"],
            ["HFC", "Hidroflorokarbonlar"],
            ["PFC", "Perflorokarbonlar"],
            ["SF₆", "Sülfür hekzaflorür"],
            ["NF₃", "Azot triflörür"],
            ["Biyojenik CO₂", "Ayrı raporlanır"],
          ].map(([sym, ad]) => (
            <div key={sym} className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1.5">
              <p className="font-bold text-slate-800">{sym}</p>
              <p className="text-[10px] text-slate-500">{ad}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* SAYFA 6: SCOPE 1 */}
      <Section title="5. Scope 1 — Doğrudan Emisyonlar" pageNo={6}>
        <DefinitionBox>
          Scope 1, kuruluşun kontrolündeki kaynaklardan doğrudan salınan sera gazlarını kapsar:
          sabit yanma (kazanlar, fırınlar), hareketli yanma (filo), proses emisyonları ve kaçak
          emisyonlar (soğutucu gazlar).
        </DefinitionBox>

        <DetailTable
          headers={["Kaynak", "Faaliyet Verisi", "Emisyon Faktörü", "tCO₂e", "Pay"]}
          rows={(() => {
            const items: string[][] = [];
            if (s1Input.dogalgaz_m3)
              items.push([
                "Doğalgaz (sabit)",
                `${formatNumber(s1Input.dogalgaz_m3, 0)} m³`,
                `${factors.sabit_yanma.dogalgaz.deger} kg/m³`,
                formatNumber((s1Input.dogalgaz_m3 * factors.sabit_yanma.dogalgaz.deger) / 1000, 2),
                `${formatNumber(pct((s1Input.dogalgaz_m3 * factors.sabit_yanma.dogalgaz.deger) / 1000, sonuc.scope1.total), 1)}%`,
              ]);
            if (s1Input.dizel_L)
              items.push([
                "Dizel (filo)",
                `${formatNumber(s1Input.dizel_L, 0)} L`,
                `${factors.hareketli_yanma.dizel.deger} kg/L`,
                formatNumber((s1Input.dizel_L * factors.hareketli_yanma.dizel.deger) / 1000, 2),
                `${formatNumber(pct((s1Input.dizel_L * factors.hareketli_yanma.dizel.deger) / 1000, sonuc.scope1.total), 1)}%`,
              ]);
            if (s1Input.benzin_L)
              items.push([
                "Benzin (filo)",
                `${formatNumber(s1Input.benzin_L, 0)} L`,
                `${factors.hareketli_yanma.benzin.deger} kg/L`,
                formatNumber((s1Input.benzin_L * factors.hareketli_yanma.benzin.deger) / 1000, 2),
                `${formatNumber(pct((s1Input.benzin_L * factors.hareketli_yanma.benzin.deger) / 1000, sonuc.scope1.total), 1)}%`,
              ]);
            if (s1Input.sogutucu_sizinti_kg && s1Input.sogutucu_tipi) {
              const gwp = factors.sogutucu_GWP[s1Input.sogutucu_tipi];
              items.push([
                `Soğutucu (${s1Input.sogutucu_tipi})`,
                `${s1Input.sogutucu_sizinti_kg} kg`,
                `GWP ${gwp}`,
                formatNumber((s1Input.sogutucu_sizinti_kg * gwp) / 1000, 2),
                `${formatNumber(pct((s1Input.sogutucu_sizinti_kg * gwp) / 1000, sonuc.scope1.total), 1)}%`,
              ]);
            }
            return items;
          })()}
          totalRow={["TOPLAM", "", "", formatNumber(sonuc.scope1.total, 2), "100%"]}
        />

        <SubTitle>Kategori Dağılımı</SubTitle>
        <div className="grid grid-cols-4 gap-2 text-xs">
          {Object.entries(sonuc.scope1.kategori).map(([k, v]) => (
            <div key={k} className="rounded-lg border border-slate-200 p-3">
              <p className="capitalize text-slate-500">{k}</p>
              <p className="text-lg font-bold">{formatNumber(v, 1)}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* SAYFA 7: SCOPE 2 */}
      <Section title="6. Scope 2 — Dolaylı Enerji Emisyonları" pageNo={7}>
        <DefinitionBox>
          Scope 2, satın alınan elektrik, buhar, ısı ve soğutmanın üretiminden kaynaklanan
          emisyonları kapsar. GHG Protocol hem location-based (şebeke ortalaması) hem de
          market-based (sözleşmeli tedarik) yaklaşımıyla raporlamayı önerir.
        </DefinitionBox>

        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-xl border border-slate-200 p-4">
            <p className="text-xs uppercase text-slate-500">Location-based</p>
            <p className="text-2xl font-bold">{formatNumber(sonuc.scope2.locationBased, 2)} tCO₂e</p>
            <p className="mt-1 text-xs text-slate-500">
              Türkiye ulusal şebeke ortalama faktörü: 0.442 kg/kWh
            </p>
          </div>
          <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-4">
            <p className="text-xs uppercase text-emerald-700">Market-based</p>
            <p className="text-2xl font-bold text-emerald-900">
              {formatNumber(sonuc.scope2.marketBased, 2)} tCO₂e
            </p>
            <p className="mt-1 text-xs text-emerald-700">
              Tedarik: {sonuc.scope2.sebeke === "TR_yesil_sertifikali" ? "Yeşil sertifikalı (I-REC)" : sonuc.scope2.sebeke === "TR_karma" ? "Karma tedarik" : "Ulusal şebeke"}
            </p>
          </div>
        </div>

        <DetailTable
          headers={["Enerji Türü", "Miktar", "Faktör", "tCO₂e"]}
          rows={(() => {
            const r: string[][] = [];
            if (s2Input.elektrik_kWh)
              r.push([
                "Elektrik",
                `${formatNumber(s2Input.elektrik_kWh, 0)} kWh`,
                `${factors.elektrik[s2Input.sebeke ?? "TR_grid_2024"].deger} kg/kWh`,
                formatNumber(
                  (s2Input.elektrik_kWh * factors.elektrik[s2Input.sebeke ?? "TR_grid_2024"].deger) / 1000,
                  2,
                ),
              ]);
            if (s2Input.buhar_GJ)
              r.push([
                "Buhar",
                `${formatNumber(s2Input.buhar_GJ, 0)} GJ`,
                `${factors.satin_alinan_enerji.buhar_GJ.deger} kg/GJ`,
                formatNumber((s2Input.buhar_GJ * factors.satin_alinan_enerji.buhar_GJ.deger) / 1000, 2),
              ]);
            if (s2Input.isi_GJ)
              r.push([
                "Isı",
                `${formatNumber(s2Input.isi_GJ, 0)} GJ`,
                `${factors.satin_alinan_enerji.isi_GJ.deger} kg/GJ`,
                formatNumber((s2Input.isi_GJ * factors.satin_alinan_enerji.isi_GJ.deger) / 1000, 2),
              ]);
            return r;
          })()}
          totalRow={["TOPLAM", "", "", formatNumber(sonuc.scope2.total, 2)]}
        />
      </Section>

      {/* SAYFA 8: SCOPE 3 */}
      <Section title="7. Scope 3 — Değer Zinciri Emisyonları" pageNo={8}>
        <DefinitionBox>
          Scope 3, kuruluşun değer zincirinden kaynaklanan dolaylı emisyonların 15 kategorisini
          kapsar (8 yukarı yönlü, 7 aşağı yönlü). Genellikle toplam emisyonun %70-90&apos;ı bu
          kapsamdadır.
        </DefinitionBox>

        <DetailTable
          headers={["Kategori", "Açıklama", "Durum", "tCO₂e"]}
          rows={sonuc.scope3.categories.map((c) => [
            c.id,
            c.name,
            c.included ? "Dahil" : "Hariç",
            c.included ? formatNumber(c.tCO2e, 2) : "—",
          ])}
          totalRow={["TOPLAM", "", "", formatNumber(sonuc.scope3.total, 2)]}
        />

        <SubTitle>Yukarı Yönlü vs Aşağı Yönlü</SubTitle>
        <p className="text-sm text-slate-700">
          K1-K8 yukarı yönlü (upstream): tedarik zincirine yönelik. K9-K15 aşağı yönlü (downstream):
          satılan ürünlerin ve hizmetlerin kullanımı ile ilgili.
        </p>
      </Section>

      {/* SAYFA 9: CBAM */}
      {cbamUygulanir ? (
        <Section title="8. CBAM Uyumluluk Tablosu" pageNo={9}>
          <DefinitionBox tone="amber">
            <strong>Karbon Sınır Düzenleme Mekanizması (CBAM)</strong>: AB&apos;nin ithalat
            ürünlerine gömülü karbon için uyguladığı sınır tarifesi. 2026&apos;dan itibaren tam
            yürürlükte. {firma?.sektor} sektörü kapsamdadır.
          </DefinitionBox>

          <table className="mt-4 w-full text-xs">
            <thead className="bg-slate-100">
              <tr className="text-left">
                <th className="p-2">Bilgi</th>
                <th className="p-2">Değer</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              <Row label="Üretim tesisi adı" value={firma?.unvan ?? "—"} />
              <Row label="Tesis adresi" value={firma?.adres ?? "—"} />
              <Row
                label="Doğrudan emisyonlar (Scope 1)"
                value={`${formatNumber(rapor.scope1Total, 2)} tCO₂e`}
              />
              <Row
                label="Birim ürün başına gömülü emisyon (doğrudan)"
                value={
                  firma?.uretimHacmi
                    ? `${formatNumber(rapor.scope1Total / firma.uretimHacmi, 3)} tCO₂e/birim`
                    : "—"
                }
              />
              <Row
                label="Dolaylı emisyonlar (Scope 2, elektrik)"
                value={`${formatNumber(rapor.scope2Total, 2)} tCO₂e`}
              />
              <Row
                label="Birim ürün başına dolaylı emisyon"
                value={
                  firma?.uretimHacmi
                    ? `${formatNumber(rapor.scope2Total / firma.uretimHacmi, 3)} tCO₂e/birim`
                    : "—"
                }
              />
              <Row label="CN kodu (örnek)" value="—" />
              <Row label="Doğrulama durumu" value="Henüz doğrulanmadı" />
            </tbody>
          </table>
        </Section>
      ) : null}

      {/* SAYFA 10: KARŞILAŞTIRMA */}
      <Section
        title={`${cbamUygulanir ? "9" : "8"}. Karşılaştırmalı Analiz`}
        pageNo={cbamUygulanir ? 10 : 9}
      >
        <table className="w-full text-sm">
          <thead className="bg-slate-100">
            <tr>
              <th className="p-2 text-left">Referans</th>
              <th className="p-2 text-right">Değer (tCO₂e)</th>
              <th className="p-2 text-right">Sapma</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            <tr>
              <td className="p-2 font-semibold">Bu rapor</td>
              <td className="p-2 text-right font-bold">{formatNumber(rapor.toplamEmisyon, 1)}</td>
              <td className="p-2 text-right">—</td>
            </tr>
            <tr>
              <td className="p-2">{firma?.sektor} sektör ortalaması (TR)</td>
              <td className="p-2 text-right">{formatNumber(benchmark.sektorOrtalama, 0)}</td>
              <td
                className={`p-2 text-right font-semibold ${benchmark.sapmaYuzde > 0 ? "text-red-600" : "text-emerald-600"}`}
              >
                {benchmark.sapmaYuzde > 0 ? "+" : ""}
                {formatNumber(benchmark.sapmaYuzde, 1)}%
              </td>
            </tr>
            <tr>
              <td className="p-2">{firma?.sektor} AB ortalaması</td>
              <td className="p-2 text-right">{formatNumber(benchmark.abOrtalama, 0)}</td>
              <td className="p-2 text-right">
                {formatNumber(((rapor.toplamEmisyon - benchmark.abOrtalama) / benchmark.abOrtalama) * 100, 1)}%
              </td>
            </tr>
            <tr>
              <td className="p-2">Türkiye sanayi geneli</td>
              <td className="p-2 text-right">{formatNumber(benchmark.trSanayi, 0)}</td>
              <td className="p-2 text-right">—</td>
            </tr>
            <tr>
              <td className="p-2">AB sanayi geneli</td>
              <td className="p-2 text-right">{formatNumber(benchmark.abSanayi, 0)}</td>
              <td className="p-2 text-right">—</td>
            </tr>
          </tbody>
        </table>

        <SubTitle>Scope Dağılım Kıyaslaması</SubTitle>
        <p className="text-xs text-slate-600">
          Sektör tipik dağılımı: Scope 1 %{benchmark.scopeDagilim.scope1} · Scope 2 %
          {benchmark.scopeDagilim.scope2} · Scope 3 %{benchmark.scopeDagilim.scope3}. Bu firma:
          Scope 1 %{formatNumber(pct(rapor.scope1Total, rapor.toplamEmisyon), 0)} · Scope 2 %
          {formatNumber(pct(rapor.scope2Total, rapor.toplamEmisyon), 0)} · Scope 3 %
          {formatNumber(pct(rapor.scope3Total, rapor.toplamEmisyon), 0)}.
        </p>
      </Section>

      {/* SAYFA 11: YOĞUNLUK */}
      <Section
        title={`${cbamUygulanir ? "10" : "9"}. Yoğunluk Göstergeleri`}
        pageNo={cbamUygulanir ? 11 : 10}
      >
        <p className="text-sm text-slate-700">
          Mutlak emisyon değerleri tek başına firmaları kıyaslamak için yetersizdir. Yoğunluk
          göstergeleri (intensity metrics) üretim, ciro veya çalışan başına emisyonu normalize eder.
        </p>
        <div className="mt-6 grid grid-cols-3 gap-4">
          <KpiBox
            label="Çalışan başına"
            value={`${formatNumber(sonuc.emissionIntensity.perEmployee, 2)} tCO₂e`}
          />
          <KpiBox
            label="Milyon ₺ ciro başına"
            value={`${formatNumber(sonuc.emissionIntensity.perRevenue, 2)} tCO₂e`}
          />
          <KpiBox
            label="Üretim birimi başına"
            value={`${formatNumber(sonuc.emissionIntensity.perOutput, 4)} tCO₂e`}
          />
        </div>
        <p className="mt-6 text-xs text-slate-600">
          {firma?.sektor} sektörü için en uygun yoğunluk göstergesi: birim üretim başına emisyon
          (ürün karbon ayak izi).
        </p>
      </Section>

      {/* SAYFA 12: ÖNERİLER */}
      <Section
        title={`${cbamUygulanir ? "11" : "10"}. Azaltım Önerileri`}
        pageNo={cbamUygulanir ? 12 : 11}
      >
        <p className="text-sm text-slate-700">
          Bu firma için emisyon profili analiz edilerek {recs.length} öncelikli azaltım önerisi
          seçildi. Aşağıdaki öneriler etki/maliyet/geri ödeme süresi temelinde sıralıdır.
        </p>
        <div className="mt-4 space-y-3">
          {recs.map((r, i) => (
            <div key={r.id} className="rounded-lg border border-slate-200 p-3">
              <div className="flex items-start justify-between">
                <h4 className="text-sm font-semibold text-slate-900">
                  {i + 1}. {r.baslik}
                </h4>
                <span className="text-xs font-mono">{r.yatirimSeviyesi}</span>
              </div>
              <p className="mt-1 text-xs text-slate-600">{r.aciklama}</p>
              <div className="mt-2 flex flex-wrap gap-2 text-[10px] text-slate-500">
                <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-emerald-800">
                  -{r.etkiYuzde}% etki
                </span>
                <span>Hedef: Scope {r.hedefScope}</span>
                <span>
                  Geri ödeme: {r.geriOdemeAy === 0 ? "Anında" : `${r.geriOdemeAy} ay`}
                </span>
                <span>SKM: {r.sdg.join(", ")}</span>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* SAYFA 13: EYLEM PLANI */}
      <Section
        title={`${cbamUygulanir ? "12" : "11"}. Eylem Planı`}
        pageNo={cbamUygulanir ? 13 : 12}
      >
        <p className="text-sm text-slate-700">
          Aşağıda öneriler kısa, orta ve uzun vadeli olarak gruplandırılmıştır. SBTi ile uyumlu
          1.5°C senaryosu altında yıllık ortalama %4.2 mutlak azaltım hedeflenir.
        </p>
        <div className="mt-4 space-y-4">
          {(["kisa", "orta", "uzun"] as const).map((vade) => {
            const items = recs.filter((r) => r.vade === vade);
            const label =
              vade === "kisa" ? "Kısa Vade (0-6 ay)" : vade === "orta" ? "Orta Vade (6-24 ay)" : "Uzun Vade (2-5 yıl)";
            return (
              <div key={vade} className="rounded-xl border border-slate-200 p-3">
                <h4 className="text-sm font-semibold text-slate-900">{label}</h4>
                {items.length === 0 ? (
                  <p className="mt-1 text-xs italic text-slate-500">Bu vadede öneri yok.</p>
                ) : (
                  <ul className="mt-2 ml-4 list-disc space-y-1 text-xs text-slate-700">
                    {items.map((r) => (
                      <li key={r.id}>
                        {r.baslik} — <span className="font-mono">-{r.etkiYuzde}%</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
        <SubTitle>Net Sıfır Yolu</SubTitle>
        <p className="text-xs text-slate-600">
          Türkiye Net Sıfır 2053 hedefi ile uyumlu olarak, bu firma için 2050 yılında brüt
          emisyonun {formatNumber(rapor.toplamEmisyon * 0.1, 0)} ton CO₂e altına çekilmesi
          önerilir. Kalan emisyonların kalıcı karbon uzaklaştırması (CCS, doğa bazlı çözümler) ile
          telafi edilmesi gerekir.
        </p>
      </Section>

      {/* SAYFA 14: VERİ KALİTESİ */}
      <Section
        title={`${cbamUygulanir ? "13" : "12"}. Veri Kalitesi ve Doğrulama`}
        pageNo={cbamUygulanir ? 14 : 13}
      >
        <p className="text-sm text-slate-700">
          Her veri kaynağının kalite skoru ve belirsizlik seviyesi raporlanmıştır. Yüksek
          belirsizlik içeren alanlar için doğrulayıcı kuruluş onayı önerilir.
        </p>

        {veriKalitesi.length > 0 ? (
          <table className="mt-4 w-full text-xs">
            <thead className="bg-slate-100">
              <tr>
                <th className="p-2 text-left">Veri Alanı</th>
                <th className="p-2 text-left">Kaynak</th>
                <th className="p-2 text-left">Belirsizlik</th>
                <th className="p-2 text-right">Kalite Skoru</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {veriKalitesi.map((q) => {
                const score = q.belirsizlik === "dusuk" ? 5 : q.belirsizlik === "orta" ? 3 : 1;
                const skorCol = q.kaynak === "fatura" || q.kaynak === "sayac" || q.kaynak === "kalibreli" ? 0 : -1;
                return (
                  <tr key={q.alan}>
                    <td className="p-2 font-medium">{q.alan}</td>
                    <td className="p-2 capitalize">{q.kaynak}</td>
                    <td className="p-2 capitalize">{q.belirsizlik}</td>
                    <td className="p-2 text-right font-mono">{Math.max(1, score + skorCol)}/5</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <p className="mt-4 text-xs italic text-slate-500">Veri kalitesi bilgisi girilmedi.</p>
        )}

        <SubTitle>Doğrulama Durumu</SubTitle>
        <p className="text-xs text-slate-600">
          Bu rapor henüz bağımsız doğrulayıcı tarafından onaylanmamıştır. ISO 14064-3 kapsamında
          &quot;limited assurance&quot; veya &quot;reasonable assurance&quot; doğrulama önerilir.
          CDP, EcoVadis veya yetkili belgelendirme kuruluşlarına başvurulabilir.
        </p>
      </Section>

      {/* EKLER */}
      <Section title="Ek A — Emisyon Faktörleri" pageNo={cbamUygulanir ? 15 : 14}>
        <table className="w-full text-xs">
          <thead className="bg-slate-100">
            <tr className="text-left">
              <th className="p-2">Faktör</th>
              <th className="p-2 text-right">Değer</th>
              <th className="p-2 text-left">Birim</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            <tr><td className="p-2">Elektrik (TR ulusal şebeke)</td><td className="p-2 text-right font-mono">0.442</td><td className="p-2">kg CO₂e / kWh</td></tr>
            <tr><td className="p-2">Doğalgaz</td><td className="p-2 text-right font-mono">2.04</td><td className="p-2">kg CO₂e / m³</td></tr>
            <tr><td className="p-2">Dizel</td><td className="p-2 text-right font-mono">2.68</td><td className="p-2">kg CO₂e / L</td></tr>
            <tr><td className="p-2">Benzin</td><td className="p-2 text-right font-mono">2.31</td><td className="p-2">kg CO₂e / L</td></tr>
            <tr><td className="p-2">R-410A (GWP)</td><td className="p-2 text-right font-mono">2088</td><td className="p-2">—</td></tr>
            <tr><td className="p-2">R-134a (GWP)</td><td className="p-2 text-right font-mono">1430</td><td className="p-2">—</td></tr>
            <tr><td className="p-2">Buhar</td><td className="p-2 text-right font-mono">73</td><td className="p-2">kg CO₂e / GJ</td></tr>
            <tr><td className="p-2">Kamyon lojistik</td><td className="p-2 text-right font-mono">0.062</td><td className="p-2">kg CO₂e / ton-km</td></tr>
            <tr><td className="p-2">Düzenli depolama (atık)</td><td className="p-2 text-right font-mono">467</td><td className="p-2">kg CO₂e / ton</td></tr>
          </tbody>
        </table>
        <p className="mt-3 text-[10px] text-slate-500">
          Kaynaklar: DEFRA 2024, IPCC AR6, Türkiye Ulusal Sera Gazı Envanteri 2023, IEA.
        </p>
      </Section>

      <Section title="Ek B — Standart Referansları" pageNo={cbamUygulanir ? 16 : 15} lastPage>
        <ul className="space-y-2 text-sm text-slate-700">
          <li>
            <strong>GHG Protocol:</strong> The Greenhouse Gas Protocol — A Corporate Accounting and
            Reporting Standard, Revised Edition (WRI/WBCSD, 2004).{" "}
            <span className="text-slate-500">ghgprotocol.org</span>
          </li>
          <li>
            <strong>ISO 14064-1:2018:</strong> Greenhouse gases — Part 1: Specification with
            guidance at the organization level. International Organization for Standardization.
          </li>
          <li>
            <strong>SBTi:</strong> Science Based Targets initiative — Corporate Net-Zero Standard
            (2021). <span className="text-slate-500">sciencebasedtargets.org</span>
          </li>
          <li>
            <strong>CBAM:</strong> Regulation (EU) 2023/956 — Carbon Border Adjustment Mechanism.
            European Commission.
          </li>
          <li>
            <strong>CSRD:</strong> Corporate Sustainability Reporting Directive (EU) 2022/2464.
          </li>
          <li>
            <strong>Paris Agreement:</strong> United Nations Framework Convention on Climate Change
            (UNFCCC), 2015.
          </li>
          <li>
            <strong>Türkiye Net Sıfır 2053:</strong> Türkiye Cumhuriyeti İklim Değişikliği Politika
            Çerçevesi, 2021.
          </li>
        </ul>

        <div className="mt-12 border-t border-slate-200 pt-6 text-center text-xs text-slate-500">
          <p>Bu rapor YeşilKöprü Portalı tarafından üretilmiştir.</p>
          <p className="mt-1">
            Erasmus+ KA220-HED <strong>EmpowerED</strong> projesi · Manisa Celal Bayar Üniversitesi
          </p>
          <p className="mt-3 font-mono">{rapor.id}</p>
        </div>
      </Section>
    </div>
  );
}

function Section({
  title,
  pageNo,
  children,
  lastPage,
}: {
  title?: string;
  pageNo?: number;
  children: React.ReactNode;
  lastPage?: boolean;
}) {
  return (
    <section
      className={`px-10 py-8 ${lastPage ? "" : "page-break"}`}
      style={{ minHeight: "287mm" }}
    >
      {title ? (
        <header className="mb-6 border-b-2 border-emerald-600 pb-3">
          <p className="text-xs uppercase tracking-widest text-slate-500">Bölüm {pageNo}</p>
          <h2 className="mt-1 text-2xl font-bold text-slate-900">{title}</h2>
        </header>
      ) : null}
      <div className="space-y-4">{children}</div>
    </section>
  );
}

function SubTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="mt-6 mb-2 text-sm font-bold uppercase tracking-wide text-emerald-700">
      {children}
    </h3>
  );
}

function DefinitionBox({
  children,
  tone = "blue",
}: {
  children: React.ReactNode;
  tone?: "blue" | "amber";
}) {
  const styles =
    tone === "amber"
      ? "border-amber-200 bg-amber-50 text-amber-900"
      : "border-blue-200 bg-blue-50 text-blue-900";
  return (
    <div className={`rounded-lg border-l-4 p-3 text-sm ${styles}`}>
      {children}
    </div>
  );
}

function KpiBox({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "red" | "green";
}) {
  const colorClass =
    tone === "red" ? "text-red-700" : tone === "green" ? "text-emerald-700" : "text-slate-900";
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
      <p className="text-xs uppercase text-slate-500">{label}</p>
      <p className={`mt-1 text-xl font-bold ${colorClass}`}>{value}</p>
    </div>
  );
}

function ScopeStat({
  label,
  value,
  total,
  color,
}: {
  label: string;
  value: number;
  total: number;
  color: string;
}) {
  const percent = total ? (value / total) * 100 : 0;
  return (
    <div className="rounded-xl border border-slate-200 p-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold" style={{ color }}>
          {label}
        </p>
        <p className="text-xs text-slate-500">{formatNumber(percent, 0)}%</p>
      </div>
      <p className="mt-1 text-xl font-bold text-slate-900">{formatNumber(value, 1)} tCO₂e</p>
      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
        <div className="h-full rounded-full" style={{ width: `${percent}%`, background: color }} />
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <tr>
      <td className="py-1.5 pr-4 font-medium text-slate-600">{label}</td>
      <td className="py-1.5 text-slate-900">{value}</td>
    </tr>
  );
}

function DetailTable({
  headers,
  rows,
  totalRow,
}: {
  headers: string[];
  rows: string[][];
  totalRow?: string[];
}) {
  return (
    <table className="mt-4 w-full text-xs">
      <thead className="bg-slate-100">
        <tr>
          {headers.map((h, i) => (
            <th
              key={i}
              className={`p-2 ${i === headers.length - 1 || (i >= headers.length - 2 && i > 0) ? "text-right" : "text-left"}`}
            >
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-200">
        {rows.length === 0 ? (
          <tr>
            <td colSpan={headers.length} className="p-3 text-center italic text-slate-400">
              Veri yok
            </td>
          </tr>
        ) : (
          rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (
                <td
                  key={j}
                  className={`p-2 ${j === r.length - 1 || (j >= r.length - 2 && j > 0) ? "text-right font-mono" : ""}`}
                >
                  {c}
                </td>
              ))}
            </tr>
          ))
        )}
        {totalRow ? (
          <tr className="bg-emerald-50 font-semibold">
            {totalRow.map((c, i) => (
              <td
                key={i}
                className={`p-2 ${i === totalRow.length - 1 || (i >= totalRow.length - 2 && i > 0) ? "text-right font-mono" : ""}`}
              >
                {c}
              </td>
            ))}
          </tr>
        ) : null}
      </tbody>
    </table>
  );
}
