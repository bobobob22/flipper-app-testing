import { pgTable, serial, text, integer, numeric, timestamp, pgEnum } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"

export const dealStatus = pgEnum("deal_status", ['new', 'analyzing', 'hot', 'passed', 'closed'])
export const propertyType = pgEnum("property_type", ['single_family', 'multi_family', 'condo', 'townhouse', 'land'])


export const deals = pgTable("deals", {
	id: serial().primaryKey().notNull(),
	userId: text("user_id").notNull(),
	address: text().notNull(),
	city: text().notNull(),
	state: text().notNull(),
	zipCode: text("zip_code").notNull(),
	propertyType: propertyType("property_type").notNull(),
	status: dealStatus().default('new').notNull(),
	askingPrice: integer("asking_price").notNull(),
	estimatedArv: integer("estimated_arv"),
	estimatedRehab: integer("estimated_rehab"),
	capRate: numeric("cap_rate", { precision: 5, scale:  2 }),
	cashOnCash: numeric("cash_on_cash", { precision: 5, scale:  2 }),
	aiScore: integer("ai_score"),
	aiJustification: text("ai_justification"),
	bedrooms: integer(),
	bathrooms: numeric({ precision: 3, scale:  1 }),
	sqft: integer(),
	imageUrl: text("image_url"),
	notes: text(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow().notNull(),
});

export const savedSearches = pgTable("saved_searches", {
	id: serial().primaryKey().notNull(),
	userId: text("user_id").notNull(),
	name: text().notNull(),
	filters: text().notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
});
