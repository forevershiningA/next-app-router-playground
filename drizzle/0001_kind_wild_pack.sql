CREATE TABLE "additions" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"type" text NOT NULL,
	"category_id" text NOT NULL,
	"category_name" text NOT NULL,
	"thumbnail_url" text,
	"model_3d_url" text,
	"sizes" jsonb DEFAULT '[]' NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"sort_order" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "motifs" ADD COLUMN "sort_order" integer;