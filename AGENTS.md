<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Casa Paris

Marketing/tools site for a wedding + quinceañera boutique. Commerce stays on
Shopify; this app links out to it. See `README.md` for the full architecture
notes.

## Ground rules

- **Never add Shopify API calls, registry features, or order webhooks** without
  being asked. They're deliberately out of scope. The schema is designed so they
  can be added additively later.
- **Quiz content is data.** Never hardcode a quiz. Anything a quiz needs must be
  expressible in `src/lib/quiz/schema.ts` and stored in `quiz_versions.content`.
  A separate generator tool authors these.
- **Scoring must stay pure.** `scoreAnswers` derives from the answer map. Never
  reintroduce incremental accumulation — it silently double-counts when a user
  changes an answer.
- **Ownership is checked server-side.** Every dashboard read and mutation must
  verify `party.ownerUserId` against the session. Never trust an id from the
  client.
- **Secrets are hashed.** Session tokens and magic-link tokens are stored as
  SHA-256 hashes via `src/lib/tokens.ts`. Public ids (`/r/[token]`, invite
  links) are unguessable but stored in the clear.

## Conventions

- Path alias `@/*` → `src/*`.
- Schema lives in `src/db/schema/*.ts`, one module per domain, re-exported from
  `index.ts`. Column names are explicit snake_case.
- Get a DB handle with `getDb()` from `@/db` — it's lazy so builds don't need
  `DATABASE_URL`.
- Mutations use Server Actions; route handlers only where an external caller
  needs them (webhooks, the client quiz runner, OG images).
- Style with the `brand-*` Tailwind aliases, never hardcoded hex.
- Optional integrations (PostHog, Resend, marketing list) must no-op cleanly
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
