import { pgTable, text, boolean } from "drizzle-orm/pg-core";

export const userSettings = pgTable("user_settings", {
  userId: text("user_id").primaryKey(),
  theme: text("theme").notNull().default("dark"),
  notificationsEnabled: boolean("notifications_enabled").notNull().default(true),
  marketRegion: text("market_region").notNull().default("Warszawa"),
});

export type UserSettings = typeof userSettings.$inferSelect;
export type NewUserSettings = typeof userSettings.$inferInsert;
