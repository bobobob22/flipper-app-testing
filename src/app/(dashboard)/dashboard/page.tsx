import { Suspense } from "react";
import { Building2, Sparkles, TrendingUp, DollarSign } from "lucide-react";
import { createSupabaseServer } from "@/lib/supabase/server";
import { queryDeals } from "@/services/deals.service";
import { StatCard } from "@/components/ui/stat-card";
import { FilterSidebar } from "@/components/filter-sidebar";
import { DealsGrid } from "@/components/deals-grid";
import { AddDealModal } from "@/components/add-deal-modal";
import type { DealFilters } from "@/services/deals.service";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<DealFilters>;
}) {
  const [params, supabase] = await Promise.all([
    searchParams,
    createSupabaseServer(),
  ]);

  const { data: { user } } = await supabase.auth.getUser();
  const oferty = await queryDeals(user!.id, params);

  const gorace        = oferty.filter((o) => o.status === "hot").length;
  const wartoscPortfela = oferty.reduce((s, o) => s + o.askingPrice, 0);
  const sredniWynikAi =
    oferty.length > 0
      ? Math.round(oferty.reduce((s, o) => s + (o.aiScore ?? 0), 0) / oferty.length)
      : 0;

  return (
    <div className="flex flex-1 flex-col gap-6 overflow-y-auto p-6 lg:p-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Panel Ofert
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Analiza AI dla{" "}
            <span className="font-medium text-foreground">{oferty.length}</span>{" "}
            ofert
          </p>
        </div>
        <AddDealModal />
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Aktywne oferty"  value={String(oferty.length)}             change={12.5} icon={Building2} iconColor="text-indigo-400" />
        <StatCard label="Gorące oferty"   value={String(gorace)}                    change={8.3}  icon={Sparkles}  iconColor="text-amber-400" />
        <StatCard label="Wartość portfela" value={`${(wartoscPortfela / 1_000_000).toFixed(1)} mln zł`} change={-2.1} icon={DollarSign} iconColor="text-emerald-400" />
        <StatCard label="Śr. wynik AI"    value={String(sredniWynikAi)}             change={5.7}  icon={TrendingUp} iconColor="text-purple-400" />
      </div>

      <div className="flex gap-6 flex-1 min-h-0">
        <Suspense fallback={<FilterSidebarSkeleton />}>
          <FilterSidebar />
        </Suspense>
        <div className="flex-1 min-w-0">
          <DealsGrid deals={oferty} />
        </div>
      </div>
    </div>
  );
}

function FilterSidebarSkeleton() {
  return (
    <aside className="w-56 flex-shrink-0 flex flex-col gap-5 animate-pulse">
      <div className="h-5 w-20 rounded bg-muted" />
      <div className="h-9 rounded-lg bg-muted" />
      <div className="h-px bg-muted" />
      <div className="flex flex-col gap-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-7 rounded-lg bg-muted" />
        ))}
      </div>
    </aside>
  );
}
