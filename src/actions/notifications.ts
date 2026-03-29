"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db/client";
import { notifications } from "@/lib/db/schema";
import { APP_ROUTES } from "@/lib/constants";
import { getCurrentUserId } from "@/lib/auth";
import type { ActionResult } from "@/lib/types";

export async function markAllRead(
  _prevState: ActionResult
): Promise<ActionResult> {
  const userId = await getCurrentUserId();
  if (!userId) return { success: false, error: "Brak autoryzacji." };

  try {
    await db
      .update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.userId, userId));
    revalidatePath(APP_ROUTES.notifications);
    return { success: true };
  } catch (err) {
    console.error("[markAllRead]", err);
    return { success: false, error: "Błąd podczas aktualizacji powiadomień." };
  }
}

export async function markOneRead(id: number): Promise<ActionResult> {
  const userId = await getCurrentUserId();
  if (!userId) return { success: false, error: "Brak autoryzacji." };

  try {
    await db
      .update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.id, id));
    revalidatePath(APP_ROUTES.notifications);
    return { success: true };
  } catch (err) {
    console.error("[markOneRead]", err);
    return { success: false, error: "Błąd podczas aktualizacji powiadomienia." };
  }
}
