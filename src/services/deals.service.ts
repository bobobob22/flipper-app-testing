/**
 * Deals Service — czyste funkcje zapytań do bazy danych.
 * Brak logiki sesji — userId przekazywany z zewnątrz (strona/akcja).
 */
import { and, desc, eq, gte, ilike, lte, or } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { deals } from "@/lib/db/schema";
import type { Deal } from "@/lib/db/schema";

export type DealFilters = {
  status?:   string;
  q?:        string;
  city?:     string;
  query?:    string;   // alias dla q (kompatybilność z FilterSidebar)
  minPrice?: string;
  maxPrice?: string;
  minSqft?:  string;
  maxSqft?:  string;
};

export type DealKPIs = {
  total:    number;
  hot:      number;
  totalValue: number;
  avgAiScore: number;
};

/** Pobiera oferty z opcjonalnymi filtrami. */
export async function queryDeals(
  userId: string,
  filters: DealFilters = {}
): Promise<Deal[]> {
  const conditions = [eq(deals.userId, userId)];
  const searchText = filters.q || filters.query;

  if (filters.status && filters.status !== "all") {
    conditions.push(eq(deals.status, filters.status as Deal["status"]));
  }
  if (filters.minPrice) conditions.push(gte(deals.askingPrice, Number(filters.minPrice)));
  if (filters.maxPrice) conditions.push(lte(deals.askingPrice, Number(filters.maxPrice)));
  if (filters.minSqft)  conditions.push(gte(deals.sqft, Number(filters.minSqft)));
  if (filters.maxSqft)  conditions.push(lte(deals.sqft, Number(filters.maxSqft)));

  if (searchText || filters.city) {
    const searchCondition = or(
      searchText ? ilike(deals.address, `%${searchText}%`) : undefined,
      searchText ? ilike(deals.city,    `%${searchText}%`) : undefined,
      searchText ? ilike(deals.state,   `%${searchText}%`) : undefined,
      filters.city ? ilike(deals.city,  `%${filters.city}%`) : undefined
    );
    if (searchCondition) conditions.push(searchCondition);
  }

  try {
    return await db
      .select()
      .from(deals)
      .where(and(...conditions))
      .orderBy(desc(deals.createdAt));
  } catch {
    return [];
  }
}

/** Pobiera pojedynczą ofertę (z izolacją userId). */
export async function queryDeal(
  userId: string,
  id: number
): Promise<Deal | null> {
  const rows = await db
    .select()
    .from(deals)
    .where(and(eq(deals.id, id), eq(deals.userId, userId)))
    .limit(1);
  return rows[0] ?? null;
}

/** Oblicza KPI dla dashboardu. */
export async function queryDealKPIs(userId: string): Promise<DealKPIs> {
  const rows = await queryDeals(userId);
  const withScore = rows.filter((d) => d.aiScore !== null);
  return {
    total:      rows.length,
    hot:        rows.filter((d) => d.status === "hot").length,
    totalValue: rows.reduce((s, d) => s + d.askingPrice, 0),
    avgAiScore:
      withScore.length > 0
        ? Math.round(withScore.reduce((s, d) => s + (d.aiScore ?? 0), 0) / withScore.length)
        : 0,
  };
}
