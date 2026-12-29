import { button } from "@/components/ui";
import { Link } from "@/i18n/client";
import { formatMoney } from "@/i18n/format";
import { listAllArticles, listAllQuizzes, overview } from "@/lib/admin/queries";
import { requireAdmin } from "@/lib/admin/require";
import { publicEnv, serverEnv } from "@/lib/env";

function setup() {
  const live = !/localhost|127\.0\.0\.1/.test(publicEnv.appUrl);
  return [
    { name: "Site address", done: live, why: "Sign-in links and search results use it. NEXT_PUBLIC_APP_URL" },
    { name: "Email", done: Boolean(process.env.RESEND_API_KEY), why: "Without it nobody can sign in. RESEND_API_KEY" },
    { name: "Shopify store", done: Boolean(serverEnv.shopifyDomain), why: "Fills the shop. SHOPIFY_STORE_DOMAIN" },
    { name: "Shopify order updates", done: Boolean(serverEnv.shopifyWebhookSecret), why: "Marks gifts as paid. SHOPIFY_WEBHOOK_SECRET" },
    { name: "Scheduled catalog copy", done: Boolean(serverEnv.cronSecret), why: "Keeps prices current. CRON_SECRET" },
    { name: "Content tool access", done: Boolean(serverEnv.contentApiToken), why: "Lets your content machine send drafts. CONTENT_API_TOKEN" },
    { name: "Analytics", done: Boolean(serverEnv.posthogKey), why: "Shows what people use. NEXT_PUBLIC_POSTHOG_KEY" },
    { name: "Faster search updates", done: Boolean(process.env.INDEXNOW_KEY), why: "Tells Bing when you publish. INDEXNOW_KEY" },
  ];
}

export default async function AdminHome() {
  await requireAdmin();
  const [numbers, articles, quizzes] = await Promise.all([
    overview(),
    listAllArticles(),
    listAllQuizzes(),
  ]);
  const drafts = [...articles, ...quizzes].filter((row) => row.state !== "live").length;
  const waiting = [
    { count: drafts, label: drafts === 1 ? "draft to review" : "drafts to review", href: "/admin/content" },
    {
      count: numbers.waitingVendors,
      label: numbers.waitingVendors === 1 ? "vendor application" : "vendor applications",
      href: "/admin/vendors",
    },
  ].filter((row) => row.count > 0);
  const steps = setup();

  return (
    <>
      <h1 className="text-4xl">Overview</h1>

      <section className="mt-8">
        <h2 className="text-2xl">Waiting for you</h2>
        {waiting.length === 0 ? (
          <p className="mt-2 text-brand-text-light">Nothing right now.</p>
        ) : (
          <ul className="mt-3 flex flex-wrap gap-3">
            {waiting.map((row) => (
              <li key={row.href}>
                <Link href={row.href} className={button.secondary}>
                  {row.count} {row.label}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-12">
        <h2 className="text-2xl">So far</h2>
        <dl className="mt-3 grid border-t border-brand-border sm:grid-cols-2 sm:gap-x-10">
          {[
            ["Events being planned", numbers.events],
            ["Gifts bought through registries", numbers.gifts],
            ["Registry sales", formatMoney(numbers.giftCents, "en")],
            ["People who asked for emails", numbers.subscribers],
            ["Messages sent to vendors", numbers.sentInquiries],
          ].map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 border-b border-brand-border py-3">
              <dt>{label}</dt>
              <dd className="font-semibold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-sm text-brand-text-light">
          Shopify has the full sales numbers, including bag purchases.
        </p>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl">Setup</h2>
        <ul className="mt-3 border-t border-brand-border">
          {steps.map((step) => (
            <li
              key={step.name}
              className="flex flex-wrap items-baseline justify-between gap-x-6 border-b border-brand-border py-3"
            >
              <span>
                <span className="font-semibold">{step.name}</span>
                <span className="block text-sm text-brand-text-light">{step.why}</span>
              </span>
              <span
                className={
                  step.done ? "font-semibold text-brand-success" : "text-brand-text-light"
                }
              >
                {step.done ? "Ready" : "Not set"}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
