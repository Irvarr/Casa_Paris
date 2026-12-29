CREATE TYPE "public"."claim_status" AS ENUM('reserved', 'confirmed', 'purchased', 'released', 'expired');--> statement-breakpoint
CREATE TYPE "public"."registry_item_kind" AS ENUM('product', 'link', 'in_person');--> statement-breakpoint
CREATE TABLE "product_collections" (
	"handle" text PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"title_es" text,
	"description" text DEFAULT '' NOT NULL,
	"description_es" text,
	"image_url" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"synced_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "products" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"shopify_product_id" text NOT NULL,
	"handle" text NOT NULL,
	"title" text NOT NULL,
	"title_es" text,
	"description" text DEFAULT '' NOT NULL,
	"description_es" text,
	"product_type" text,
	"vendor" text,
	"images" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"variants" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"price_cents" integer NOT NULL,
	"currency" text DEFAULT 'USD' NOT NULL,
	"available" boolean DEFAULT true NOT NULL,
	"collections" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"sponsorship_keys" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"synced_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "products_shopify_product_id_unique" UNIQUE("shopify_product_id")
);
--> statement-breakpoint
CREATE TABLE "registries" (
	"party_id" uuid PRIMARY KEY NOT NULL,
	"token" text NOT NULL,
	"is_published" boolean DEFAULT false NOT NULL,
	"message" text,
	"delivery_note" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "registries_token_unique" UNIQUE("token")
);
--> statement-breakpoint
CREATE TABLE "registry_claims" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"item_id" uuid NOT NULL,
	"party_id" uuid NOT NULL,
	"claim_token" text NOT NULL,
	"status" "claim_status" NOT NULL,
	"quantity" integer DEFAULT 1 NOT NULL,
	"sponsor_name" text NOT NULL,
	"sponsor_email" text,
	"message" text,
	"locale" "locale" DEFAULT 'en' NOT NULL,
	"expires_at" timestamp with time zone,
	"purchased_at" timestamp with time zone,
	"amount_cents" integer,
	"shopify_order_id" text,
	"shopify_order_name" text,
	"is_duplicate" boolean DEFAULT false NOT NULL,
	"thanked_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "registry_claims_claim_token_unique" UNIQUE("claim_token")
);
--> statement-breakpoint
CREATE TABLE "registry_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"party_id" uuid NOT NULL,
	"kind" "registry_item_kind" NOT NULL,
	"sponsorship_key" text,
	"title" text NOT NULL,
	"description" text,
	"product_id" uuid,
	"shopify_variant_id" text,
	"external_url" text,
	"price_cents" integer,
	"quantity" integer DEFAULT 1 NOT NULL,
	"claimed_quantity" integer DEFAULT 0 NOT NULL,
	"assigned_court_member_id" uuid,
	"is_hidden" boolean DEFAULT false NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "registry_items_quantity_check" CHECK ("registry_items"."quantity" between 1 and 99),
	CONSTRAINT "registry_items_claimed_check" CHECK ("registry_items"."claimed_quantity" between 0 and "registry_items"."quantity")
);
--> statement-breakpoint
ALTER TABLE "registries" ADD CONSTRAINT "registries_party_id_parties_id_fk" FOREIGN KEY ("party_id") REFERENCES "public"."parties"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "registry_claims" ADD CONSTRAINT "registry_claims_item_id_registry_items_id_fk" FOREIGN KEY ("item_id") REFERENCES "public"."registry_items"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "registry_claims" ADD CONSTRAINT "registry_claims_party_id_parties_id_fk" FOREIGN KEY ("party_id") REFERENCES "public"."parties"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "registry_items" ADD CONSTRAINT "registry_items_party_id_parties_id_fk" FOREIGN KEY ("party_id") REFERENCES "public"."parties"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "registry_items" ADD CONSTRAINT "registry_items_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "registry_items" ADD CONSTRAINT "registry_items_assigned_court_member_id_court_members_id_fk" FOREIGN KEY ("assigned_court_member_id") REFERENCES "public"."court_members"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "products_handle_idx" ON "products" USING btree ("handle");--> statement-breakpoint
CREATE INDEX "products_active_idx" ON "products" USING btree ("active","available");--> statement-breakpoint
CREATE INDEX "registry_claims_party_id_idx" ON "registry_claims" USING btree ("party_id","status");--> statement-breakpoint
CREATE INDEX "registry_claims_item_id_idx" ON "registry_claims" USING btree ("item_id");--> statement-breakpoint
CREATE INDEX "registry_claims_shopify_order_id_idx" ON "registry_claims" USING btree ("shopify_order_id");--> statement-breakpoint
CREATE INDEX "registry_items_party_id_idx" ON "registry_items" USING btree ("party_id","sort_order");