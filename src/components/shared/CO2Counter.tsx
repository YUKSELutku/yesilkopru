import { Leaf } from "lucide-react";
import { getStat } from "@/db/queries";
import { formatNumber } from "@/lib/utils";

export async function CO2Counter() {
  const value = await getStat("kumulatif_co2_tasarrufu");
  return (
    <div className="hidden md:flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1.5 text-xs font-medium text-brand-800 ring-1 ring-brand-200">
      <Leaf className="h-3.5 w-3.5 text-brand-600" />
      <span>
        Tasarruf: <strong className="font-semibold">{formatNumber(value, 2)}</strong> ton CO₂e
      </span>
    </div>
  );
}
