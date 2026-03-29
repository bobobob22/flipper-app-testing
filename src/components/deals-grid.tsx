import { Search } from "lucide-react";
import { DealCard } from "./deal-card";
import type { Deal } from "@/lib/db/schema";

interface DealsGridProps {
  deals: Deal[];
}

/**
 * Czysto prezentacyjny Server Component.
 * Całe filtrowanie odbywa się po stronie serwera (Drizzle WHERE clauses w page.tsx).
 * Ten komponent po prostu renderuje dostarczone oferty.
 */
export function DealsGrid({ deals }: DealsGridProps) {
  if (deals.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/[0.06] py-20 text-center">
        <Search className="h-10 w-10 text-slate-700" />
        <p className="mt-3 text-sm font-medium text-slate-500">Brak ofert</p>
        <p className="mt-1 text-xs text-slate-700">
          Spróbuj zmienić filtry lub dodaj pierwszą ofertę.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-slate-500">
        Znaleziono{" "}
        <span className="font-semibold text-white">{deals.length}</span>{" "}
        {deals.length === 1 ? "ofertę" : "ofert"}
      </p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {deals.map((deal) => (
          <DealCard key={deal.id} deal={deal} />
        ))}
      </div>
    </div>
  );
}
