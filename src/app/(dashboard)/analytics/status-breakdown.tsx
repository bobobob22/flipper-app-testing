import {
  Building2, Flame, CheckCircle2, Clock, XCircle, BarChart3,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface StatusConfig {
  label: string;
  color: string;
  bg: string;
  icon: LucideIcon;
}

const STATUS_CONFIG: Record<string, StatusConfig> = {
  new:       { label: "Nowe",        color: "text-sky-400",     bg: "bg-sky-500/10",     icon: Building2   },
  analyzing: { label: "Analizowane", color: "text-amber-400",   bg: "bg-amber-500/10",   icon: Clock       },
  hot:       { label: "Gorące",      color: "text-orange-400",  bg: "bg-orange-500/10",  icon: Flame       },
  passed:    { label: "Pominięte",   color: "text-slate-400",   bg: "bg-slate-500/10",   icon: XCircle     },
  closed:    { label: "Zamknięte",   color: "text-emerald-400", bg: "bg-emerald-500/10", icon: CheckCircle2 },
};

interface StatusBreakdownProps {
  byStatus: Record<string, number>;
  total: number;
}

export function StatusBreakdown({ byStatus, total }: StatusBreakdownProps) {
  if (total === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border py-16 text-center">
        <BarChart3 className="h-8 w-8 text-muted-foreground/30" />
        <p className="text-sm text-muted-foreground">Brak danych — dodaj pierwsze oferty</p>
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {Object.entries(STATUS_CONFIG).map(([status, cfg]) => {
        const count = byStatus[status] ?? 0;
        const pct   = total > 0 ? ((count / total) * 100).toFixed(0) : "0";
        const Icon  = cfg.icon;

        return (
          <div key={status} className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
            <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${cfg.bg} ${cfg.color}`}>
              <Icon className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">{cfg.label}</p>
              <p className="mt-0.5 text-2xl font-bold text-foreground">{count}</p>
            </div>
            <div className="h-1 w-full overflow-hidden rounded-full bg-muted">
              {/* style={{ width }} — Tailwind nie obsługuje dynamicznych %, stąd inline style */}
              <div className={`h-full rounded-full ${cfg.bg.replace("10", "40")}`} style={{ width: `${pct}%` }} />
            </div>
            <p className="text-[11px] text-muted-foreground/60">{pct}% portfela</p>
          </div>
        );
      })}
    </div>
  );
}
