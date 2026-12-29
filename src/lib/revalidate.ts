import "server-only";
import { revalidatePath } from "next/cache";

import { locales } from "@/i18n/config";

/**
 * Revalidates a page in every language. `revalidatePath` needs the real route,
 * not the public URL the proxy rewrites from.
 */
export function revalidateLocalized(path: string, type?: "page" | "layout"): void {
  for (const locale of locales) {
    revalidatePath(`/${locale}${path === "/" ? "" : path}`, type);
  }
}
