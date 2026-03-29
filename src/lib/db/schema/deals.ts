import {
  pgTable,
  serial,
  text,
  integer,
  numeric,
  timestamp,
  pgEnum,
} from "drizzle-orm/pg-core";

export const dealStatusEnum = pgEnum("deal_status", [
  "new",
  "analyzing",
  "hot",
  "passed",
  "closed",
]);

export const propertyTypeEnum = pgEnum("property_type", [
  "single_family",
  "multi_family",
  "condo",
  "townhouse",
  "land",
]);

export const deals = pgTable("deals", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  address: text("address").notNull(),
  city: text("city").notNull(),
  state: text("state").notNull(),
  zipCode: text("zip_code").notNull(),
  propertyType: propertyTypeEnum("property_type").notNull(),
  status: dealStatusEnum("status").notNull().default("new"),
  askingPrice: integer("asking_price").notNull(),
  estimatedArv: integer("estimated_arv"),
  estimatedRehab: integer("estimated_rehab"),
  capRate: numeric("cap_rate", { precision: 5, scale: 2 }),
  cashOnCash: numeric("cash_on_cash", { precision: 5, scale: 2 }),
  aiScore: integer("ai_score"),
  aiJustification: text("ai_justification"),
  bedrooms: integer("bedrooms"),
  bathrooms: numeric("bathrooms", { precision: 3, scale: 1 }),
  sqft: integer("sqft"),
  imageUrl: text("image_url"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type Deal = typeof deals.$inferSelect;
export type NewDeal = typeof deals.$inferInsert;
