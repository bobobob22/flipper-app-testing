"use client";

import { useTransition } from "react";
import { Trash2, Loader2 } from "lucide-react";
import { updateDealStatus, deleteDeal } from "@/actions/deals";
import { EditDealModal } from "@/components/edit-deal-modal";
import { DEAL_STATUS_LABELS } from "@/lib/constants";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import type { Deal } from "@/lib/db/schema";

const STATUS_DOT: Record<Deal["status"], string> = {
  new:       "bg-sky-500",
  analyzing: "bg-amber-500",
  hot:       "bg-orange-500",
  passed:    "bg-muted-foreground",
  closed:    "bg-emerald-500",
};

export function DealDetailActions({ deal }: { deal: Deal }) {
  const [isPending, startTransition] = useTransition();

  function handleStatusChange(e: React.ChangeEvent<HTMLSelectElement>) {
    startTransition(() => updateDealStatus(deal.id, e.target.value as Deal["status"]));
  }

  function handleDelete() {
    if (!confirm(`Usunąć ofertę "${deal.address}"? Tej operacji nie można cofnąć.`)) return;
    startTransition(() => deleteDeal(deal.id));
  }

  return (
    <div className="flex flex-wrap items-end gap-3">
      {/* Status */}
      <div className="flex flex-col gap-1.5">
        <Label className="text-[10px] uppercase tracking-widest text-muted-foreground/60">Status</Label>
        <div className="relative">
          <select
            value={deal.status}
            onChange={handleStatusChange}
            disabled={isPending}
            className="h-9 rounded-lg border border-border bg-input pl-7 pr-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring transition-colors disabled:opacity-60 cursor-pointer"
          >
            {(Object.entries(DEAL_STATUS_LABELS) as [Deal["status"], string][]).map(([value, label]) => (
              <option key={value} value={value} className="bg-popover">{label}</option>
            ))}
          </select>
          <span className={cn("pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-2 w-2 rounded-full", STATUS_DOT[deal.status])} />
        </div>
      </div>

      {/* Edit */}
      <EditDealModal deal={deal} />

      {/* Delete */}
      <button
        type="button"
        onClick={handleDelete}
        disabled={isPending}
        className="flex h-9 items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-3 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10 disabled:opacity-60"
      >
        {isPending
          ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
          : <Trash2 className="h-3.5 w-3.5" />}
        Usuń ofertę
      </button>
    </div>
  );
}
