-- Migracja: saved_searches.filters (text) → query_params (jsonb)
-- Generowana ręcznie — drizzle-kit generate wymaga TTY dla pytań o rename

ALTER TABLE "saved_searches" RENAME COLUMN "filters" TO "query_params";--> statement-breakpoint
ALTER TABLE "saved_searches" ALTER COLUMN "query_params" TYPE jsonb USING "query_params"::jsonb;
