CREATE TYPE "public"."locale" AS ENUM('en', 'es');--> statement-breakpoint
CREATE TABLE "rate_limits" (
	"key" text NOT NULL,
	"window_start" timestamp with time zone NOT NULL,
	"count" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "rate_limits_key_window_start_pk" PRIMARY KEY("key","window_start")
);
--> statement-breakpoint
CREATE TABLE "webhook_events" (
	"source" text NOT NULL,
	"event_id" text NOT NULL,
	"topic" text NOT NULL,
	"received_at" timestamp with time zone DEFAULT now() NOT NULL,
	"processed_at" timestamp with time zone,
	CONSTRAINT "webhook_events_source_event_id_pk" PRIMARY KEY("source","event_id")
);
--> statement-breakpoint
ALTER TABLE "quizzes" ADD COLUMN "locale" "locale" DEFAULT 'en' NOT NULL;--> statement-breakpoint
ALTER TABLE "quizzes" ADD COLUMN "translation_key" text;--> statement-breakpoint
ALTER TABLE "parties" ADD COLUMN "locale" "locale" DEFAULT 'en' NOT NULL;--> statement-breakpoint
ALTER TABLE "role_catalog" ADD COLUMN "label_es" text;--> statement-breakpoint
ALTER TABLE "sponsorship_categories" ADD COLUMN "label_es" text;--> statement-breakpoint
ALTER TABLE "checklist_template_tasks" ADD COLUMN "title_es" text;--> statement-breakpoint
ALTER TABLE "checklist_template_tasks" ADD COLUMN "description_es" text;