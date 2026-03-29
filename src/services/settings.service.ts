import { eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { userSettings } from "@/lib/db/schema";
import type { UserSettings } from "@/lib/db/schema";

const DEFAULT_SETTINGS: Omit<UserSettings, "userId"> = {
  theme:                "dark",
  notificationsEnabled: true,
  marketRegion:         "Warszawa",
};

export async function querySettings(userId: string): Promise<UserSettings> {
  const rows = await db
    .select()
    .from(userSettings)
    .where(eq(userSettings.userId, userId));

  return rows[0] ?? { userId, ...DEFAULT_SETTINGS };
}
