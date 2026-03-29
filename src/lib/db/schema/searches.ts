import { pgTable, serial, text, jsonb, timestamp } from "drizzle-orm/pg-core";

export const savedSearches = pgTable("saved_searches", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  name: text("name").notNull(),
  queryParams: jsonb("query_params").notNull().$type<Record<string, string>>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type SavedSearch = typeof savedSearches.$inferSelect;
export type NewSavedSearch = typeof savedSearches.$inferInsert;
