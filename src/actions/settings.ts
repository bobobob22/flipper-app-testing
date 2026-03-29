"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db/client";
import { userSettings } from "@/lib/db/schema";
import { APP_ROUTES } from "@/lib/constants";
import { getCurrentUserId } from "@/lib/auth";
import type { ActionResult } from "@/lib/types";

export async function updateSettings(
  _prevState: ActionResult<{ marketRegion: string }>,
  formData: FormData
): Promise<ActionResult<{ marketRegion: string }>> {
  const userId = await getCurrentUserId();
  if (!userId) return { success: false, error: "Brak autoryzacji." };

  const marketRegion = formData.get("marketRegion")?.toString().trim();
  if (!marketRegion) return { success: false, error: "Proszę podać region rynku." };

  const notificationsEnabled = formData.get("notificationsEnabled") === "on";
  const theme = formData.get("theme")?.toString() ?? "dark";

  try {
    await db
      .insert(userSettings)
      .values({ userId, marketRegion, notificationsEnabled, theme })
      .onConflictDoUpdate({
        target: userSettings.userId,
        set:    { marketRegion, notificationsEnabled, theme },
      });

    revalidatePath(APP_ROUTES.settings);
    return { success: true, data: { marketRegion } };
  } catch (err) {
    console.error("[updateSettings]", err);
    return { success: false, error: "Błąd zapisu ustawień." };
  }
}
