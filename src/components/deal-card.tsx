import Link from "next/link";
import {
  MapPin, Bed, Bath, Maximize2, TrendingUp, Sparkles, BrainCircuit,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DealCardActions } from "@/components/deal-card-actions";
import { cn, formatCurrency, formatNumber } from "@/lib/utils";
import { DEAL_STATUS_LABELS } from "@/lib/constants";
import type { Deal } from "@/lib/db/schema";

interface DealCardProps {
  deal: Deal;
}

function AiScoreBar({ score }: { score: number }) {
  const color =
    score >= 80 ? "text-emerald-500 bg-emerald-500"
    : score >= 60 ? "text-indigo-500 bg-indigo-500"
    : score >= 40 ? "text-amber-500 bg-amber-500"
    :               "text-red-500 bg-red-500";
  const [textColor, barColor] = color.split(" ");

  return (
    <div className="flex items-center gap-2">
      <Sparkles className={cn("h-3.5 w-3.5 flex-shrink-0", textColor)} />
      <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
        <div className={cn("h-full rounded-full", barColor)} style={{ width: `${score}%` }} />
      </div>
      <span className={cn("text-xs font-semibold tabular-nums", textColor)}>{score}</span>
    </div>
  );
}

export function DealCard({ deal }: DealCardProps) {
  const zysk =
    deal.estimatedArv && deal.estimatedRehab
      ? deal.estimatedArv - deal.askingPrice - deal.estimatedRehab
      : null;

  return (
    <div className="relative group/card">
    <Link href={`/deals/${deal.id}`} className="block">
      <Card className="group hover:border-primary/20 transition-all duration-200 cursor-pointer flex flex-col h-full">
        {/* Miniatura */}
        <div className="relative h-44 overflow-hidden rounded-t-xl bg-gradient-to-br from-muted to-muted/50">
          <div className="absolute inset-0 flex items-center justify-center">
            <MapPin className="h-8 w-8 text-muted-foreground/20" />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-background/60 to-transparent" />
          <div className="absolute top-3 left-3">
            <Badge variant={deal.status as Deal["status"]}>
              {DEAL_STATUS_LABELS[deal.status]}
            </Badge>
          </div>
          {deal.aiScore !== null && (
            <div className="absolute top-3 right-3 flex items-center gap-1 rounded-full bg-background/80 border border-border px-2 py-1 backdrop-blur-sm">
              <Sparkles className="h-3 w-3 text-amber-400" />
              <span className="text-xs font-semibold text-foreground">{deal.aiScore}</span>
            </div>
          )}
          <div className="absolute bottom-3 left-3 right-3">
            <p className="text-sm font-medium text-white leading-tight truncate drop-shadow">
              {deal.address}
            </p>
            <p className="text-xs text-white/70 drop-shadow">
              {deal.city}, {deal.state} {deal.zipCode}
            </p>
          </div>
        </div>

        <CardContent className="flex-1 flex flex-col gap-4">
          {/* Cena */}
          <div className="flex items-baseline justify-between">
            <div>
              <p className="text-xl font-bold text-foreground">{formatCurrency(deal.askingPrice)}</p>
              {deal.estimatedArv && (
                <p className="text-xs text-muted-foreground">ARV: {formatCurrency(deal.estimatedArv)}</p>
              )}
            </div>
            {zysk !== null && (
              <div className="text-right">
                <p className="text-xs text-muted-foreground">Potencjalny zysk</p>
                <p className={cn("text-sm font-semibold", zysk > 0 ? "text-emerald-500" : "text-destructive")}>
                  {formatCurrency(zysk)}
                </p>
              </div>
            )}
          </div>

          {/* Parametry */}
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            {deal.bedrooms && (
              <span className="flex items-center gap-1"><Bed className="h-3.5 w-3.5" /> {deal.bedrooms} sypialnie</span>
            )}
            {deal.bathrooms && (
              <span className="flex items-center gap-1"><Bath className="h-3.5 w-3.5" /> {deal.bathrooms} łaz.</span>
            )}
            {deal.sqft && (
              <span className="flex items-center gap-1"><Maximize2 className="h-3.5 w-3.5" /> {formatNumber(deal.sqft)} m²</span>
            )}
          </div>

          {/* Wskaźniki zwrotu */}
          {(deal.capRate || deal.cashOnCash) && (
            <div className="grid grid-cols-2 gap-2">
              {deal.capRate && (
                <div className="rounded-lg border border-border bg-muted/50 p-2.5">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Stopa kapit.</p>
                  <p className="text-sm font-semibold text-foreground flex items-center gap-1">
                    <TrendingUp className="h-3 w-3 text-emerald-500" />
                    {Number(deal.capRate).toFixed(1)}%
                  </p>
                </div>
              )}
              {deal.cashOnCash && (
                <div className="rounded-lg border border-border bg-muted/50 p-2.5">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Zwrot got.</p>
                  <p className="text-sm font-semibold text-foreground flex items-center gap-1">
                    <TrendingUp className="h-3 w-3 text-emerald-500" />
                    {Number(deal.cashOnCash).toFixed(1)}%
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Pasek AI score */}
          {deal.aiScore !== null && <AiScoreBar score={deal.aiScore} />}

          {/* Analiza AI */}
          {deal.aiJustification && (
            <div className="rounded-lg border border-primary/20 bg-primary/5 p-3">
              <div className="flex items-center gap-1.5 mb-1">
                <BrainCircuit className="h-3.5 w-3.5 text-primary flex-shrink-0" />
                <p className="text-[10px] font-semibold uppercase tracking-wide text-primary">Analiza AI</p>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                {deal.aiJustification}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
    <DealCardActions deal={deal} />
    </div>
  );
}
