ALTER TABLE "creator_profiles" ADD COLUMN "report_frequency" text DEFAULT 'off' NOT NULL;--> statement-breakpoint
ALTER TABLE "creator_profiles" ADD COLUMN "report_next_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "creator_profiles" ADD COLUMN "report_lease_until" timestamp with time zone;