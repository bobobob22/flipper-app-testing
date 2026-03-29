import { cn, formatPercent } from "@/lib/utils";
import { Card, CardContent } from "./card";
import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string;
  change?: number;
  icon: LucideIcon;
  iconColor?: string;
}

export function StatCard({
  label,
  value,
  change,
  icon: Icon,
  iconColor = "text-primary",
}: StatCardProps) {
  const isPositive = (change ?? 0) >= 0;

  return (
    <Card>
      <CardContent className="flex items-center justify-between gap-4">
        <div className="flex-1 min-w-0">
          <p className="text-sm text-muted-foreground truncate">{label}</p>
          <p className="mt-1 text-2xl font-semibold text-foreground tracking-tight">
            {value}
          </p>
          {change !== undefined && (
            <p
              className={cn(
                "mt-1 text-xs font-medium",
                isPositive ? "text-emerald-400" : "text-destructive"
              )}
            >
              {formatPercent(change)} vs poprz. miesiąc
            </p>
          )}
        </div>
        <div
          className={cn(
            "flex-shrink-0 rounded-lg p-2.5 bg-muted",
            iconColor
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
      </CardContent>
    </Card>
  );
}
