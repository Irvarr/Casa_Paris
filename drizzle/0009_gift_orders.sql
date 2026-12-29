CREATE TABLE "gift_orders" (
	"shopify_order_id" text PRIMARY KEY NOT NULL,
	"claim_id" uuid,
	"name" text,
	"units" integer DEFAULT 0 NOT NULL,
	"amount_cents" integer DEFAULT 0 NOT NULL,
	"refunds" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"cancelled_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "registry_claims" ADD COLUMN "product_id" uuid;--> statement-breakpoint
ALTER TABLE "registry_claims" ADD COLUMN "shopify_variant_id" text;--> statement-breakpoint
ALTER TABLE "registry_claims" ADD COLUMN "paid_units" integer;--> statement-breakpoint
ALTER TABLE "gift_orders" ADD CONSTRAINT "gift_orders_claim_id_registry_claims_id_fk" FOREIGN KEY ("claim_id") REFERENCES "public"."registry_claims"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "gift_orders_claim_id_idx" ON "gift_orders" USING btree ("claim_id");--> statement-breakpoint
ALTER TABLE "registry_claims" ADD CONSTRAINT "registry_claims_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;