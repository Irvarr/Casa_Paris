import type { NextRequest } from "next/server";

import { ogCard } from "@/lib/seo/og-card";

export function GET(request: NextRequest) {
  const title = (request.nextUrl.searchParams.get("title") ?? "Casa Paris").slice(0, 110);
  const spanish = request.nextUrl.searchParams.get("lang") === "es";
  return ogCard({
    eyebrow: spanish ? "Quinceañeras y bodas" : "Quinceañeras and weddings",
    title,
  });
}
