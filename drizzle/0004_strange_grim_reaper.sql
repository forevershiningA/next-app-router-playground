ALTER TABLE "orders" ADD COLUMN "notes" text;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "paid_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "factory_order_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "factory_finish_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "shipped_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "processed_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "shared_designs" ADD COLUMN "access_code_hash" text;--> statement-breakpoint
ALTER TABLE "shared_designs" ADD COLUMN "failed_access_attempts" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "shared_designs" ADD COLUMN "locked_until" timestamp with time zone;