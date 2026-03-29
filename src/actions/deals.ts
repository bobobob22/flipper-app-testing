"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { deals } from "@/lib/db/schema";
import { analyzeDeal } from "@/lib/ai";
import { APP_ROUTES } from "@/lib/constants";
import { getCurrentUserId } from "@/lib/auth";
import type { ActionResult } from "@/lib/types";
import type { Deal } from "@/lib/db/schema";

type PropertyType = "single_family" | "multi_family" | "condo" | "townhouse" | "land";

type ParsedForm =
  | { error: string }
  | {
      address: string; city: string; state: string; zipCode: string;
      propertyType: PropertyType; askingPrice: number; sqft: number | null;
      notes: string | null; estimatedArv: number | null; estimatedRehab: number | null;
    };

function parseFormData(formData: FormData): ParsedForm {
  const address       = formData.get("address")?.toString().trim();
  const city          = formData.get("city")?.toString().trim();
  const state         = formData.get("state")?.toString().trim();
  const zipCode       = formData.get("zipCode")?.toString().trim();
  const propertyType  = formData.get("propertyType")?.toString() as PropertyType | undefined;
  const askingPriceRaw = formData.get("askingPrice")?.toString();
  const sqftRaw       = formData.get("sqft")?.toString();
  const notes         = formData.get("notes")?.toString().trim() || null;
  const estimatedArv  = formData.get("estimatedArv")  ? Number(formData.get("estimatedArv"))  : null;
  const estimatedRehab = formData.get("estimatedRehab") ? Number(formData.get("estimatedRehab")) : null;

  if (!address || !city || !state || !zipCode || !propertyType || !askingPriceRaw)
    return { error: "Uzupełnij wszystkie wymagane pola." };

  const askingPrice = Number(askingPriceRaw.replace(/\s/g, "").replace(",", "."));
  if (isNaN(askingPrice) || askingPrice <= 0)
    return { error: "Nieprawidłowa cena oferty." };

  const sqft = sqftRaw ? Number(sqftRaw) : null;
  return { address, city, state, zipCode, propertyType, askingPrice, sqft, notes, estimatedArv, estimatedRehab };
}

function revalidateAll() {
  revalidatePath(APP_ROUTES.dashboard);
  revalidatePath(APP_ROUTES.search);
  revalidatePath(APP_ROUTES.analytics);
}

export async function createDeal(
  _prevState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const userId = await getCurrentUserId();
  if (!userId) return { success: false, error: "Brak autoryzacji. Zaloguj się ponownie." };

  const parsed = parseFormData(formData);
  if ("error" in parsed) return { success: false, error: parsed.error };

  const { address, city, state, zipCode, propertyType, askingPrice, sqft, notes, estimatedArv, estimatedRehab } = parsed;
  const aiData = sqft && sqft > 0 ? analyzeDeal(askingPrice, sqft) : null;

  try {
    await db.insert(deals).values({
      userId, address, city, state, zipCode, propertyType, askingPrice,
      sqft: sqft ?? undefined,
      estimatedArv: estimatedArv ?? undefined,
      estimatedRehab: estimatedRehab ?? undefined,
      notes: notes ?? undefined,
      status: "new",
      aiScore: aiData?.aiScore ?? undefined,
      aiJustification: aiData?.aiJustification ?? undefined,
    });
    revalidateAll();
    return { success: true };
  } catch (err) {
    console.error("[createDeal]", err);
    return { success: false, error: "Błąd zapisu do bazy danych. Spróbuj ponownie." };
  }
}

/** Aktualizuje dane oferty (ponownie analizuje AI jeśli zmieniono cenę/m²). */
export async function updateDeal(
  _prevState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const userId = await getCurrentUserId();
  if (!userId) return { success: false, error: "Brak autoryzacji." };

  const idRaw = formData.get("dealId")?.toString();
  const id = idRaw ? parseInt(idRaw, 10) : null;
  if (!id) return { success: false, error: "Błąd identyfikacji oferty." };
  
  const parsed = parseFormData(formData);
  if ("error" in parsed) return { success: false, error: parsed.error };

  const { address, city, state, zipCode, propertyType, askingPrice, sqft, notes, estimatedArv, estimatedRehab } = parsed;
  const aiData = sqft && sqft > 0 ? analyzeDeal(askingPrice, sqft) : null;

  try {
    await db
      .update(deals)
      .set({
        address, city, state, zipCode, propertyType, askingPrice,
        sqft: sqft ?? undefined,
        estimatedArv: estimatedArv ?? undefined,
        estimatedRehab: estimatedRehab ?? undefined,
        notes: notes ?? undefined,
        aiScore: aiData?.aiScore ?? undefined,
        aiJustification: aiData?.aiJustification ?? undefined,
        updatedAt: new Date(),
      })
      .where(and(eq(deals.id, id), eq(deals.userId, userId)));

    revalidateAll();
    revalidatePath(APP_ROUTES.deal(id));
    return { success: true };
  } catch (err) {
    console.error("[updateDeal]", err);
    return { success: false, error: "Błąd aktualizacji oferty." };
  }
}

/** Zmienia status oferty (bez re-analizy AI). */
export async function updateDealStatus(
  id: number,
  status: Deal["status"]
): Promise<ActionResult> {
  const userId = await getCurrentUserId();
  if (!userId) return { success: false, error: "Brak autoryzacji." };

  try {
    await db
      .update(deals)
      .set({ status, updatedAt: new Date() })
      .where(and(eq(deals.id, id), eq(deals.userId, userId)));

    revalidateAll();
    revalidatePath(APP_ROUTES.deal(id));
    return { success: true };
  } catch (err) {
    console.error("[updateDealStatus]", err);
    return { success: false, error: "Błąd aktualizacji statusu." };
  }
}

/** Usuwa ofertę. Wywołuj z Server Component — po sukcesie przekierowuje na /dashboard. */
export async function deleteDeal(id: number): Promise<ActionResult> {
  const userId = await getCurrentUserId();
  if (!userId) return { success: false, error: "Brak autoryzacji." };

  try {
    await db
      .delete(deals)
      .where(and(eq(deals.id, id), eq(deals.userId, userId)));

    revalidateAll();
  } catch (err) {
    console.error("[deleteDeal]", err);
    return { success: false, error: "Błąd usuwania oferty." };
  }

  redirect(APP_ROUTES.dashboard);
}
