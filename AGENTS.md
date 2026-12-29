<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Casa Paris

A planning platform and store for quinceañeras and weddings, in English and Spanish.
Payment happens on Shopify; everything else is here. `README.md` has the architecture,
`docs/DECISIONS.md` the reasons, and `docs/LAUNCH.md` what's left for a person to do.

## Ground rules

- **Shopify is the source of truth for products and money.** `products` is a read-only
  copy. Never take card details, and never mark a gift paid except from a signed webhook.
- **A claim is one SQL statement.** Neon's HTTP driver has no interactive transactions, so
  `claimed_quantity` changes only together with its claim. See `src/lib/registry/`.
- **A paid gift is derived, not adjusted.** `gift_orders` records what Shopify said, and
  `applyPayment` makes the claim match. Never add or subtract units inside a webhook.
- **Quiz and guide content is data.** Never hardcode either. Their contracts are
  `src/lib/quiz/schema.ts` and `src/lib/articles/schema.ts`. New content arrives as a
  draft and only a person publishes it.
- **Scoring must stay pure.** `scoreAnswers` derives from the answer map. Never
  reintroduce incremental accumulation: it silently double-counts when a user changes an
  answer.
- **Ownership is checked server-side.** Every dashboard read and mutation goes through
  `requirePartyPage` or `requireActionParty`, and every admin page *and* action calls
  `requireAdmin`. Never trust an id from the client.
- **Secrets are hashed.** Session and sign-in tokens are stored as SHA-256 hashes via
  `src/lib/tokens.ts`. Links that act as public ids are unguessable but stored in the clear.
- **Event pages, invitations and registries stay out of search.** The person celebrated is
  usually a minor. Never add them to the sitemap, `llms.txt` or analytics.
- **Nothing invented.** No made-up vendors, reviews, prices or statistics, even as samples
  on a live page.

## Conventions

- Path alias `@/*` → `src/*`.
- Pages live under `src/app/[lang]`. `src/proxy.ts` maps `/x` to `/en/x`, so link with
  `Link` from `@/i18n/client` and never write a language prefix by hand.
- Every visible string is in `src/i18n/messages/`, in both languages. A missing Spanish key
  fails the build. `/admin` is English only.
- After a publish or a catalog copy, call `revalidateSite()`. For one page, call
  `revalidateLocalized(path)`.
- Forms with typed fields use `useFormAction`, so an error never clears them.
- Public forms call `allowRequest` before writing.
- Schema lives in `src/db/schema/*.ts`, one module per domain, re-exported from
  `index.ts`. Column names are explicit snake_case.
- Get a DB handle with `getDb()` from `@/db` — it's lazy so builds don't need
  `DATABASE_URL`.
- Mutations use Server Actions; route handlers only where an external caller
  needs them (webhooks, the client quiz runner, OG images).
- Style with the `brand-*` Tailwind aliases, never hardcoded hex.
- Optional integrations (Shopify, PostHog, Resend, marketing list) must no-op cleanly
  when their env vars are unset.

## After changing the schema

```bash
npm run db:generate   # commit the generated SQL alongside the schema change
```

CI fails if a schema change lands without its migration.

## Checks

```bash
npm run lint && npm test && npm run build && npm run typecheck
```

`typecheck` needs `.next/types`, which `build` generates — run `build` first on
a clean checkout.
