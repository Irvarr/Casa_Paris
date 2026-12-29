import { NextResponse } from "next/server";

import { getDb } from "@/db";
import { isCronRequest } from "@/lib/cron";
import { serverEnv } from "@/lib/env";
import { revalidateLocalized } from "@/lib/revalidate";
import { syncCatalog } from "@/lib/shopify/catalog";

export const maxDuration = 60;

/** Copies the Shopify catalog. Scheduled, and also run from the admin page. */
export async function GET(request: Request) {
  if (!isCronRequest(request)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const domain = serverEnv.shopifyDomain;
  if (!domain) return NextResponse.json({ skipped: "no store configured" });

  const result = await syncCatalog(getDb(), {
    domain,
    token: serverEnv.shopifyStorefrontToken,
  });
  revalidateLocalized("/shop", "layout");
  return NextResponse.json(result);
}
