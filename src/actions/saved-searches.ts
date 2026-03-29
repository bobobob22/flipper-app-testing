"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db/client";
import { savedSearches } from "@/lib/db/schema";
import { APP_ROUTES } from "@/lib/constants";
import { getCurrentUserId } from "@/lib/auth";
import type { ActionResult } from "@/lib/types";

export async function createSavedSearch(
  _prevState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const userId = await getCurrentUserId();
  if (!userId) return { success: false, error: "Brak autoryzacji." };

  const name = formData.get("name")?.toString().trim();
  if (!name) return { success: false, error: "Podaj nazwę wyszukiwania." };

  const rawParams = formData.get("queryParams")?.toString();
  let queryParams: Record<string, string> = {};
  if (rawParams) {
    try { queryParams = JSON.parse(rawParams); } catch { /* zostaw puste */ }
  }

  try {
    await db.insert(savedSearches).values({ userId, name, queryParams });
    revalidatePath(APP_ROUTES.savedSearches);
    return { success: true };
  } catch (err) {
    console.error("[createSavedSearch]", err);
    return { success: false, error: "Błąd zapisu wyszukiwania." };
  }
}

export async function deleteSavedSearch(id: number): Promise<ActionResult> {
  const userId = await getCurrentUserId();
  if (!userId) return { success: false, error: "Brak autoryzacji." };

  try {
    await db
      .delete(savedSearches)
      .where(and(eq(savedSearches.id, id), eq(savedSearches.userId, userId)));
    revalidatePath(APP_ROUTES.savedSearches);
    return { success: true };
  } catch (err) {
    console.error("[deleteSavedSearch]", err);
    return { success: false, error: "Błąd usuwania wyszukiwania." };
  }
}
