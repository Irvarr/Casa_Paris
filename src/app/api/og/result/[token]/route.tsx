import { getResultByToken } from "@/lib/quiz/queries";
import { ogCard } from "@/lib/seo/og-card";

/**
 * Per-result image, so a shared link previews the result itself. Falls back to
 * plain branding for an unknown token rather than a broken preview.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ token: string }> },
) {
  const { token } = await params;
  const result = await getResultByToken(token).catch(() => null);

  return ogCard({
    eyebrow: result?.quizTitle ?? "Quinceañeras and weddings",
    title: result?.outcome.title ?? "Casa Paris",
  });
}
