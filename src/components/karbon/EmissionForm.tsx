"use client";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { ChevronLeft, ChevronRight, Loader2, Info, Building2, Flame, Zap, Truck, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { submitKarbonRaporu } from "@/app/karbon/actions";
import type {
  FirmaInfo,
  Scope1Input,
  Scope2Input,
  Scope3Input,
  DataQualityItem,
} from "@/lib/carbon/types";
import type { Firma } from "@/db/schema";

type FormState = {
  firma: FirmaInfo;
  scope1: Scope1Input;
  scope2: Scope2Input;
  scope3: Scope3Input;
  veriKalitesi: DataQualityItem[];
  notlar: string;
};

const STEPS = [
  { ad: "Firma Profili", icon: Building2 },
  { ad: "Scope 1: Doğrudan", icon: Flame },
  { ad: "Scope 2: Enerji", icon: Zap },
  { ad: "Scope 3: Değer Zinciri", icon: Truck },
  { ad: "Veri Kalitesi", icon: ShieldCheck },
];

const SEKTORLER = ["Tekstil", "Gıda", "Makine", "Kimya", "Metal", "Cam-Seramik", "Otomotiv", "Mobilya", "Diğer"];
const CIRO = ["<1M", "1-10M", "10-50M", "50-250M", ">250M"];
const URETIM_BIRIM = ["ton/yıl", "adet/yıl", "m²/yıl", "L/yıl"];
const FAALIYET_SINIRI = ["Operasyonel kontrol", "Finansal kontrol", "Eşitlik payı"];

const today = new Date().toISOString().slice(0, 10);
const oneYearAgo = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

const DEMO_VALUES: FormState = {
  firma: {
    unvan: "Egeli Tekstil San. ve Tic. A.Ş.",
    vergiNo: "1234567890",
    sektor: "Tekstil",
    calisanSayisi: 240,
    ciroAraligi: "50-250M",
    uretimHacmi: 1850,
    uretimBirimi: "ton/yıl",
    adres: "Manisa OSB 12. Cadde No:5",
    lat: 38.6231,
    lng: 27.4189,
    faaliyetSiniri: "Operasyonel kontrol",
    donemBaslangic: oneYearAgo,
    donemBitis: today,
  },
  scope1: {
    dogalgaz_m3: 285000,
    dizel_L: 12500,
    benzin_L: 4200,
    sogutucu_tipi: "R-410A",
    sogutucu_sizinti_kg: 18,
  },
  scope2: {
    elektrik_kWh: 1850000,
    sebeke: "TR_grid_2024",
    buhar_GJ: 4200,
  },
  scope3: {
    k1_harcama_TRY: 45000000,
    k4_yukari_taşıma_ton_km: 280000,
    k4_taşıma_modu: "kamyon",
    k5_atik_normal_ton: 95,
    k5_atik_geri_kazanim_ton: 35,
    k6_seyahat_araba_km: 18000,
    k7_calisan_km_gun: 28,
    k7_is_gunu: 250,
  },
  veriKalitesi: [
    { alan: "Elektrik tüketimi", kaynak: "fatura", belirsizlik: "dusuk" },
    { alan: "Doğalgaz tüketimi", kaynak: "fatura", belirsizlik: "dusuk" },
    { alan: "Filo yakıtı", kaynak: "fatura", belirsizlik: "orta" },
    { alan: "Scope 3 K1 harcama", kaynak: "tahmin", belirsizlik: "yuksek" },
    { alan: "Çalışan ulaşımı", kaynak: "tahmin", belirsizlik: "orta" },
  ],
  notlar: "Manisa OSB pilot çalışması — GHG Protocol Corporate Standard'a uygun hazırlandı.",
};

const EMPTY: FormState = {
  firma: {
    unvan: "",
    vergiNo: "",
    sektor: "",
    calisanSayisi: 0,
    ciroAraligi: "",
    uretimHacmi: 0,
    uretimBirimi: "ton/yıl",
    adres: "",
    lat: 38.6191,
    lng: 27.4289,
    faaliyetSiniri: "Operasyonel kontrol",
    donemBaslangic: oneYearAgo,
    donemBitis: today,
  },
  scope1: {},
  scope2: { sebeke: "TR_grid_2024" },
  scope3: {},
  veriKalitesi: [],
  notlar: "",
};

export function EmissionForm({ firmalar }: { firmalar: Firma[] }) {
  const [step, setStep] = useState(0);
  const [state, setState] = useState<FormState>(EMPTY);
  const [pending, startTransition] = useTransition();
  const [selectedFirmaId, setSelectedFirmaId] = useState<string>("");

  const totalSteps = STEPS.length;
  const progress = ((step + 1) / totalSteps) * 100;

  const update = <K extends keyof FormState>(key: K, val: Partial<FormState[K]>) =>
    setState((s) => ({ ...s, [key]: { ...(s[key] as object), ...val } as FormState[K] }));

  const updateFirma = (val: Partial<FirmaInfo>) =>
    setState((s) => ({ ...s, firma: { ...s.firma, ...val } }));

  function loadDemo() {
    setState(DEMO_VALUES);
    setSelectedFirmaId("");
    toast.success("Demo veri yüklendi — Egeli Tekstil A.Ş.");
  }

  function selectFirma(id: string) {
    setSelectedFirmaId(id);
    if (!id) return;
    const f = firmalar.find((x) => x.id === id);
    if (!f) return;
    updateFirma({
      firmaId: f.id,
      unvan: f.unvan,
      vergiNo: f.vergiNo ?? "",
      sektor: f.sektor,
      calisanSayisi: f.calisanSayisi ?? 0,
      ciroAraligi: f.ciroAraligi ?? "",
      uretimHacmi: f.uretimHacmi ?? 0,
      uretimBirimi: f.uretimBirimi ?? "ton/yıl",
      adres: f.adres ?? "",
      lat: f.lat ?? 38.6191,
      lng: f.lng ?? 27.4289,
      faaliyetSiniri: f.faaliyetSiniri ?? "Operasyonel kontrol",
    });
  }

  function validateStep(): string | null {
    if (step === 0) {
      const f = state.firma;
      if (!f.unvan) return "Firma unvanı zorunlu";
      if (!f.sektor) return "Sektör zorunlu";
      if (!f.calisanSayisi) return "Çalışan sayısı zorunlu";
      if (!f.ciroAraligi) return "Ciro aralığı zorunlu";
    }
    return null;
  }

  function next() {
    const err = validateStep();
    if (err) {
      toast.error(err);
      return;
    }
    setStep((s) => Math.min(s + 1, totalSteps - 1));
  }

  function prev() {
    setStep((s) => Math.max(s - 1, 0));
  }

  function submit() {
    startTransition(async () => {
      try {
        await submitKarbonRaporu({
          firma: state.firma,
          scope1: state.scope1,
          scope2: state.scope2,
          scope3: state.scope3,
          veriKalitesi: state.veriKalitesi,
          notlar: state.notlar,
        });
      } catch (e) {
        if (e instanceof Error && e.message.includes("NEXT_REDIRECT")) {
          return;
        }
        toast.error("Rapor kaydedilemedi: " + (e instanceof Error ? e.message : String(e)));
      }
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex flex-1 items-center gap-2 overflow-x-auto">
          {STEPS.map((s, i) => {
            const Icon = s.icon;
            const active = i === step;
            const done = i < step;
            return (
              <div key={i} className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setStep(i)}
                  className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? "bg-brand-600 text-white shadow-sm"
                      : done
                        ? "bg-brand-100 text-brand-800"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{s.ad}</span>
                  <span className="sm:hidden">{i + 1}</span>
                </button>
                {i < STEPS.length - 1 ? <ChevronRight className="h-3 w-3 text-slate-300" /> : null}
              </div>
            );
          })}
        </div>
        <Button variant="ghost" size="sm" onClick={loadDemo} type="button">
          Demo doldur
        </Button>
      </div>
      <Progress value={progress} />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {(() => {
              const Icon = STEPS[step].icon;
              return <Icon className="h-5 w-5 text-brand-600" />;
            })()}
            {step + 1}. {STEPS[step].ad}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {step === 0 ? (
            <Step0
              firma={state.firma}
              updateFirma={updateFirma}
              firmalar={firmalar}
              selectedFirmaId={selectedFirmaId}
              selectFirma={selectFirma}
            />
          ) : null}
          {step === 1 ? <Step1 scope1={state.scope1} update={(v) => update("scope1", v)} /> : null}
          {step === 2 ? <Step2 scope2={state.scope2} update={(v) => update("scope2", v)} /> : null}
          {step === 3 ? <Step3 scope3={state.scope3} update={(v) => update("scope3", v)} /> : null}
          {step === 4 ? (
            <Step4
              state={state}
              updateQuality={(q) => setState((s) => ({ ...s, veriKalitesi: q }))}
              updateNotlar={(n) => setState((s) => ({ ...s, notlar: n }))}
            />
          ) : null}
        </CardContent>
      </Card>

      <div className="flex items-center justify-between">
        <Button variant="outline" onClick={prev} disabled={step === 0 || pending} type="button">
          <ChevronLeft className="mr-1 h-4 w-4" />
          Geri
        </Button>
        {step < totalSteps - 1 ? (
          <Button onClick={next} type="button">
            İleri
            <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        ) : (
          <Button onClick={submit} disabled={pending} type="button">
            {pending ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : null}
            Raporu Hesapla
          </Button>
        )}
      </div>
    </div>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="flex items-center gap-1.5">
        {label}
        {hint ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <Info className="h-3 w-3 text-slate-400" />
            </TooltipTrigger>
            <TooltipContent>{hint}</TooltipContent>
          </Tooltip>
        ) : null}
      </Label>
      {children}
    </div>
  );
}

function Step0({
  firma,
  updateFirma,
  firmalar,
  selectedFirmaId,
  selectFirma,
}: {
  firma: FirmaInfo;
  updateFirma: (val: Partial<FirmaInfo>) => void;
  firmalar: Firma[];
  selectedFirmaId: string;
  selectFirma: (id: string) => void;
}) {
  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-brand-200 bg-brand-50/40 p-4">
        <Label className="text-xs uppercase tracking-wide text-brand-800">
          Mevcut firma seç (opsiyonel)
        </Label>
        <Select value={selectedFirmaId} onValueChange={selectFirma}>
          <SelectTrigger className="mt-2 bg-white">
            <SelectValue placeholder="Yeni firma için boş bırak" />
          </SelectTrigger>
          <SelectContent>
            {firmalar.map((f) => (
              <SelectItem key={f.id} value={f.id}>
                {f.unvan} · {f.sektor}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Firma unvanı *">
          <Input value={firma.unvan} onChange={(e) => updateFirma({ unvan: e.target.value })} />
        </Field>
        <Field label="Vergi kimlik no" hint="10 haneli VKN">
          <Input
            value={firma.vergiNo}
            maxLength={10}
            onChange={(e) => updateFirma({ vergiNo: e.target.value.replace(/\D/g, "") })}
          />
        </Field>
        <Field label="Sektör *">
          <Select value={firma.sektor} onValueChange={(v) => updateFirma({ sektor: v })}>
            <SelectTrigger>
              <SelectValue placeholder="Seç..." />
            </SelectTrigger>
            <SelectContent>
              {SEKTORLER.map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field label="Çalışan sayısı *">
          <Input
            type="number"
            min={0}
            value={firma.calisanSayisi || ""}
            onChange={(e) => updateFirma({ calisanSayisi: parseInt(e.target.value) || 0 })}
          />
        </Field>
        <Field label="Yıllık ciro aralığı *">
          <Select value={firma.ciroAraligi} onValueChange={(v) => updateFirma({ ciroAraligi: v })}>
            <SelectTrigger>
              <SelectValue placeholder="Seç..." />
            </SelectTrigger>
            <SelectContent>
              {CIRO.map((c) => (
                <SelectItem key={c} value={c}>
                  {c === "<1M" ? "1 M₺ altı" : c === ">250M" ? "250 M₺ üstü" : `${c} ₺`}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <div className="grid grid-cols-2 gap-2">
          <Field label="Üretim hacmi">
            <Input
              type="number"
              min={0}
              value={firma.uretimHacmi || ""}
              onChange={(e) => updateFirma({ uretimHacmi: parseFloat(e.target.value) || 0 })}
            />
          </Field>
          <Field label="Birim">
            <Select
              value={firma.uretimBirimi}
              onValueChange={(v) => updateFirma({ uretimBirimi: v })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {URETIM_BIRIM.map((b) => (
                  <SelectItem key={b} value={b}>
                    {b}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        </div>
        <Field
          label="Faaliyet sınırları"
          hint="GHG Protocol'e göre konsolidasyon yaklaşımı"
        >
          <Select
            value={firma.faaliyetSiniri}
            onValueChange={(v) => updateFirma({ faaliyetSiniri: v })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {FAALIYET_SINIRI.map((f) => (
                <SelectItem key={f} value={f}>
                  {f}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field label="Tesis adresi">
          <Textarea
            value={firma.adres}
            rows={2}
            onChange={(e) => updateFirma({ adres: e.target.value })}
          />
        </Field>
        <div className="grid grid-cols-2 gap-2">
          <Field label="Enlem (lat)" hint="Manisa OSB merkez: 38.6191">
            <Input
              type="number"
              step="0.0001"
              value={firma.lat}
              onChange={(e) => updateFirma({ lat: parseFloat(e.target.value) || 0 })}
            />
          </Field>
          <Field label="Boylam (lng)" hint="Manisa OSB merkez: 27.4289">
            <Input
              type="number"
              step="0.0001"
              value={firma.lng}
              onChange={(e) => updateFirma({ lng: parseFloat(e.target.value) || 0 })}
            />
          </Field>
        </div>
        <Field label="Dönem başlangıç">
          <Input
            type="date"
            value={firma.donemBaslangic}
            onChange={(e) => updateFirma({ donemBaslangic: e.target.value })}
          />
        </Field>
        <Field label="Dönem bitiş">
          <Input
            type="date"
            value={firma.donemBitis}
            onChange={(e) => updateFirma({ donemBitis: e.target.value })}
          />
        </Field>
      </div>
    </div>
  );
}

function NumField({
  label,
  hint,
  value,
  onChange,
  suffix,
}: {
  label: string;
  hint?: string;
  value?: number;
  onChange: (v: number) => void;
  suffix?: string;
}) {
  return (
    <Field label={label} hint={hint}>
      <div className="relative">
        <Input
          type="number"
          min={0}
          value={value ?? ""}
          onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        />
        {suffix ? (
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
            {suffix}
          </span>
        ) : null}
      </div>
    </Field>
  );
}

function Step1({
  scope1,
  update,
}: {
  scope1: Scope1Input;
  update: (val: Partial<Scope1Input>) => void;
}) {
  return (
    <div className="space-y-6">
      <SubSectionTitle title="Sabit yanma" desc="Kazanlar, fırınlar, jeneratörler" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <NumField
          label="Doğalgaz"
          hint="m³/yıl"
          value={scope1.dogalgaz_m3}
          onChange={(v) => update({ dogalgaz_m3: v })}
          suffix="m³"
        />
        <NumField
          label="Fuel-oil"
          value={scope1.fuel_oil_L}
          onChange={(v) => update({ fuel_oil_L: v })}
          suffix="L"
        />
        <NumField
          label="LPG (sabit)"
          value={scope1.lpg_kg}
          onChange={(v) => update({ lpg_kg: v })}
          suffix="kg"
        />
        <NumField
          label="Kömür/Linyit"
          value={scope1.komur_ton}
          onChange={(v) => update({ komur_ton: v })}
          suffix="ton"
        />
        <NumField
          label="Biyokütle"
          hint="Biyojenik karbon olarak sayılır"
          value={scope1.biokutle_ton}
          onChange={(v) => update({ biokutle_ton: v })}
          suffix="ton"
        />
      </div>

      <SubSectionTitle title="Hareketli yanma (filo)" desc="Şirket araçları" />
      <div className="grid gap-4 sm:grid-cols-3">
        <NumField label="Dizel" value={scope1.dizel_L} onChange={(v) => update({ dizel_L: v })} suffix="L" />
        <NumField label="Benzin" value={scope1.benzin_L} onChange={(v) => update({ benzin_L: v })} suffix="L" />
        <NumField
          label="LPG (otomotiv)"
          value={scope1.lpg_otomotiv_kg}
          onChange={(v) => update({ lpg_otomotiv_kg: v })}
          suffix="kg"
        />
      </div>

      <SubSectionTitle title="Proses & Kaçak Emisyonlar" desc="Kimyasal/fiziksel prosesler, soğutucu gazlar" />
      <div className="grid gap-4 sm:grid-cols-3">
        <NumField
          label="Proses emisyonu"
          hint="Doğrudan tCO₂e girişi (varsa)"
          value={scope1.proses_emisyon_tCO2e}
          onChange={(v) => update({ proses_emisyon_tCO2e: v })}
          suffix="tCO₂e"
        />
        <Field label="Soğutucu gaz tipi">
          <Select
            value={scope1.sogutucu_tipi}
            onValueChange={(v) => update({ sogutucu_tipi: v as Scope1Input["sogutucu_tipi"] })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Seç..." />
            </SelectTrigger>
            <SelectContent>
              {["R-134a", "R-410A", "R-22", "R-404A", "R-32", "Diger"].map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <NumField
          label="Soğutucu sızıntısı"
          value={scope1.sogutucu_sizinti_kg}
          onChange={(v) => update({ sogutucu_sizinti_kg: v })}
          suffix="kg"
        />
        <NumField
          label="Yangın söndürme dolumu"
          value={scope1.yangin_sondurme_kg}
          onChange={(v) => update({ yangin_sondurme_kg: v })}
          suffix="kg"
        />
      </div>
    </div>
  );
}

function Step2({
  scope2,
  update,
}: {
  scope2: Scope2Input;
  update: (val: Partial<Scope2Input>) => void;
}) {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <NumField
          label="Satın alınan elektrik"
          hint="Yıllık toplam kWh"
          value={scope2.elektrik_kWh}
          onChange={(v) => update({ elektrik_kWh: v })}
          suffix="kWh"
        />
        <Field label="Şebeke karışımı" hint="Yeşil sertifikalı tedarik Scope 2'yi sıfırlar">
          <Select
            value={scope2.sebeke ?? "TR_grid_2024"}
            onValueChange={(v) => update({ sebeke: v as Scope2Input["sebeke"] })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="TR_grid_2024">Türkiye ulusal şebeke (0.442 kg/kWh)</SelectItem>
              <SelectItem value="TR_yesil_sertifikali">Yeşil sertifikalı (I-REC, 0 kg/kWh)</SelectItem>
              <SelectItem value="TR_karma">Karma tedarik (0.265 kg/kWh)</SelectItem>
            </SelectContent>
          </Select>
        </Field>
      </div>
      <SubSectionTitle title="Satın alınan diğer enerji" desc="Buhar, ısı, soğutma — GJ cinsinden" />
      <div className="grid gap-4 sm:grid-cols-3">
        <NumField label="Buhar" value={scope2.buhar_GJ} onChange={(v) => update({ buhar_GJ: v })} suffix="GJ" />
        <NumField label="Isı" value={scope2.isi_GJ} onChange={(v) => update({ isi_GJ: v })} suffix="GJ" />
        <NumField
          label="Soğutma"
          value={scope2.sogutma_GJ}
          onChange={(v) => update({ sogutma_GJ: v })}
          suffix="GJ"
        />
      </div>
    </div>
  );
}

function Step3({
  scope3,
  update,
}: {
  scope3: Scope3Input;
  update: (val: Partial<Scope3Input>) => void;
}) {
  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        GHG Protocol Scope 3 standardı 15 kategori tanımlar. Sektörünüz için ilgili olanları doldurun, diğerlerini atlayın.
      </p>

      <SubSectionTitle title="K1 — Satın alınan mal ve hizmetler" desc="Harcama bazlı tahmin" />
      <NumField
        label="Yıllık satınalma (₺)"
        hint="Hammadde + hizmet harcamaları"
        value={scope3.k1_harcama_TRY}
        onChange={(v) => update({ k1_harcama_TRY: v })}
        suffix="₺"
      />

      <SubSectionTitle title="K4 — Yukarı yönlü taşıma" desc="Hammadde lojistiği" />
      <div className="grid gap-4 sm:grid-cols-2">
        <NumField
          label="Taşıma"
          value={scope3.k4_yukari_taşıma_ton_km}
          onChange={(v) => update({ k4_yukari_taşıma_ton_km: v })}
          suffix="ton-km"
        />
        <Field label="Mod">
          <Select
            value={scope3.k4_taşıma_modu ?? "kamyon"}
            onValueChange={(v) => update({ k4_taşıma_modu: v as Scope3Input["k4_taşıma_modu"] })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="kamyon">Karayolu (kamyon)</SelectItem>
              <SelectItem value="tren">Demiryolu</SelectItem>
              <SelectItem value="gemi">Denizyolu</SelectItem>
              <SelectItem value="hava">Havayolu</SelectItem>
            </SelectContent>
          </Select>
        </Field>
      </div>

      <SubSectionTitle title="K5 — Operasyonel atıklar" desc="Bertaraf yöntemine göre" />
      <div className="grid gap-4 sm:grid-cols-3">
        <NumField
          label="Normal atık (depolama)"
          value={scope3.k5_atik_normal_ton}
          onChange={(v) => update({ k5_atik_normal_ton: v })}
          suffix="ton"
        />
        <NumField
          label="Tehlikeli atık"
          value={scope3.k5_atik_tehlikeli_ton}
          onChange={(v) => update({ k5_atik_tehlikeli_ton: v })}
          suffix="ton"
        />
        <NumField
          label="Geri kazanıma giden"
          value={scope3.k5_atik_geri_kazanim_ton}
          onChange={(v) => update({ k5_atik_geri_kazanim_ton: v })}
          suffix="ton"
        />
      </div>

      <SubSectionTitle title="K6 — İş seyahatleri" />
      <div className="grid gap-4 sm:grid-cols-2">
        <NumField
          label="Araç ile seyahat"
          value={scope3.k6_seyahat_araba_km}
          onChange={(v) => update({ k6_seyahat_araba_km: v })}
          suffix="km"
        />
        <NumField
          label="Uçak ile seyahat"
          value={scope3.k6_seyahat_ucak_km}
          onChange={(v) => update({ k6_seyahat_ucak_km: v })}
          suffix="km"
        />
      </div>

      <SubSectionTitle title="K7 — Çalışan ulaşımı" desc="İş günü × günlük km × çalışan" />
      <div className="grid gap-4 sm:grid-cols-2">
        <NumField
          label="Ortalama günlük km (gidiş+dönüş × çalışan)"
          value={scope3.k7_calisan_km_gun}
          onChange={(v) => update({ k7_calisan_km_gun: v })}
          suffix="km/gün"
        />
        <NumField
          label="Yıllık iş günü"
          value={scope3.k7_is_gunu}
          onChange={(v) => update({ k7_is_gunu: v })}
          suffix="gün"
        />
      </div>

      <SubSectionTitle title="K9 — Aşağı yönlü taşıma" desc="Ürün dağıtımı" />
      <NumField
        label="Taşıma"
        value={scope3.k9_asagi_taşıma_ton_km}
        onChange={(v) => update({ k9_asagi_taşıma_ton_km: v })}
        suffix="ton-km"
      />

      <SubSectionTitle title="K11 — Satılan ürünlerin kullanımı" desc="Ürün ömrü × yıllık enerji" />
      <div className="grid gap-4 sm:grid-cols-2">
        <NumField
          label="Ürün ömrü"
          value={scope3.k11_urun_omru_yil}
          onChange={(v) => update({ k11_urun_omru_yil: v })}
          suffix="yıl"
        />
        <NumField
          label="Yıllık enerji tüketimi/ürün"
          value={scope3.k11_yillik_enerji_kWh}
          onChange={(v) => update({ k11_yillik_enerji_kWh: v })}
          suffix="kWh"
        />
      </div>
    </div>
  );
}

function Step4({
  state,
  updateQuality,
  updateNotlar,
}: {
  state: FormState;
  updateQuality: (q: DataQualityItem[]) => void;
  updateNotlar: (n: string) => void;
}) {
  const ALANLAR = [
    "Elektrik tüketimi",
    "Doğalgaz tüketimi",
    "Filo yakıtı",
    "Soğutucu sızıntı",
    "Scope 3 K1 harcama",
    "Lojistik (K4/K9)",
    "Atık miktarı",
    "Çalışan ulaşımı",
  ];

  function setItem(alan: string, partial: Partial<DataQualityItem>) {
    const exists = state.veriKalitesi.find((q) => q.alan === alan);
    if (exists) {
      updateQuality(
        state.veriKalitesi.map((q) => (q.alan === alan ? { ...q, ...partial } : q)),
      );
    } else {
      updateQuality([
        ...state.veriKalitesi,
        { alan, kaynak: "tahmin", belirsizlik: "orta", ...partial },
      ]);
    }
  }

  function getItem(alan: string): DataQualityItem | undefined {
    return state.veriKalitesi.find((q) => q.alan === alan);
  }

  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        Her veri alanı için kaynağı ve belirsizlik seviyesini belirt. Bu, raporun güvenilirlik bandını
        ve belirsizlik analizini şekillendirir.
      </p>

      <div className="space-y-3">
        {ALANLAR.map((alan) => {
          const item = getItem(alan);
          return (
            <div
              key={alan}
              className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50/40 p-4 sm:flex-row sm:items-center"
            >
              <span className="flex-1 text-sm font-medium text-slate-800">{alan}</span>
              <Select
                value={item?.kaynak ?? ""}
                onValueChange={(v) => setItem(alan, { kaynak: v as DataQualityItem["kaynak"] })}
              >
                <SelectTrigger className="w-full sm:w-44 bg-white">
                  <SelectValue placeholder="Kaynak" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="fatura">Fatura</SelectItem>
                  <SelectItem value="sayac">Sayaç okuma</SelectItem>
                  <SelectItem value="kalibreli">Kalibreli ölçüm</SelectItem>
                  <SelectItem value="tedarikci">Tedarikçi beyanı</SelectItem>
                  <SelectItem value="tahmin">Tahmin</SelectItem>
                </SelectContent>
              </Select>
              <RadioGroup
                className="flex gap-3"
                value={item?.belirsizlik ?? "orta"}
                onValueChange={(v) =>
                  setItem(alan, { belirsizlik: v as DataQualityItem["belirsizlik"] })
                }
              >
                {(["dusuk", "orta", "yuksek"] as const).map((b) => (
                  <Label key={b} className="flex cursor-pointer items-center gap-1.5 text-xs">
                    <RadioGroupItem value={b} />
                    {b === "dusuk" ? "Düşük" : b === "orta" ? "Orta" : "Yüksek"}
                  </Label>
                ))}
              </RadioGroup>
              {item ? (
                <Badge variant="outline" className="self-start sm:self-auto">
                  Kayıtlı
                </Badge>
              ) : null}
            </div>
          );
        })}
      </div>

      <Field label="Notlar (opsiyonel)" hint="Önemli varsayımlar, sınırlandırmalar">
        <Textarea
          value={state.notlar}
          rows={3}
          onChange={(e) => updateNotlar(e.target.value)}
          placeholder="Örn. K11 ve K12 kategorileri ürün ömrü tahminine dayalı, %15 belirsizlik bandı uygulandı..."
        />
      </Field>
    </div>
  );
}

function SubSectionTitle({ title, desc }: { title: string; desc?: string }) {
  return (
    <div>
      <h4 className="text-sm font-semibold uppercase tracking-wide text-slate-700">{title}</h4>
      {desc ? <p className="mt-0.5 text-xs text-muted-foreground">{desc}</p> : null}
    </div>
  );
}
