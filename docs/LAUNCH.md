# Launch checklist

What only you can do, in order. Steps 1 to 3 put the planning site online. The shop
can come after.

`/admin` has a Setup list that shows what's still missing.

## 1. Put the site online

1. **Database.** Create a Postgres database at [Neon](https://neon.tech) or
   [Supabase](https://supabase.com) and copy its connection string.
2. **Hosting.** The project is set up for [Vercel](https://vercel.com): import the
   GitHub repository and add the variables from `.env.example`. A shop needs a plan that
   allows commercial use, so check Vercel's terms before choosing the free one.
3. **Domain.** Connect it in Vercel, set `NEXT_PUBLIC_APP_URL` to it, and redeploy.
4. **Tables and starter content.** From a computer with the project, and
   `DATABASE_URL` in `.env.local` pointing at the new database:
   ```bash
   npm install
   npm run db:migrate
   npm run db:seed
   ```
   Run `db:migrate` again after any update that adds a file to `drizzle/`.

## 2. Turn on email

Nobody can sign in without this, including you.

1. Create a [Resend](https://resend.com) account and verify your domain.
2. Set `RESEND_API_KEY` and `EMAIL_FROM`.
3. Add a Resend webhook to `https://your-domain/api/webhooks/resend` and set
   `RESEND_WEBHOOK_SECRET`.
4. Set `ADMIN_EMAILS` to your own address, redeploy, and sign in at `/admin`.

## 3. Review and publish

1. Read the 16 starter guides and 6 quizzes in **Admin → Content** and publish the ones
   you like. Have a native speaker read the Spanish. Customs vary by family and parish, so
   change anything that doesn't match how your families celebrate.
2. **Privacy policy and terms.** The site stores names, emails and phone numbers, and
   the person being celebrated is usually a minor. Have both written or reviewed before
   you invite the public. They aren't written yet.
3. Add the site to [Google Search Console](https://search.google.com/search-console) and
   [Bing Webmaster Tools](https://www.bing.com/webmasters), and submit `/sitemap.xml`.
   Bing matters because AI assistants use it.

## 4. Open the shop

1. **Create the Shopify store** and turn on payments, shipping and taxes.
2. **Connect the catalog.** Add the Headless channel in Shopify, make your products
   available to it, and copy its private Storefront token. Set `SHOPIFY_STORE_DOMAIN` and
   `SHOPIFY_STOREFRONT_TOKEN`.
3. **Connect orders.** In Shopify, go to **Settings → Notifications → Webhooks** and
   create three in JSON format, all pointing to `https://your-domain/api/webhooks/shopify`:

   | Event in Shopify | Topic it sends |
   |---|---|
   | Order payment | `orders/paid` |
   | Order cancellation | `orders/cancelled` |
   | Refund create | `refunds/create` |

   That page shows the signing secret. Put it in `SHOPIFY_WEBHOOK_SECRET`.
4. **Sort products by padrino.** Create a collection for each sponsorship. Products in it
   are suggested for that item in every registry.

   | Collection handle | Sponsorship |
   |---|---|
   | `padrinos-tiara` | Tiara |
   | `padrinos-ultima-muneca` | Last doll |
   | `padrinos-lazo` | Lazo |
   | `padrinos-arras` | Arras |

   The full list of keys is in `src/lib/planning/sponsorships.ts`; replace `_` with `-`.
   The quinceañera quiz also looks for `quince-royal`, `quince-garden`, `quince-charra`
   and `quince-modern`.
5. **Set `CRON_SECRET`.** Prices then update every day. **Admin → Shop** has a button for
   right now.
6. **Place a real order** from a test registry, check that it turns to "Paid", then refund
   it and check that the item opens again.

### Finding products

- **Start with small, light pieces with no sizing:** tiaras, last dolls, lazos, arras,
  cushions, guest books, toast glasses. They're what padrinos buy, and they ship easily.
- **Leave gowns out of drop shipping.** Sizing, alterations and returns can cost more
  than the sale. Sell them by appointment.
- **[Shopify Collective](https://help.shopify.com/en/manual/online-sales-channels/shopify-collective/retailers/requirements-and-considerations)**
  lets a US store sell products that other US Shopify brands ship for you. Check its
  requirements for your store first.
- **Before you list anyone's product:** order a sample, time the delivery, ask what
  happens when something arrives broken, and get it in writing. A late tiara can't be
  fixed after the party.

## 5. Vendors

Send `/vendors/apply` to businesses you already trust. City pages ask search engines to
wait until they have three vendors, so fill one city before starting the next.

## What I couldn't test

These need your accounts. Try each one yourself before you announce the site.

- Copying a catalog from a real Shopify store. Tested only with sample data.
- A real Shopify order, cancellation and refund. Tested only with signed test messages.
- Real email arriving in an inbox.
- The site running on Vercel with a hosted database.

## Not built

- **Photo uploads.** Event pages and vendor listings are text only. This needs a file
  storage account and rules for photos of minors.
- **An editor for guides.** You can read, publish and unpublish them. To change the
  words, send a new draft through the content API or ask Claude Code.
- **Payments from vendors.** You invoice them and turn on "Feature" yourself.
- **Affiliate links.** Apply to a program first; links to other stores are plain links.
- **Permanent deletion.** Deleting an event hides it everywhere but keeps its data. Decide
  how long to keep it, and say so in your privacy policy.
