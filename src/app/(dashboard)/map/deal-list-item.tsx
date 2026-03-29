import { Building2 } from "lucide-react";
import { APP_ROUTES, DEAL_STATUS_LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { Deal } from "@/lib/db/schema";

const STATUS_DOT: Record<Deal["status"], string> = {
  new:       "bg-sky-400",
  analyzing: "bg-amber-400",
  hot:       "bg-orange-400",
  passed:    "bg-slate-500",
  closed:    "bg-emerald-400",
};

const STATUS_COLOR: Record<Deal["status"], string> = {
  new:       "text-sky-400",
  analyzing: "text-amber-400",
  hot:       "text-orange-400",
  passed:    "text-muted-foreground",
  closed:    "text-emerald-400",
};

function aiScoreColor(score: number) {
  if (score >= 80) return "text-emerald-400";
  if (score >= 60) return "text-amber-400";
  return "text-red-400";
}

export function DealListItem({ deal }: { deal: Deal }) {
  return (
    <a
      href={APP_ROUTES.deal(deal.id)}
      className="group flex items-start gap-3 border-b border-border px-4 py-3 transition-colors hover:bg-muted/50"
    >
      <div className="mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground transition-colors group-hover:bg-primary/10 group-hover:text-primary">
        <Building2 className="h-4 w-4" />
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-foreground">{deal.address}</p>
        <p className="truncate text-xs text-muted-foreground">{deal.city}, {deal.state} {deal.zipCode}</p>
        <div className="mt-1.5 flex items-center gap-3">
          <span className="text-xs font-semibold text-foreground">
            {deal.askingPrice.toLocaleString("pl-PL")} zł
          </span>
          {deal.sqft && (
            <span className="text-[11px] text-muted-foreground/60">{deal.sqft} m²</span>
          )}
          <span className={cn("flex items-center gap-1 text-[11px]", STATUS_COLOR[deal.status])}>
            <span className={cn("h-1.5 w-1.5 rounded-full", STATUS_DOT[deal.status])} />
            {DEAL_STATUS_LABELS[deal.status]}
          </span>
        </div>
      </div>

      {deal.aiScore !== null && (
        <span className={cn("flex-shrink-0 text-right text-sm font-bold", aiScoreColor(deal.aiScore))}>
          {deal.aiScore}
        </span>
      )}
    </a>
  );
}
