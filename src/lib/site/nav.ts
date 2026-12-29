import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/messages";
import { hasArticles } from "@/lib/articles/queries";
import { hasPublishedQuizzes } from "@/lib/quiz/queries";
import { hasProducts } from "@/lib/shop/queries";
import { hasVendors } from "@/lib/vendors/queries";

export interface NavLink {
  href: string;
  label: string;
}

/** Sections with nothing in them yet stay out of the menu. */
export async function navLinks(
  locale: Locale,
  t: Messages["nav"],
): Promise<NavLink[]> {
  const [products, articles, vendors, quizzes] = await Promise.all([
    hasProducts(),
    hasArticles(locale),
    hasVendors(),
    hasPublishedQuizzes(locale),
  ]);
  return [
    { href: "/tools", label: t.tools },
    products && { href: "/shop", label: t.shop },
    articles && { href: "/guides", label: t.guides },
    vendors && { href: "/vendors", label: t.vendors },
    quizzes && { href: "/quizzes", label: t.quizzes },
  ].filter((link) => link !== false);
}
