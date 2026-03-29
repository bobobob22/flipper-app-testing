import { MapPin, Flame, TrendingDown, BarChart2, Map } from "lucide-react";
import { createSupabaseServer } from "@/lib/supabase/server";
import { queryDeals } from "@/services/deals.service";
import { DealListItem } from "./deal-list-item";

export default async function MapPage() {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  const allDeals = await queryDeals(user!.id);
  const hotCount = allDeals.filter((d) => d.status === "hot").length;
  const newCount = allDeals.filter((d) => d.status === "new").length;

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="flex-shrink-0 border-b border-border px-6 py-4">
        <h1 className="text-xl font-bold tracking-tight text-foreground">Mapa rynku</h1>
        <p className="mt-0.5 text-sm text-muted-foreground">
          {allDeals.length} nieruchomości ·{" "}
          <span className="text-orange-400">{hotCount} gorących</span>
        </p>
      </div>

      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Lista nieruchomości */}
        <aside className="flex w-80 flex-shrink-0 flex-col overflow-hidden border-r border-border">
          <div className="flex-shrink-0 border-b border-border px-4 py-2.5">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground/50">
              Nieruchomości
            </p>
          </div>
          <div className="flex-1 overflow-y-auto">
            {allDeals.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
                <MapPin className="h-6 w-6 text-muted-foreground/20" />
                <p className="text-sm text-muted-foreground">Brak nieruchomości</p>
              </div>
            ) : (
              allDeals.map((deal) => <DealListItem key={deal.id} deal={deal} />)
            )}
          </div>
        </aside>

        {/* Placeholder mapy */}
        <div className="relative flex flex-1 flex-col items-center justify-center overflow-hidden bg-card">
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.04]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.3) 1px, transparent 1px)",
              backgroundSize: "40px 40px",
            }}
          />
          {/* Symulowane pinezki na mapie */}
          {allDeals.slice(0, 8).map((d, i) => (
            <div
              key={d.id}
              className="absolute flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-primary/40 bg-primary/20 shadow-lg shadow-primary/10"
              style={{ left: `${20 + (i * 37) % 60}%`, top: `${15 + (i * 29 + 10) % 65}%` }}
            >
              <div className={`h-2 w-2 rounded-full bg-primary`} />
            </div>
          ))}

          <div className="relative z-10 flex flex-col items-center gap-4 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-border bg-muted">
              <Map className="h-7 w-7 text-muted-foreground/40" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">Integracja mapy w przygotowaniu</p>
              <p className="mt-1 max-w-xs text-xs text-muted-foreground">
                Podłącz klucz API Google Maps lub Mapbox w zmiennych środowiskowych,
                aby wyświetlić interaktywną mapę nieruchomości.
              </p>
            </div>
            <div className="flex gap-3 text-[11px] text-muted-foreground">
              <span className="flex items-center gap-1"><BarChart2 className="h-3 w-3" /> {allDeals.length} ofert</span>
              <span className="flex items-center gap-1 text-orange-400"><Flame className="h-3 w-3" /> {hotCount} gorących</span>
              <span className="flex items-center gap-1 text-sky-400"><TrendingDown className="h-3 w-3" /> {newCount} nowych</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
