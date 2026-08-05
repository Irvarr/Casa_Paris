# Casa Paris

Content, quizzes, and event-planning tools for Casa Paris — a wedding and
quinceañera boutique.

**This is not a Shopify theme or a headless storefront.** Commerce (cart,
checkout, inventory, payments) lives entirely on Shopify. This app handles
everything around it and links *out* to Shopify product and collection URLs when
someone is ready to buy.

## What's here

All four Phase 1 features are built:

| Feature | What it does |
| --- | --- |
| **Quiz engine** | Data-driven quizzes, server-side scoring, shareable result pages with per-outcome OG images, email capture |
| **Parties + court** | Wedding party or corte de honor, with roles and padrino sponsorships per event type |
| **RSVP tracking** | Guest list, CSV import, Resend invitations, tokenized guest RSVP, live dashboard |
| **Checklists** | Milestone templates cloned per party, editable, assignable to court members |

Not built: Shopify integration, gift registry, order webhooks.

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind v4 ·
Drizzle ORM on Neon Postgres · Resend · PostHog · deployed on Vercel.

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in DATABASE_URL and AUTH_SECRET at minimum
npm run db:migrate           # apply migrations
npm run dev
```

Only `DATABASE_URL` and `AUTH_SECRET` are needed to boot. Resend, PostHog, and
the marketing-list provider are all optional and no-op when unset.

`DATABASE_URL` accepts any Postgres. A `*.neon.tech` host uses Neon's HTTP
driver; anything else (Supabase, a local `postgres://`) uses the standard TCP
driver. One variable, no second switch to keep in sync.

To run entirely locally:

```bash
createdb casaparis
# DATABASE_URL="postgresql://postgres:postgres@127.0.0.1:5432/casaparis"
npm run db:migrate && npm run db:seed
```

Seeded quizzes arrive as **drafts**. Publish one to make it public:

```sql
update quizzes set status='published', published_version=1, published_at=now()
where slug='dress-style';
```

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server |
| `npm run build` | Production build (also generates `.next/types`) |
| `npm test` | Unit tests (Vitest) |
| `npm run typecheck` | `tsc --noEmit` — run `build` first on a clean checkout |
| `npm run lint` | ESLint |
| `npm run db:generate` | Generate a migration from schema changes |
| `npm run db:migrate` | Apply pending migrations |
| `npm run db:studio` | Drizzle Studio |
| `npm run db:seed` | Run idempotent seeders |

## Architecture notes

### Quiz content is data, not code

Quiz content lives in `quiz_versions.content` as JSONB, validated by
`src/lib/quiz/schema.ts`. That Zod schema *is* the contract for the separate
quiz-generator tool: if a blob parses, this app can render and score it. Adding a
question type never requires a migration.

Quizzes are versioned. Editing a live quiz creates a new version rather than
mutating the old one, and each response pins the version it was scored against —
so an already-shared result URL keeps rendering exactly what its taker saw.

Nothing is publicly reachable until a quiz is explicitly published
(`status = 'published'` plus a `published_version`, enforced by a check
constraint).

### Scoring is pure

`src/lib/quiz/scoring.ts` recomputes scores from the answer map every time
rather than accumulating as the user clicks. This is deliberate: the earlier
quiz engine accumulated, so changing your mind on a question left the discarded
option's weights in the tally. Ties resolve through an explicit `tieBreak`
order rather than JS object key ordering, and partial submissions are rejected
instead of silently scored. All three are covered by tests.

### Auth

Magic link only — no passwords, no OAuth. Only party owners authenticate; court
members and guests act through unguessable per-record tokens.

Secrets (session cookies, magic links) are stored as SHA-256 hashes, never in
the clear. The auth tables mirror the Auth.js Drizzle-adapter schema, so
adopting Auth.js or adding Google later is a config change rather than a
migration.

### Checklists

A new party clones the default template for its event type, deriving due dates
by counting back from the event. The clone is a snapshot — editing a template
never mutates a party that already cloned it.

Moving the event date reschedules template-derived tasks only. A date the owner
typed by hand stays put, because silently overwriting it is worse than leaving
it stale.

Date math treats these as calendar dates, never timestamps: running a bare date
through `Date` in the server's local zone is how "12 months before June 1"
becomes May 31. Subtracting months clamps to the end of a shorter month.

### Theming

Components read the `--brand-*` CSS custom properties defined in
`src/app/globals.css` (aliased to Tailwind `brand-*` utilities), not hardcoded
colors. Re-theming the whole surface is one block.

## Not in scope yet

Shopify API integration, gift registry, and order webhooks. The data model
doesn't block them: outcome links already carry a `kind`
(`shopify_collection` / `shopify_product`), parties are event-type-neutral, and
UUID primary keys mean nothing enumerable leaks when records go public.
