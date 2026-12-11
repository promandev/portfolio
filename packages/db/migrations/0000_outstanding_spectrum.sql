CREATE TABLE "contact_messages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"message" text NOT NULL,
	"locale" text NOT NULL,
	"ip_hash" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"read_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "education" (
	"id" text PRIMARY KEY NOT NULL,
	"title" jsonb NOT NULL,
	"place" text NOT NULL,
	"period" jsonb NOT NULL,
	"position" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "employers" (
	"id" text PRIMARY KEY NOT NULL,
	"company" text NOT NULL,
	"role" jsonb NOT NULL,
	"period" jsonb NOT NULL,
	"location" jsonb NOT NULL,
	"note" jsonb,
	"note_source_ref" text,
	"position" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "headline_variants" (
	"key" text PRIMARY KEY NOT NULL,
	"headline" jsonb NOT NULL,
	"summary" jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "profile" (
	"id" integer PRIMARY KEY DEFAULT 1 NOT NULL,
	"name" text NOT NULL,
	"location" jsonb NOT NULL,
	"linkedin_url" text NOT NULL,
	"github_url" text NOT NULL,
	"available" boolean DEFAULT true NOT NULL,
	"active_variant" text NOT NULL,
	"years_of_experience" integer NOT NULL,
	"previous_experience_label" jsonb NOT NULL,
	"previous_experience_text" jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "project_bullets" (
	"source_ref" text PRIMARY KEY NOT NULL,
	"project_slug" text NOT NULL,
	"text" jsonb NOT NULL,
	"tags" text[] NOT NULL,
	"position" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "projects" (
	"slug" text PRIMARY KEY NOT NULL,
	"employer_id" text,
	"client" jsonb NOT NULL,
	"role" jsonb,
	"subtitle" jsonb,
	"period" jsonb NOT NULL,
	"stack" jsonb NOT NULL,
	"demo_url" text,
	"repository_url" text,
	"visible" boolean DEFAULT true NOT NULL,
	"position" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "skill_groups" (
	"id" text PRIMARY KEY NOT NULL,
	"label" jsonb NOT NULL,
	"position" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "skills" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "skills_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"group_id" text NOT NULL,
	"label" jsonb NOT NULL,
	"position" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "languages" (
	"id" text PRIMARY KEY NOT NULL,
	"name" jsonb NOT NULL,
	"level" jsonb NOT NULL,
	"position" integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE "project_bullets" ADD CONSTRAINT "project_bullets_project_slug_projects_slug_fk" FOREIGN KEY ("project_slug") REFERENCES "public"."projects"("slug") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projects" ADD CONSTRAINT "projects_employer_id_employers_id_fk" FOREIGN KEY ("employer_id") REFERENCES "public"."employers"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "skills" ADD CONSTRAINT "skills_group_id_skill_groups_id_fk" FOREIGN KEY ("group_id") REFERENCES "public"."skill_groups"("id") ON DELETE cascade ON UPDATE no action;