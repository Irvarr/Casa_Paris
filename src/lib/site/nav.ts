import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/messages";
import { hasPublishedQuizzes } from "@/lib/quiz/queries";
import { hasProducts } from "@/lib/shop/queries";

export interface NavLink {
  href: string;
  label: string;
}

/** Sections with nothing in them yet stay out of the menu. */
export async function navLinks(
  locale: Locale,
  t: Messages["nav"],
): Promise<NavLink[]> {
  const [products, quizzes] = await Promise.all([hasProducts(), hasPublishedQuizzes(locale)]);
  return [
    { href: "/tools", label: t.tools },
    products && { href: "/shop", label: t.shop },
    quizzes && { href: "/quizzes", label: t.quizzes },
  ].filter((link) => link !== false);
}
