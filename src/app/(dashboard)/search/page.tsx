import { Suspense } from "react";
import { Plus, Building2, SlidersHorizontal } from "lucide-react";
import { createSupabaseServer } from "@/lib/supabase/server";
import { queryDeals } from "@/services/deals.service";
import { DealCard } from "@/components/deal-card";
import { AddDealModal } from "@/components/add-deal-modal";
import { SearchFilters } from "./search-filters";
import type { DealFilters } from "@/services/deals.service";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<DealFilters>;
}) {
  const [params, supabase] = await Promise.all([searchParams, createSupabaseServer()]);
  const { data: { user } } = await supabase.auth.getUser();
  const results    = await queryDeals(user!.id, params);
  const hasFilters = Object.values(params).some(Boolean);

  return (
    <div className="flex flex-1 flex-col gap-6 overflow-y-auto p-6 lg:p-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Szukaj ofert</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {results.length > 0
              ? `Znaleziono ${results.length} ofert${results.length === 1 ? "ę" : ""}`
              : hasFilters
              ? "Brak wyników dla podanych filtrów"
              : "Przeglądaj i filtruj wszystkie swoje oferty"}
          </p>
        </div>
        <AddDealModal />
      </div>

      <Suspense fallback={<div className="h-12 rounded-xl animate-pulse bg-muted" />}>
        <SearchFilters />
      </Suspense>

      {results.length === 0 ? (
        <SearchEmptyState hasFilters={hasFilters} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {results.map((deal) => <DealCard key={deal.id} deal={deal} />)}
        </div>
      )}
    </div>
  );
}

function SearchEmptyState({ hasFilters }: { hasFilters: boolean }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-5 rounded-xl border border-dashed border-border py-20 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-border bg-muted">
        {hasFilters
          ? <SlidersHorizontal className="h-7 w-7 text-muted-foreground/40" />
          : <Building2 className="h-7 w-7 text-muted-foreground/40" />}
      </div>
      <div>
        <p className="text-sm font-semibold text-foreground">
          {hasFilters ? "Brak ofert dla tych filtrów" : "Nie masz jeszcze żadnych ofert"}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          {hasFilters
            ? "Spróbuj zmienić lub wyczyścić filtry wyszukiwania"
            : "Dodaj swoją pierwszą ofertę i pozwól AI ją ocenić"}
        </p>
      </div>
      {!hasFilters && (
        <div className="flex items-center gap-1.5 rounded-lg border border-primary/20 bg-primary/5 px-3 py-1.5 text-xs text-primary">
          <Plus className="h-3.5 w-3.5" />
          Kliknij &quot;Dodaj nową ofertę&quot; w prawym górnym rogu
        </div>
      )}
    </div>
  );
}
