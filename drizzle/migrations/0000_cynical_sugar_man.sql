CREATE TYPE "public"."deal_status" AS ENUM('new', 'analyzing', 'hot', 'passed', 'closed');--> statement-breakpoint
CREATE TYPE "public"."property_type" AS ENUM('single_family', 'multi_family', 'condo', 'townhouse', 'land');--> statement-breakpoint
CREATE TABLE "deals" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"address" text NOT NULL,
	"city" text NOT NULL,
	"state" text NOT NULL,
	"zip_code" text NOT NULL,
	"property_type" "property_type" NOT NULL,
	"status" "deal_status" DEFAULT 'new' NOT NULL,
	"asking_price" integer NOT NULL,
	"estimated_arv" integer,
	"estimated_rehab" integer,
	"cap_rate" numeric(5, 2),
	"cash_on_cash" numeric(5, 2),
	"ai_score" integer,
	"ai_justification" text,
	"bedrooms" integer,
	"bathrooms" numeric(3, 1),
	"sqft" integer,
	"image_url" text,
	"notes" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "saved_searches" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"name" text NOT NULL,
	"filters" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
