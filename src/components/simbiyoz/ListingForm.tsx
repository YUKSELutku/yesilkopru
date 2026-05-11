"use client";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { createListing, type CreateListingInput } from "@/app/simbiyoz/actions";
import type { Firma } from "@/db/schema";

const TIPLER = [
  { id: "atik", ad: "Atık", aciklama: "Üretim atığı, hurda" },
  { id: "yan_urun", ad: "Yan Ürün", aciklama: "İşlenebilir yan ürün" },
  { id: "atik_isi", ad: "Atık Isı", aciklama: "Baca gazı, atık buhar, kondens" },
  { id: "fazla_enerji", ad: "Fazla Enerji", aciklama: "Yenilenebilir, buhar" },
  { id: "ihtiyac", ad: "İhtiyaç", aciklama: "Hammadde, ısı, enerji ihtiyacı" },
];

const KATEGORI_OPTIONS: Record<string, { id: string; ad: string }[]> = {
  atik: [
    { id: "tekstil_kirpintisi", ad: "Tekstil kırpıntısı" },
    { id: "plastik_pe", ad: "Plastik (PE)" },
    { id: "plastik_pp", ad: "Plastik (PP)" },
    { id: "plastik_pet", ad: "Plastik (PET)" },
    { id: "karton_kagit", ad: "Karton / Kâğıt" },
    { id: "metal_hurda", ad: "Metal hurda" },
    { id: "ahsap_atik", ad: "Ahşap atık" },
    { id: "organik_atik", ad: "Organik atık" },
    { id: "camur", ad: "Çamur" },
    { id: "cam_kiriklari", ad: "Cam kırıkları" },
  ],
  yan_urun: [
    { id: "uretim_fazlasi_kumas", ad: "Üretim fazlası kumaş" },
    { id: "polimer_artigi", ad: "Polimer artığı" },
    { id: "talas", ad: "Talaş" },
    { id: "metal_hurda", ad: "Metal yan ürünü" },
    { id: "curuf", ad: "Cüruf / Kül" },
  ],
  atik_isi: [
    { id: "atik_isi_dusuk", ad: "Düşük sıcaklık (40-80°C)" },
    { id: "atik_isi_orta", ad: "Orta sıcaklık (80-200°C)" },
    { id: "atik_isi_yuksek", ad: "Yüksek sıcaklık (>200°C)" },
  ],
  fazla_enerji: [
    { id: "fazla_buhar", ad: "Buhar" },
    { id: "fazla_sicak_su", ad: "Sıcak su" },
    { id: "fazla_elektrik_yesil", ad: "Elektrik (yeşil sertifikalı)" },
    { id: "fazla_elektrik_karma", ad: "Elektrik (karma)" },
  ],
  ihtiyac: [
    { id: "ihtiyac_isitma", ad: "Isıtma" },
    { id: "ihtiyac_buhar", ad: "Buhar" },
    { id: "ihtiyac_proses_isisi", ad: "Proses ısısı" },
    { id: "ihtiyac_kurutma", ad: "Kurutma" },
    { id: "ihtiyac_elektrik", ad: "Elektrik" },
    { id: "ihtiyac_geri_donusum", ad: "Geri dönüşüm hammadde" },
    { id: "ihtiyac_pe_hammadde", ad: "PE hammadde" },
    { id: "ihtiyac_metal_hammadde", ad: "Metal hammadde" },
    { id: "ihtiyac_organik", ad: "Organik atık (biyogaz/kompost)" },
    { id: "ihtiyac_biokutle", ad: "Biyokütle" },
    { id: "ihtiyac_cam_hammadde", ad: "Cam hammadde" },
    { id: "ihtiyac_dolgu_malzemesi", ad: "Dolgu malzemesi" },
  ],
};

const BIRIM_PER_TIP: Record<string, string[]> = {
  atik: ["kg/ay", "kg/yıl", "ton/ay", "ton/yıl"],
  yan_urun: ["kg/ay", "ton/ay", "ton/yıl"],
  atik_isi: ["GJ/yıl", "MWh/yıl"],
  fazla_enerji: ["GJ/yıl", "kWh/yıl", "MWh/yıl"],
  ihtiyac: ["kg/ay", "ton/ay", "ton/yıl", "GJ/yıl", "kWh/yıl"],
};

export function ListingForm({ firmalar }: { firmalar: Firma[] }) {
  const [pending, startTransition] = useTransition();
  const [state, setState] = useState<CreateListingInput>({
    firmaId: firmalar[0]?.id ?? "",
    tip: "atik",
    kategori: "tekstil_kirpintisi",
    baslik: "",
    miktar: 0,
    birim: "kg/ay",
    siklik: "Aylık",
    kalite: "",
    mevcutBertaraf: "Düzenli depolama",
    mevcutBertarafMaliyeti: 0,
    aciklama: "",
    lat: 38.6191,
    lng: 27.4289,
  });

  const selectedFirma = firmalar.find((f) => f.id === state.firmaId);

  function update<K extends keyof CreateListingInput>(k: K, v: CreateListingInput[K]) {
    setState((s) => ({ ...s, [k]: v }));
  }

  function changeTip(tip: CreateListingInput["tip"]) {
    setState((s) => ({
      ...s,
      tip,
      kategori: KATEGORI_OPTIONS[tip][0]?.id ?? "",
      birim: BIRIM_PER_TIP[tip][0] ?? "kg/ay",
    }));
  }

  function selectFirma(id: string) {
    const f = firmalar.find((x) => x.id === id);
    if (f) {
      setState((s) => ({ ...s, firmaId: id, lat: f.lat ?? 38.6191, lng: f.lng ?? 27.4289 }));
    }
  }

  function submit() {
    if (!state.baslik) {
      toast.error("Başlık gerekli");
      return;
    }
    if (!state.miktar || state.miktar <= 0) {
      toast.error("Miktar gerekli");
      return;
    }
    if (!state.firmaId) {
      toast.error("Firma seç");
      return;
    }
    startTransition(async () => {
      try {
        await createListing(state);
      } catch (e) {
        if (e instanceof Error && e.message.includes("NEXT_REDIRECT")) return;
        toast.error("İlan oluşturulamadı: " + (e instanceof Error ? e.message : String(e)));
      }
    });
  }

  const kategoriler = KATEGORI_OPTIONS[state.tip] ?? [];
  const birimler = BIRIM_PER_TIP[state.tip] ?? ["kg/ay"];

  return (
    <Card>
      <CardHeader>
        <CardTitle>İlan Bilgileri</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <Label>Firma</Label>
          <Select value={state.firmaId} onValueChange={selectFirma}>
            <SelectTrigger className="mt-1">
              <SelectValue />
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

        <div>
          <Label>İlan Tipi</Label>
          <RadioGroup
            value={state.tip}
            onValueChange={(v) => changeTip(v as CreateListingInput["tip"])}
            className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-5"
          >
            {TIPLER.map((t) => (
              <Label
                key={t.id}
                className={`flex cursor-pointer flex-col items-start gap-1 rounded-xl border p-3 transition-colors ${
                  state.tip === t.id ? "border-brand-400 bg-brand-50/40" : "border-slate-200"
                }`}
              >
                <div className="flex items-center gap-2">
                  <RadioGroupItem value={t.id} />
                  <span className="font-medium">{t.ad}</span>
                </div>
                <span className="text-[10px] text-muted-foreground">{t.aciklama}</span>
              </Label>
            ))}
          </RadioGroup>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label>Kategori</Label>
            <Select value={state.kategori} onValueChange={(v) => update("kategori", v)}>
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {kategoriler.map((k) => (
                  <SelectItem key={k.id} value={k.id}>
                    {k.ad}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Başlık</Label>
            <Input
              className="mt-1"
              placeholder="Örn. Pamuk Tekstil Kırpıntısı"
              value={state.baslik}
              onChange={(e) => update("baslik", e.target.value)}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <Label>Miktar</Label>
            <Input
              type="number"
              min={0}
              className="mt-1"
              value={state.miktar || ""}
              onChange={(e) => update("miktar", parseFloat(e.target.value) || 0)}
            />
          </div>
          <div>
            <Label>Birim</Label>
            <Select value={state.birim} onValueChange={(v) => update("birim", v)}>
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {birimler.map((b) => (
                  <SelectItem key={b} value={b}>
                    {b}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Sıklık</Label>
            <Select value={state.siklik} onValueChange={(v) => update("siklik", v)}>
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {["Tek seferlik", "Aylık", "Yıllık", "Sürekli"].map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div>
          <Label>Kalite / Özellik</Label>
          <Input
            className="mt-1"
            placeholder="Örn. Karışık pamuk %85, sentetik %15"
            value={state.kalite ?? ""}
            onChange={(e) => update("kalite", e.target.value)}
          />
        </div>

        {state.tip !== "ihtiyac" ? (
          <div className="grid gap-4 sm:grid-cols-2 rounded-xl border border-amber-200 bg-amber-50/40 p-4">
            <div>
              <Label>Mevcut Bertaraf Yöntemi</Label>
              <Select
                value={state.mevcutBertaraf}
                onValueChange={(v) => update("mevcutBertaraf", v)}
              >
                <SelectTrigger className="mt-1 bg-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[
                    "Düzenli depolama",
                    "Yakma",
                    "Hurdacı",
                    "Atmosfere salım",
                    "Soğutma kulesi",
                    "Şebekeye satış",
                    "Düzenli depolama (tehlikeli)",
                  ].map((b) => (
                    <SelectItem key={b} value={b}>
                      {b}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Yıllık Bertaraf Maliyeti (₺)</Label>
              <Input
                type="number"
                className="mt-1 bg-white"
                placeholder="Negatif değer = gelir"
                value={state.mevcutBertarafMaliyeti ?? ""}
                onChange={(e) => update("mevcutBertarafMaliyeti", parseFloat(e.target.value) || 0)}
              />
            </div>
          </div>
        ) : null}

        <div>
          <Label>Detaylı Açıklama</Label>
          <Textarea
            className="mt-1"
            rows={4}
            placeholder="Atığın/ihtiyacın detaylı açıklaması, koşullar..."
            value={state.aciklama ?? ""}
            onChange={(e) => update("aciklama", e.target.value)}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label>Enlem</Label>
            <Input
              type="number"
              step="0.0001"
              className="mt-1"
              value={state.lat}
              onChange={(e) => update("lat", parseFloat(e.target.value) || 0)}
            />
          </div>
          <div>
            <Label>Boylam</Label>
            <Input
              type="number"
              step="0.0001"
              className="mt-1"
              value={state.lng}
              onChange={(e) => update("lng", parseFloat(e.target.value) || 0)}
            />
          </div>
        </div>

        {selectedFirma ? (
          <div className="rounded-lg bg-slate-50 px-4 py-2 text-xs text-muted-foreground">
            <Badge variant="secondary" className="mr-2">
              {selectedFirma.sektor}
            </Badge>
            {selectedFirma.unvan} · {selectedFirma.adres}
          </div>
        ) : null}

        <div className="flex justify-end gap-2">
          <Button onClick={submit} disabled={pending}>
            {pending ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : null}
            İlanı Yayınla
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
