import {
  Building2, Flame, DollarSign, Ruler, Sparkles, TrendingUp,
} from "lucide-react";
import { createSupabaseServer } from "@/lib/supabase/server";
import { queryAnalytics } from "@/services/analytics.service";
import { StatCard } from "@/components/ui/stat-card";
import { StatusBreakdown } from "./status-breakdown";

export default async function AnalyticsPage() {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  
  const stats = await queryAnalytics(user!.id);

  const totalValueM = (stats.totalValue / 1_000_000).toFixed(2);
  const avgPriceStr = stats.avgPricePerSqft
    ? `${stats.avgPricePerSqft.toLocaleString("pl-PL")} zł/m²`
    : "—";
  const avgScoreStr = stats.avgAiScore !== null ? String(stats.avgAiScore) : "—";
  const conversionStr = stats.totalDeals > 0
    ? `${((stats.hotDeals / stats.totalDeals) * 100).toFixed(1)}%`
    : "—";

  return (
    <div className="flex flex-1 flex-col gap-8 overflow-y-auto p-6 lg:p-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Analityka</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Statystyki obliczone na podstawie Twoich{" "}
          <span className="font-medium text-foreground">{stats.totalDeals}</span> ofert
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        <StatCard label="Wszystkie oferty"    value={String(stats.totalDeals)} icon={Building2}  iconColor="text-indigo-400" />
        <StatCard label="Gorące okazje"       value={String(stats.hotDeals)}   icon={Flame}      iconColor="text-orange-400" />
        <StatCard label="Łączna wartość"      value={`${totalValueM} mln zł`}  icon={DollarSign} iconColor="text-emerald-400" />
        <StatCard label="Śr. cena za m²"      value={avgPriceStr}              icon={Ruler}      iconColor="text-sky-400" />
        <StatCard label="Śr. wynik AI"        value={avgScoreStr}              icon={Sparkles}   iconColor="text-purple-400" />
        <StatCard label="Konwersja hot/total" value={conversionStr}            icon={TrendingUp} iconColor="text-amber-400" />
      </div>

      <div>
        <h2 className="mb-4 text-base font-semibold text-foreground">Rozkład statusów</h2>
        <StatusBreakdown byStatus={stats.byStatus} total={stats.totalDeals} />
      </div>
    </div>
  );
}
