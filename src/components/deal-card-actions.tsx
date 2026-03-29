"use client";

import { useTransition, useState } from "react";
import { Trash2, ChevronDown, Loader2 } from "lucide-react";
import { updateDealStatus, deleteDeal } from "@/actions/deals";
import { DEAL_STATUS_LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { EditDealModal } from "@/components/edit-deal-modal";
import type { Deal } from "@/lib/db/schema";

const STATUS_COLORS: Record<Deal["status"], string> = {
  new:       "text-sky-500",
  analyzing: "text-amber-500",
  hot:       "text-orange-500",
  passed:    "text-muted-foreground",
  closed:    "text-emerald-500",
};

interface DealCardActionsProps {
  deal: Deal;
}

export function DealCardActions({ deal }: DealCardActionsProps) {
  const [isPending, startTransition] = useTransition();
  const [statusOpen, setStatusOpen] = useState(false);

  function handleStatusChange(status: Deal["status"]) {
    setStatusOpen(false);
    startTransition(() => updateDealStatus(deal.id, status));
  }

  function handleDelete(e: React.MouseEvent) {
    e.preventDefault();
    if (!confirm(`Usunąć ofertę "${deal.address}"? Tej operacji nie można cofnąć.`)) return;
    startTransition(() => deleteDeal(deal.id));
  }

  return (
    /*
     * Absolutnie pozycjonowana nakładka na karcie — poza elementem <Link>,
     * więc kliknięcie nie powoduje nawigacji.
     */
    <div
      className={cn(
        "absolute bottom-3 right-3 z-10 flex items-center gap-1",
        "opacity-0 group-hover/card:opacity-100 transition-opacity duration-150",
        isPending && "pointer-events-none opacity-60"
      )}
      onClick={(e) => e.preventDefault()}
    >
      {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />}

      {/* Status dropdown */}
      <div className="relative">
        <button
          type="button"
          onClick={(e) => { e.preventDefault(); setStatusOpen((v) => !v); }}
          className="flex items-center gap-1 rounded-md border border-border bg-popover px-2 py-1 text-[11px] font-medium text-foreground shadow-sm hover:bg-muted transition-colors"
        >
          <span className={STATUS_COLORS[deal.status]}>{DEAL_STATUS_LABELS[deal.status]}</span>
          <ChevronDown className="h-3 w-3 text-muted-foreground" />
        </button>

        {statusOpen && (
          <div className="absolute bottom-full mb-1 right-0 z-20 min-w-[140px] rounded-lg border border-border bg-popover shadow-lg overflow-hidden">
            {(Object.entries(DEAL_STATUS_LABELS) as [Deal["status"], string][]).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={(e) => { e.preventDefault(); handleStatusChange(value); }}
                className={cn(
                  "flex w-full items-center px-3 py-2 text-[12px] transition-colors hover:bg-muted",
                  deal.status === value ? "font-semibold text-primary" : "text-foreground"
                )}
              >
                <span className={cn("mr-2 h-1.5 w-1.5 rounded-full", {
                  "bg-sky-500":    value === "new",
                  "bg-amber-500":  value === "analyzing",
                  "bg-orange-500": value === "hot",
                  "bg-muted-foreground": value === "passed",
                  "bg-emerald-500": value === "closed",
                })} />
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Edit */}
      <EditDealModal deal={deal} compact />

      {/* Delete */}
      <button
        type="button"
        onClick={handleDelete}
        className="rounded-md border border-border bg-popover p-1.5 text-muted-foreground shadow-sm hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30 transition-colors"
        title="Usuń ofertę"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
