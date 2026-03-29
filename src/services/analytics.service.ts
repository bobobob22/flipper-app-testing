import { eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { deals } from "@/lib/db/schema";

export type AnalyticsStats = {
  totalDeals:       number;
  hotDeals:         number;
  totalValue:       number;
  avgPricePerSqft:  number | null;
  avgAiScore:       number | null;
  byStatus:         Record<string, number>;
};

export async function queryAnalytics(userId: string): Promise<AnalyticsStats> {
  const rows = await db
    .select()
    .from(deals)
    .where(eq(deals.userId, userId));

  const totalDeals  = rows.length;
  const hotDeals    = rows.filter((d) => d.status === "hot").length;
  const totalValue  = rows.reduce((s, d) => s + d.askingPrice, 0);

  const withSqft    = rows.filter((d) => d.sqft && d.sqft > 0);
  const avgPricePerSqft =
    withSqft.length > 0
      ? Math.round(withSqft.reduce((s, d) => s + d.askingPrice / d.sqft!, 0) / withSqft.length)
      : null;

  const withScore   = rows.filter((d) => d.aiScore !== null);
  const avgAiScore  =
    withScore.length > 0
      ? Math.round(withScore.reduce((s, d) => s + (d.aiScore ?? 0), 0) / withScore.length)
      : null;

  const byStatus: Record<string, number> = {};
  for (const d of rows) byStatus[d.status] = (byStatus[d.status] ?? 0) + 1;

  return { totalDeals, hotDeals, totalValue, avgPricePerSqft, avgAiScore, byStatus };
}
