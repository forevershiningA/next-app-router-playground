ALTER TABLE "backgrounds" ADD COLUMN "category" text DEFAULT 'background' NOT NULL;--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "json_path" text;