CREATE TABLE "articles" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"locale" "locale" NOT NULL,
	"slug" text NOT NULL,
	"translation_key" text NOT NULL,
	"draft" jsonb NOT NULL,
	"live" jsonb,
	"source" text DEFAULT 'api' NOT NULL,
	"published_at" timestamp with time zone,
	"live_updated_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "articles_locale_slug_key" UNIQUE("locale","slug"),
	CONSTRAINT "articles_locale_translation_key" UNIQUE("locale","translation_key")
);
--> statement-breakpoint
CREATE INDEX "articles_translation_key_idx" ON "articles" USING btree ("translation_key");