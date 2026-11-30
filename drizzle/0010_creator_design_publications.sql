CREATE TABLE "creator_publications" (
	"project_id" uuid PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"preview" jsonb NOT NULL,
	"published_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "creator_publications" ADD CONSTRAINT "creator_publications_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;