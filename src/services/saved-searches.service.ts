import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { savedSearches } from "@/lib/db/schema";
import type { SavedSearch } from "@/lib/db/schema";

export async function querySavedSearches(userId: string): Promise<SavedSearch[]> {
  try {
    return await db
      .select()
      .from(savedSearches)
      .where(eq(savedSearches.userId, userId))
      .orderBy(desc(savedSearches.createdAt));
  } catch {
    return [];
  }
}
