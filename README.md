# Casa Paris

A planning platform and store for quinceañeras and weddings, in English and Spanish.
Families plan for free. Padrinos open one shared link, choose what they'll give, and buy
it. Checkout happens on Shopify.

- **[docs/LAUNCH.md](docs/LAUNCH.md)**: what's left to do before going live
- **[docs/DECISIONS.md](docs/DECISIONS.md)**: what was decided and why
- **[docs/CONTENT.md](docs/CONTENT.md)**: how a content tool sends guides and quizzes

## What's here

| Area | What it does |
| --- | --- |
| **Padrino registry** | Items from the shop, any store, or paid in person. One link, no double gifts, order updates from Shopify |
| **Event websites** | Themes, schedule, places and RSVP links, with an optional passcode. Never in search |
| **Planning** | Court of honor, guests and RSVPs, budget with padrino coverage, tables, checklist |
| **Free tools** | Padrino list, budget calculator and timeline, with no account. Work carries over after sign-in |
| **Shop** | A copy of the Shopify catalog, with a bag that opens Shopify checkout |
| **Guides and quizzes** | Stored as data, sent as drafts through an API, published by a person |
| **Vendor directory** | Businesses apply, you approve, families write to them |
| **Admin** | `/admin`, for the addresses in `ADMIN_EMAILS` |

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind v4 · Drizzle ORM on Postgres ·
Resend · PostHog · Shopify Storefront API and webhooks.

## Getting started

```bash
npm install
cp .env.example .env.local   # DATABASE_URL and AUTH_SECRET are enough to start
npm run db:migrate
npm run db:seed
npm run dev
```

Node 20.9 or newer. `DATABASE_URL` accepts any Postgres: a `*.neon.tech` host uses Neon's
HTTP driver, and anything else uses the standard one.

On `localhost` without email set up, the sign-in link appears on the page. A live site
refuses to sign anyone in until email works. To open `/admin`, put your address in
`ADMIN_EMAILS` and sign in. Seeded guides and quizzes are drafts until you publish them
there.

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
constraint). A published quiz keeps its title too, until it's unpublished.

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

### Registry and orders

Choosing an item writes the claim and raises `claimed_quantity` in one SQL statement, so
two padrinos can't take the same tiara. An unpaid hold ends after 24 hours. The claim's
token travels through Shopify's cart as an attribute and comes back in the signed
`orders/paid` webhook, which is the only thing that marks a gift as paid. Webhooks are
recorded by id, so a repeat changes nothing.

### Languages

English has no prefix and Spanish lives at `/es`. `src/proxy.ts` rewrites both onto
`src/app/[lang]`. Visitors are never redirected by browser language. Messages are typed, so
a missing translation fails the build.

### Search and AI discovery

Public pages have canonicals, `hreflang` and structured data. `sitemap.xml`, `llms.txt` and
the menu list only sections that have something in them. Every guide also has a plain-text
copy at `/guides/<slug>.md`. Guest pages are `noindex` and left out of analytics addresses.
