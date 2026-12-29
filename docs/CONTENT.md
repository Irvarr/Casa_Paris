# Content engine

Guides and quizzes are data. A content tool sends JSON, it's saved as a **draft**,
and a person publishes it in `/admin`. Nothing sent to the API can change a live page.

Set `CONTENT_API_TOKEN` to a long random value (`openssl rand -hex 32`) to turn the
API on. Without it, every request gets a 401.

## Endpoints

All of them need `Authorization: Bearer <CONTENT_API_TOKEN>`.

| Request | What it does |
|---|---|
| `GET /api/content/schema` | JSON Schema for guides and quizzes, plus valid padrino keys. Give this to the tool |
| `GET /api/content/articles` | Every guide that exists, so the tool doesn't repeat a topic |
| `POST /api/content/articles` | Saves a guide draft. The same `locale` + `slug` replaces the previous draft |
| `POST /api/content/quizzes` | Saves a quiz as a new unpublished version |

Responses: `201` created, `200` updated, `422` with a list of `{ path, message }` to
fix, `409` when a `translationKey` already has a different slug in that language.

```bash
curl -X POST "$SITE/api/content/articles" \
  -H "Authorization: Bearer $CONTENT_API_TOKEN" \
  -H "Content-Type: application/json" \
  --data @guide.json
```

`guide.json` has `locale`, `slug`, `translationKey` and `article`. See
`src/db/seed/articles/` for complete examples and `src/lib/articles/schema.ts` for
the contract.

## Rules for whatever writes the content

These protect the brand and search ranking. Put them in the tool's prompt.

1. **`answer` comes first.** Two or three sentences that fully answer the title. Search
   engines and AI assistants quote this part.
2. **Both languages, same `translationKey`.** Write the Spanish; don't translate word
   for word. US Mexican Spanish, addressed as *tú*. Use a Spanish slug.
3. **No invented facts.** Any price, percentage or statistic needs an entry in
   `sources` with a real link. No made-up reviews, families or vendors.
4. **Describe customs with room for difference:** "often", "many families". Traditions
   vary by country and parish.
5. **Never use the name or photo of a real minor.**
6. **Link to a tool** when one helps (`{ "type": "tool", "tool": "padrino-list" }`), and
   to two or three related guides.
7. **One guide per question.** Check the list first and improve an existing guide
   rather than writing a near copy.

## What happens after you publish

The page appears in `/guides`, `sitemap.xml` and `llms.txt`, with structured data and a
plain-text copy at `/guides/<slug>.md`. If its translation is also published, the two
point at each other with `hreflang`.
