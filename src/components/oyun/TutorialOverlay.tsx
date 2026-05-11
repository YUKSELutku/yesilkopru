"use client";
import { useState } from "react";
import { GraduationCap, ChevronRight, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const STEPS = [
  {
    title: "Hoş geldin! 👋",
    body: "Bu fabrikayı sıfırdan kuracaksın. 30 turda bütçeyi yöneterek hem kâr et hem de karbon ayak izini düşür.",
  },
  {
    title: "1. Önce bir Üretim Hattı yerleştir",
    body: "Sağ panelden 🏭 Geleneksel Üretim Hattı'na tıkla. Sonra grid üzerinde boş bir hücreye tıklayarak yerleştir. Üretim para getirir ama emisyon yaratır.",
  },
  {
    title: "2. HUD'a göz at",
    body: "Sağda emisyon, enerji, memnuniyet kutuları var. Yüksek emisyon kötü, yüksek memnuniyet iyi.",
  },
  {
    title: "3. Bir Güneş Paneli ekle ☀️",
    body: "Yenilenebilir enerji Scope 2 emisyonunu düşürür. Güneş paneli enerji üretir ve emisyonu negatife çevirir.",
  },
  {
    title: "4. Komşuluk önemli! 🔄",
    body: "Atık Isı Değiştirici binasını Üretim Hattı'nın yanına koy. Endüstriyel Simbiyoz bonusu alırsın — komşu fabrikanın atık ısısını kullanırsın.",
  },
  {
    title: "5. Atık Geri Kazanım ♻️",
    body: "Üretim atıklarını gelire çeviren binayı yerleştir. Döngüsel ekonomi prensibini uygular.",
  },
  {
    title: "6. Tur Bitir'e bas",
    body: "Aşağıdaki HUD'da 'Turu Bitir' butonuna bas. Sonuçlar ve öğretici notlar gösterilir.",
  },
  {
    title: "Hadi başla! 🚀",
    body: "Hedeflerin: 30 turda 1500+ skor, 50 ton CO₂ altında emisyon. Strateji ve denge önemli. Başarılar!",
  },
];

export function TutorialOverlay() {
  const [step, setStep] = useState(0);
  const [closed, setClosed] = useState(false);

  if (closed) return null;
  const current = STEPS[step];

  return (
    <div className="fixed bottom-6 left-6 z-40 max-w-sm">
      <Card className="border-blue-300 bg-blue-50/95 shadow-lg backdrop-blur">
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-200 text-blue-700">
                <GraduationCap className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[10px] uppercase tracking-wide text-blue-700">
                  Tutorial · {step + 1}/{STEPS.length}
                </p>
                <p className="text-sm font-semibold text-blue-900">{current.title}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setClosed(true)}
              className="text-blue-600 hover:text-blue-900"
              aria-label="Kapat"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-3 text-xs text-blue-800">{current.body}</p>
          <div className="mt-3 flex items-center justify-between gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0}
            >
              Geri
            </Button>
            {step < STEPS.length - 1 ? (
              <Button size="sm" onClick={() => setStep((s) => s + 1)}>
                İleri
                <ChevronRight className="ml-1 h-3 w-3" />
              </Button>
            ) : (
              <Button size="sm" onClick={() => setClosed(true)}>
                Başla!
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
