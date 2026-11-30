CREATE TABLE "creator_design_events" (
	"id" uuid PRIMARY KEY NOT NULL,
	"creator_slug" text NOT NULL,
	"design_id" text NOT NULL,
	"kind" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "creator_design_events_creator_kind_idx" ON "creator_design_events" USING btree ("creator_slug","kind");