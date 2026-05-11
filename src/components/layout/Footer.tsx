import Link from "next/link";
import { Leaf } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-slate-50">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 text-white">
                <Leaf className="h-4 w-4" />
              </span>
              <span className="font-semibold text-slate-900">YeşilKöprü</span>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">
              Manisa OSB için sürdürülebilir sanayi portalı. Karbonu ölç, atığı eşleştir, geleceği
              tasarla.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-slate-900">Modüller</h4>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/karbon" className="hover:text-brand-700">
                  Karbon Asistanı
                </Link>
              </li>
              <li>
                <Link href="/simbiyoz" className="hover:text-brand-700">
                  Simbiyoz Marketplace
                </Link>
              </li>
              <li>
                <Link href="/oyun" className="hover:text-brand-700">
                  Fabrika Simülasyonu
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-slate-900">Kaynaklar</h4>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/oyun/sozluk" className="hover:text-brand-700">
                  Sözlük
                </Link>
              </li>
              <li>
                <Link href="/oyun/liderlik" className="hover:text-brand-700">
                  Liderlik Tablosu
                </Link>
              </li>
              <li>
                <Link href="/karbon/kiyasla" className="hover:text-brand-700">
                  Dönem Kıyaslama
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-slate-900">Proje</h4>
            <p className="mt-3 text-sm text-muted-foreground">
              Erasmus+ KA220-HED <strong className="text-slate-700">EmpowerED</strong> projesi
              kapsamında, Manisa Celal Bayar Üniversitesi öğrencileri tarafından geliştirilmiştir.
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-slate-200 pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} YeşilKöprü Portalı — MIT Lisansı</span>
          <span>Tamamen lokal çalışır. Cloud bağımlılığı yoktur.</span>
        </div>
      </div>
    </footer>
  );
}
