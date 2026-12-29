import "server-only";
import { revalidatePath } from "next/cache";

import { locales } from "@/i18n/config";

/**
 * Revalidates a page in every language. `revalidatePath` needs the real route,
 * not the public URL the proxy rewrites from.
 */
export function revalidateLocalized(path: string): void {
  for (const locale of locales) {
    revalidatePath(`/${locale}${path === "/" ? "" : path}`);
  }
}

/**
 * Refreshes everything after a catalog sync or a publish: menus, hubs, sitemap
 * and llms.txt all depend on what's live. A narrower layout path such as
 * "/en/shop" would match nothing, because the route is really "/[lang]/shop".
 */
export function revalidateSite(): void {
  revalidatePath("/", "layout");
}
