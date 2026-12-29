CREATE TABLE "event_sites" (
	"party_id" uuid PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"is_published" boolean DEFAULT false NOT NULL,
	"passcode" text,
	"theme" text DEFAULT 'rosa' NOT NULL,
	"content" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "event_sites_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
ALTER TABLE "event_sites" ADD CONSTRAINT "event_sites_party_id_parties_id_fk" FOREIGN KEY ("party_id") REFERENCES "public"."parties"("id") ON DELETE cascade ON UPDATE no action;