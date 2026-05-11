# 🌱 YeşilKöprü Portalı

> **Manisa OSB için sürdürülebilir sanayi portalı** — karbonu ölç, atığı eşleştir, geleceği tasarla.

YeşilKöprü; sanayi firmalarının yeşil dönüşüm yolculuğunda ihtiyaç duydukları üç temel aracı tek bir portalda buluşturan, **tamamen lokal çalışan**, açık kaynaklı bir prototip uygulamadır.

Erasmus+ KA220-HED **EmpowerED** projesi kapsamında, **Manisa Celal Bayar Üniversitesi** öğrencileri tarafından, Manisa Organize Sanayi Bölgesi'ndeki KOBİ ve büyük firmaların **AB Yeşil Mutabakatı**, **CBAM**, **CSRD** ve **Türkiye Net Sıfır 2053** hedeflerine uyum sağlamalarını desteklemek amacıyla geliştirilmiştir.

---

## 🎯 Uygulamanın Amacı

Sanayide sürdürülebilirlik geçişi 3 temel soruyu yanıtlamayı gerektirir:

1. **"Karbon ayak izim ne kadar?"** → Ölçemediğini yönetemezsin.
2. **"Atığım birinin hammaddesi olabilir mi?"** → Endüstriyel simbiyoz fırsatları nerede?
3. **"Hangi stratejiyi izleyeyim?"** → Yatırım kararları için senaryo planlama.

YeşilKöprü her üç soruyu da kapsayan **üç entegre modül** sunar:

### 📊 1. Karbon Asistanı
**Ne yapar?** GHG Protocol Corporate Standard ve ISO 14064-1:2018 uyumlu kurumsal karbon ayak izi hesaplaması.

**Özellikler:**
- 5 adımlı interaktif form (Firma profili → Scope 1 → Scope 2 → Scope 3 → Veri kalitesi)
- Scope 1/2/3 ayrı hesaplama, 15 Scope 3 kategorisi desteği
- 25+ emisyon faktörü (DEFRA 2024, IPCC AR6, Türkiye Ulusal Sera Gazı Envanteri, IEA)
- **9 sektör için TR ve AB sektör ortalamalarıyla otomatik kıyaslama**
- Üç farklı yoğunluk göstergesi (çalışan/ciro/üretim başına emisyon)
- Belirsizlik analizi (veri kalitesine göre ±% bandı)
- Akıllı azaltım önerileri (10 öneri kütüphanesi, emisyon profiline göre 8 seçilir)
- Eylem planı: kısa (0-6 ay), orta (6-24 ay), uzun (2-5 yıl) vade
- Dönemler arası kıyaslama (trend grafiği + scope dağılımı + delta tablosu)

**🌟 Öne çıkan özellik:** **Puppeteer ile üretilen 14 bölümlü kurumsal PDF raporu**. Kapak, yönetici özeti, metodoloji, scope analizleri, **CBAM uyum tablosu** (kapsamdaki sektörler için), karşılaştırmalı analiz, yoğunluk göstergeleri, öneriler, eylem planı, veri kalitesi ve standart referansları. CDP, EcoVadis veya bağımsız doğrulama kuruluşlarına sunulabilecek kalitede.

### ♻️ 2. Simbiyoz Marketplace
**Ne yapar?** Endüstriyel simbiyoz pazaryeri — atık-kaynak eşleştirmesi.

**Özellikler:**
- 5 ilan tipi: **Atık · Yan Ürün · Atık Isı · Fazla Enerji · İhtiyaç**
- Leaflet harita üzerinde Manisa OSB merkezli görselleştirme (renk kodlu marker'lar)
- Çoklu filtre: kategori, tip, sektör, mesafe (1-50 km), arama
- **Akıllı eşleştirme algoritması:** kategori uyumu (0-50 puan) + mesafe (0-30) + miktar uyumu (0-20)
- 20+ kategori uyum kuralı (örn. "atık ısı orta" → "ısıtma, kurutma, buhar ihtiyacı")
- Yıllık **CO₂ tasarrufu** ve **ekonomik fayda** otomatik hesabı (bertaraf emisyonu - lojistik emisyonu)
- "Eşleşmeyi Başlat" diyaloğu ile her iki tarafın detayları ve net etki
- Onaylanan eşleşmeler kümülatif portala yazılır; **navbar'da canlı CO₂ tasarruf sayacı** güncellenir
- Geçmiş eşleşmeler tablosu (TanStack Table ile sıralı/filtreli görünüm)

### 🎮 3. Sürdürülebilir Fabrika Simülasyonu
**Ne yapar?** 30 turluk **serious game** — sürdürülebilirlik kavramlarını deneyimleyerek öğreten interaktif simülasyon.

**Özellikler:**
- 12×10 grid üzerine **18 farklı bina tipi** (geleneksel/temiz üretim, güneş, rüzgar, biyokütle, atık geri kazanım, atık ısı değiştirici, Ar-Ge, eğitim, vb.)
- **Komşuluk bonusu sistemi:** binalar yan yana yerleştiğinde simbiyoz, döngüsel ekonomi, inovasyon kavramları oyun mekaniğine gömülü
- Tur döngüsü: **bütçe → emisyon → enerji → çalışan memnuniyeti → skor**
- **15 rastgele olay** (CBAM zorunluluğu, karbon vergisi, yenilenebilir teşviği, sel baskını, medya övgüsü...)
- Her olay sonrası "**Öğrendin:**" bilgi kutusu → kavramı anlatır
- Tur sonu özet modal'ı eğitici notlarla
- **3 oyun modu:**
  - **Eğitim Modu** — 8 aşamalı interaktif tutorial overlay
  - **Senaryo Modu** — 3 gerçek vaka:
    1. *Manisa Tekstil Vakası* (CBAM uyumu)
    2. *Gıda Sektörü Atık Yönetimi* (döngüsel ekonomi)
    3. *Endüstri 5.0 Geçişi* (insan-merkezli sürdürülebilirlik)
  - **Serbest Oyun** — sınırsız strateji modu
- Oyun sonu: skor sıralaması (Altın/Gümüş/Bronz), rozet sistemi, **SKM katkı haritası** (BM Sürdürülebilir Kalkınma Hedefleri), strateji önerileri
- **Liderlik tablosu** (mod bazında 5 ayrı sıralama)
- **40+ terimlik sözlük**: GHG Protocol, CBAM, SBTi, döngüsel ekonomi, endüstriyel simbiyoz, Endüstri 5.0, I-REC, LCA, CSRD, Yeşil Taksonomi ve daha fazlası — her terim için tanım + oyundaki karşılığı

---

## 👥 Hedef Kitle

- **Sanayi firmaları** (KOBİ ve büyük) — özellikle Manisa OSB ve benzeri OSB'ler
- **Sürdürülebilirlik yöneticileri** — karbon raporu hazırlama, paydaş raporlaması
- **Akademisyenler ve öğrenciler** — sürdürülebilirlik eğitiminde simülasyon aracı
- **Belediyeler ve OSB yönetimleri** — bölgesel simbiyoz koordinasyonu
- **Danışmanlar** — müşteriler için ön değerlendirme aracı

---

## 🚀 Kurulum ve Çalıştırma

### Gereksinimler

| Bileşen | Minimum | Test edilen |
|---|---|---|
| Node.js | 18.17+ | **24.12.0** |
| npm | 10.0+ | **11.6.2** |
| Disk | ~500 MB | (Puppeteer Chromium dahil) |
| RAM | 4 GB | 8 GB önerilen |
| OS | Windows / macOS / Linux | Windows 11 |

> **Not:** Tarayıcı için modern bir Chromium/Firefox/Safari yeterli. İnternet bağlantısı gerekmez (sadece ilk `npm install` sırasında bağımlılıkları indirmek için).

### 1. Repoyu klonla

```bash
git clone https://github.com/<kullanici-adin>/<repo-adi>.git
cd <repo-adi>
# (Eğer repo yesilkopru/ alt klasör içeriyorsa: cd yesilkopru)
```

### 2. Bağımlılıkları kur

```bash
npm install
```

> ⏳ Bu adım Puppeteer'ın Chromium dosyalarını indirmek için ~150 MB ekstra trafik üretir ve birkaç dakika sürebilir. Kurumsal ağda engellenirse `PUPPETEER_SKIP_DOWNLOAD=1 npm install` ile atlayabilir, sonradan manuel sistem Chrome'una bağlayabilirsiniz.

### 3. Veritabanını başlat

```bash
# Schema'yı oluştur
npm run db:migrate

# Örnek verileri yükle (25 firma, 40 ilan, 3 demo rapor, 5 eşleşme, 8 oyun skoru)
npm run db:seed
```

### 4. Geliştirme sunucusunu başlat

```bash
npm run dev
```

Tarayıcıdan **http://localhost:3000** adresini aç. Hepsi bu kadar! 🎉

### 5. (Opsiyonel) Üretim build'i

```bash
npm run build
npm run start
```

---

## 📋 Komut Referansı

| Komut | Açıklama |
|---|---|
| `npm run dev` | Geliştirme sunucusu (hot reload) |
| `npm run build` | Üretim için optimize edilmiş build |
| `npm run start` | Üretim sunucusunu başlat (önce `build` gerekir) |
| `npm run lint` | ESLint denetimi |
| `npm run typecheck` | TypeScript tip kontrolü (build'siz) |
| `npm run db:generate` | Schema değişikliği sonrası migration üret |
| `npm run db:migrate` | Mevcut migration'ları uygula |
| `npm run db:seed` | Tüm seed verisini yükle |
| `npm run db:studio` | Drizzle Studio (DB GUI tarayıcıda açılır) |
| `npm run db:reset` | Veritabanını sıfırla — sonra `migrate` + `seed` çalıştır |

---

## 🎬 Demo Akışı (Jüri/Sunum için)

Aşağıdaki 12 adımlık akış uçtan uca test edilmiştir ve uygulamayı tanıtmak için idealdir:

1. **Anasayfa** (`/`) — Hero, 3 modül kartı, canlı istatistikler
2. **Karbon → Yeni Rapor** (`/karbon/yeni`) — "Demo doldur" butonuna bas, Egeli Tekstil verisi otomatik gelir
3. **5 adım hızlıca geçilir**, "Raporu Hesapla" → otomatik hesaplama
4. **Detay dashboard** (`/karbon/[id]`) — KPI'lar, scope donut, sektör kıyas, 9 accordion bölümü
5. **"PDF İndir"** → 14 bölümlü kurumsal rapor 5 saniyede indirilir
6. **Simbiyoz** (`/simbiyoz`) — 40 ilan haritada görünür, filtreler test edilir
7. **İlan detay** — örn. "Pamuk Tekstil Kırpıntısı" (Egeli Tekstil) → Manisa Geri Dönüşüm Tesisi en yüksek skorla eşleşmede gözükür
8. **"Eşleşmeyi Başlat"** → tasarruf hesabı görüntülenir → onaylanır
9. **Anasayfaya dön** → CO₂ tasarrufu sayacı güncellenmiştir
10. **Oyun → Senaryo Modu → Manisa Tekstil Vakası** (`/oyun/oyna/senaryo_1`)
11. Birkaç tur oyna; Atık Isı Değiştirici komşuluğa konunca tooltipte "Endüstriyel Simbiyoz" bonusu görünür
12. **Sözlük** (`/oyun/sozluk`) — 40+ terim, kategori filtresi

---

## 🛠️ Teknoloji Yığını

| Katman | Teknoloji | Neden? |
|---|---|---|
| Framework | **Next.js 14.2** (App Router) | Server Components ile veritabanı yakınlığı; route handler'lar PDF üretimi için ideal |
| Dil | **TypeScript 5** (strict mode) | Type safety, IDE deneyimi, refactoring güvenliği |
| UI | **Tailwind CSS 3** + shadcn (Radix UI) | Hızlı stil, erişilebilir primitives, özelleştirilebilir |
| Form | **react-hook-form** + zod | Performanslı, deklaratif validasyon |
| State | **Zustand** | Oyun state'i için minimum boilerplate |
| Veritabanı | **SQLite** + Drizzle ORM + better-sqlite3 | Sıfır kurulum, tam ACID, lokal çalışma |
| Grafik | **Recharts** + Tremor primitives | Hafif, customize edilebilir, SSR uyumlu |
| Tablo | **TanStack Table** | Sıralama, filtreleme, sayfalama |
| Harita | **Leaflet** + react-leaflet | Açık kaynaklı OSM tile, çevrimdışı uyumlu |
| PDF | **Puppeteer** (headless Chromium) | HTML→PDF, Türkçe karakter, kompleks layout |
| İkon | **lucide-react** | Tutarlı, modern, hafif |
| Bildirim | **Sonner** | Minimal toast, erişilebilir |

---

## 📂 Klasör Yapısı

```
yesilkopru/
├── data/yesilkopru.db         # SQLite veritabanı (gitignore'da)
├── drizzle/                    # Otomatik üretilen SQL migration'lar
├── public/
│   ├── images/                 # Logo, statik görseller
│   └── seed/                   # Statik içerik (JSON formatında):
│       ├── emission-factors.json    # 25+ DEFRA/IPCC/TR emisyon faktörü
│       ├── sector-averages.json     # 9 sektör × TR + AB ortalama
│       ├── seed-firms.json          # 25 örnek Manisa firması
│       ├── seed-listings.json       # 40 örnek ilan
│       ├── building-types.json      # 18 oyun binası + komşuluk bonusları
│       ├── game-scenarios.json      # 3 senaryo + 15 rastgele olay
│       ├── glossary.json            # 40+ sürdürülebilirlik terimi
│       └── sdg-mapping.json         # 17 BM SKM hedefi
├── src/
│   ├── app/
│   │   ├── page.tsx                 # Anasayfa
│   │   ├── karbon/                  # Karbon Asistanı (liste, yeni, detay, kıyas)
│   │   ├── simbiyoz/                # Simbiyoz Marketplace (liste, yeni, detay, eşleşmeler)
│   │   ├── oyun/                    # Oyun (ana, oyna/[mod], sözlük, liderlik)
│   │   ├── rapor-onizleme/[id]/     # Puppeteer'ın renderlediği print-only HTML
│   │   ├── api/pdf/                 # PDF üretim endpoint'i
│   │   └── layout.tsx               # Navbar + Footer + Toaster
│   ├── components/
│   │   ├── ui/                      # shadcn primitives (Button, Card, Dialog vb.)
│   │   ├── layout/                  # Navbar, Footer, PageHeader
│   │   ├── shared/                  # CO2Counter, StatCard, EmptyState
│   │   ├── karbon/                  # EmissionForm, charts, KiyaslaClient
│   │   ├── simbiyoz/                # ListingMap, SimbiyozClient, MatchPanel, MatchDialog
│   │   └── oyun/                    # GameGrid, HudOverlay, BuildingPanel, modallar, Tutorial
│   ├── db/
│   │   ├── schema.ts                # 6 tablo: firmalar, karbon_raporlari, ilanlar, eslesmeler, oyun_skorlari, istatistikler
│   │   ├── index.ts                 # DB singleton (better-sqlite3)
│   │   ├── queries.ts               # Yardımcı sorgular
│   │   ├── migrate.ts               # Migration runner
│   │   ├── seed.ts                  # Seed loader
│   │   └── reset.ts                 # DB sıfırlama
│   ├── lib/
│   │   ├── carbon/                  # Hesap motoru, faktörler, benchmark, öneriler
│   │   ├── matching/                # Eşleştirme algoritması, uyum tablosu, tasarruf hesabı
│   │   ├── game/                    # Oyun mantığı, tipler, data loader
│   │   ├── pdf/                     # Puppeteer wrapper
│   │   ├── utils.ts                 # cn, formatNumber, formatTRY, haversineKm
│   │   └── uuid.ts                  # Cross-platform UUID
│   └── store/gameStore.ts           # Zustand oyun state'i
├── .env.example                     # Çevre değişkenleri örneği
├── .gitignore
├── drizzle.config.ts
├── next.config.mjs
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

---

## 🔬 Metodoloji ve Standartlar

YeşilKöprü Portalı aşağıdaki uluslararası standartlara göre tasarlanmıştır:

| Standart | Kullanım Alanı |
|---|---|
| **GHG Protocol Corporate Accounting and Reporting Standard** (WRI/WBCSD) | Scope 1-2-3 envanter yapısı |
| **GHG Protocol Scope 2 Guidance** | Location-based + Market-based çift raporlama |
| **GHG Protocol Corporate Value Chain (Scope 3) Standard** | 15 Scope 3 kategorisi sınıflandırması |
| **ISO 14064-1:2018** | Sera gazı envanteri spesifikasyonu |
| **CBAM** (Regulation EU 2023/956) | AB Karbon Sınır Düzenleme Mekanizması uyum tablosu |
| **CSRD/ESRS** (EU 2022/2464) | Kurumsal sürdürülebilirlik raporlama formatı |
| **SBTi** (Science Based Targets initiative) | 1.5°C senaryosu yol haritası referansı |
| **BM SKM** (Sürdürülebilir Kalkınma Hedefleri 2030) | Eylemlerin SKM eşleştirmesi |

**Emisyon faktör kaynakları:** DEFRA 2024 Greenhouse Gas Reporting Conversion Factors, IPCC AR6, Türkiye Ulusal Sera Gazı Envanteri 2023, IEA, TEİAŞ.

---

## 🔒 Veri Güvenliği ve Gizlilik

- **Tüm veriler lokalde saklanır** — `data/yesilkopru.db` SQLite dosyasında.
- **Hiçbir veri internete gönderilmez.** Cloud servis, harici API, telemetri yoktur.
- **Auth sistemi yoktur** (tek kullanıcı varsayımı; çoklu kullanıcı için sonraki sürümde planlı).
- Üretim ortamında kullanılmadan önce auth eklenmelidir.

---

## 🐛 Sorun Giderme

### Puppeteer Chromium indirilemiyor
```bash
PUPPETEER_SKIP_DOWNLOAD=1 npm install
# Sonra mevcut Chrome'a bağlamak için Puppeteer config'i düzenleyin
```

### better-sqlite3 build hatası (Windows)
Visual Studio Build Tools + Python 3 gerekebilir:
```bash
npm install --global windows-build-tools  # Windows
# veya
xcode-select --install                     # macOS
```

### Veritabanı bozuldu
```bash
npm run db:reset
npm run db:migrate
npm run db:seed
```

### PDF üretimi yavaş (>10 saniye)
İlk istek Puppeteer Chromium'u başlatır (~4-5 sn). Sonraki istekler hızlıdır. Sunucu uzun süre boştaysa cache temizlenebilir.

### Port 3000 başka uygulama tarafından kullanılıyor
```bash
npm run dev -- -p 3001
```

---

## 🗺️ Yol Haritası

Bu prototipin sonraki sürümlerinde planlanan özellikler:

- [ ] **Auth + Multi-tenant** — birden çok firma kullanıcısı, RBAC
- [ ] **Phaser 3 izometrik grid** — oyun arayüzünün gelişmiş görselleştirmesi
- [ ] **Hidrojen, CCS/CCUS binaları** — gelişmiş teknoloji yatırımları
- [ ] **REST API** — üçüncü taraf ESG raporlama sistemleri için
- [ ] **EN / DE dil desteği** — uluslararası kullanım
- [ ] **Excel/CSV import** — manuel form yerine fatura yükleme
- [ ] **PDF doğrulama** — DigiCert / e-imza entegrasyonu
- [ ] **Karbon offset pazaryeri** — gönüllü karbon kredisi
- [ ] **Tedarik zinciri eşleştirmesi** — Scope 3 tedarikçi entegrasyonu

---

## 🤝 Katkıda Bulunma

Bu proje açık kaynaklıdır. Katkılar memnuniyetle karşılanır:

1. Repoyu fork'la
2. Yeni özellik için branch aç: `git checkout -b feature/yeni-ozellik`
3. Değişiklikleri commit et: `git commit -m 'feat: yeni özellik açıklaması'`
4. Branch'i push et: `git push origin feature/yeni-ozellik`
5. Pull Request aç

Kod stili: TypeScript strict, ESLint + Prettier (otomatik format).

---

## 📜 Lisans

**MIT** © 2025 EmpowerED Projesi · Manisa Celal Bayar Üniversitesi

Detay için [LICENSE](LICENSE) dosyasına bakın.

---

## 🌍 Proje Bağlamı

**Erasmus+ KA220-HED EmpowerED** projesi, Avrupa Birliği'nin Erasmus+ programı kapsamında, yükseköğretim kurumlarında **yeşil yetkinlikler** ve **sürdürülebilirlik becerileri** geliştirmeyi hedefleyen bir ortaklık projesidir. Manisa Celal Bayar Üniversitesi proje ortağı olarak, Manisa OSB'deki sanayi firmalarının yeşil dönüşüm sürecini destekleyecek araçlar geliştirmektedir.

YeşilKöprü Portalı bu vizyonun somut bir çıktısıdır — **akademiyi, sanayiyi ve toplumu** sürdürülebilirlik etrafında buluşturan bir köprü.

---

## 💬 İletişim ve Destek

- **Sorular için:** GitHub Issues açın
- **Eksiklikler / öneriler:** Pull Request
- **EmpowerED projesi:** [Manisa Celal Bayar Üniversitesi resmi kanalları]

> "Karbonu ölç, atığı eşleştir, geleceği tasarla."  
> **— YeşilKöprü Portalı**
