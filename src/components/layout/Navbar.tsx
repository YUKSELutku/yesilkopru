import Link from "next/link";
import { Suspense } from "react";
import { Leaf, Recycle, Gamepad2 } from "lucide-react";
import { CO2Counter } from "@/components/shared/CO2Counter";

const NAV_ITEMS = [
  { href: "/karbon", label: "Karbon Asistanı", icon: Leaf },
  { href: "/simbiyoz", label: "Simbiyoz Marketplace", icon: Recycle },
  { href: "/oyun", label: "Fabrika Simülasyonu", icon: Gamepad2 },
];

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/85 backdrop-blur supports-[backdrop-filter]:bg-white/70">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-sm">
            <Leaf className="h-5 w-5" />
          </span>
          <span className="text-lg font-semibold tracking-tight text-slate-900">YeşilKöprü</span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-brand-50 hover:text-brand-700"
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <Suspense fallback={null}>
            <CO2Counter />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
