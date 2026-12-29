# Decisions

Choices made while building the platform (R1–R8), with the reason for each.
Newest milestone last. Anything here can be changed; the reason tells you what
you would be giving up.

## Foundations

| Decision | Why |
|---|---|
| Language routing was built before the registry | Every registry page would otherwise have been rewritten straight after |
| English at `/`, Spanish at `/es`. No automatic redirect by browser language | Google recommends against it, and bilingual families share links across languages |
| Wording lives in typed files (`src/i18n/messages`) | A missing Spanish translation fails the build instead of shipping English |
| Each event has its own guest language, separate from the owner's | A bilingual teen can plan in English and send Spanish invitations |
| New palette: agave green, rosa mexicano, cempasúchil gold. Bodoni Moda + Figtree | The old terracotta failed contrast rules with white text, and cream with terracotta looks like every other wedding template |
| Papel picado strip as the brand motif | It says "fiesta" without stock photos, and it is one line of CSS |
| Marketing consent can be switched on by a form, never silently off | An unticked box on a later quiz isn't an unsubscribe. Quiz consent also now starts unticked |
| Sign-in without an email provider only works on localhost | Before, a live site with no `RESEND_API_KEY` would have shown anyone's sign-in link on screen |
| Sign-in is rate limited per visitor and per address | Stops someone flooding another person's inbox. IP addresses are stored only as keyed hashes |
| Quizzes in Spanish are separate quizzes linked by a translation key | Quiz content stays pure data, and each language can be edited and published alone |

## R1. Registry and padrinos

| Decision | Why |
|---|---|
| Three kinds of item: shop product, link to another store, in person | Most padrinos pay a vendor directly (salón, DJ, cake), so the registry is useful before the shop sells anything |
| Checkout happens on Shopify through a cart link; payment is confirmed by a signed webhook | No card data here. The sponsor's word is never enough to mark a shop gift paid |
| Choosing an item and counting it are one database statement | Two padrinos can't both take the tiara. Tested with 25 simultaneous connections |
| Unpaid items are held 24 hours, then reopen by themselves | Long enough to ask a spouse, short enough that nothing is stuck |
| If a payment arrives after the hold ended and someone else took the item, it is kept and flagged | Real money was spent; the owner has to know rather than have it vanish |
| "Quantity" on an in-person item means how many padrinos share it, and the price is split | Several padrinos sharing the pastel or the vestido is normal |
| Sponsors don't need an account. Their claim page is a private link | An abuela on WhatsApp shouldn't have to sign up |
| Delivery details appear only after someone chooses an item, with a warning not to post a home address | The honoree is usually a minor, and the link gets forwarded |
| Sponsor messages and names are visible to the owner only | Same reason |
| Products are matched to padrino roles through Shopify collections named `padrinos-tiara`, `padrinos-ultima-muneca`, … | Reading product tags needs an extra Shopify token; collections don't |
| A sync that returns zero products never empties the shop | That is nearly always a token mistake, not a store that stopped selling |
| Gowns aren't suggested as a sponsorable shop product | Sizing, lead time and returns make them a poor drop-ship gift |
| Affiliate links to other stores are not added | They need programme sign-up and disclosures. Worth revisiting once there is traffic |

## R3. Event websites

| Decision | Why |
|---|---|
| Off until the owner turns it on, never indexed, no photo or name in link previews when a passcode is set | The honoree is usually 14 or 15, so privacy beats search traffic here |
| Court and padrino names are hidden by default, with a note to ask parents first | Most of the court are minors |
| A guest's personal RSVP link skips the passcode | Fewer things to type; the link already proves they're invited |
| Passcodes are stored readable, not hashed | The owner needs to look it up to tell guests. It guards an invitation, not an account |
| Six color themes, checked by a test for readable contrast. No photo uploads yet | Uploads need a paid storage account, and photos of minors need moderation rules first |
| Analytics never receives RSVP, registry or event links, and ignores clicks on those pages | Those links are the only thing protecting guests' information |

## R4. Budget and seating

| Decision | Why |
|---|---|
| A budget line can be tied to a registry item, and what padrinos promised comes off what the family owes | This is the part a generic wedding budget gets wrong for a quince |
| Only confirmed or paid gifts count. Unpaid checkout holds don't | A hold can expire, and the family shouldn't plan around it |
| Starting percentages are our own planning defaults, labelled as a starting point | They aren't survey data and must never be presented as an average |
| Guests who haven't replied hold every seat they were offered | Running out of chairs is worse than having spares |
| A table can go over capacity with a warning | Families often add a chair; blocking it would be annoying |
| A guest and their plus-ones move together | Simpler to use, and right almost every time |

## R5. Shop and free tools

| Decision | Why |
|---|---|
| The bag lives in the browser and checkout is one Shopify cart link | No cart to host, no card data here, and a mixed bag still pays in one order |
| Prices in the bag are re-read from the catalog every time | A price saved in someone's browser could be weeks old |
| Every product has "Add to my registry" beside "Add to bag" | It turns one visitor into many buyers. This is the main way the store earns |
| Shop and Quizzes appear in the menu only when they have something in them | An empty shop hurts trust and search ranking. The page itself says "opens soon" and isn't indexed |
| Tools work without an account. Saving carries the work through sign-in | Useful pages earn links and searches; asking for an email first would lose both |
| Saved work waits on the server for 7 days, not in the browser | Sign-in links often open in a different app or phone. It's deleted once used |
| Tool addresses stay in English for both languages (`/es/tools/...`) | One route per tool. Titles, text and `hreflang` carry the Spanish search terms; guides get real Spanish addresses |
| Quiz results point at a shop collection by name, in the quiz's own data | A quiz can be written before the shop is stocked, and shows nothing until it is |
| Added four padrino traditions: toast and favors for both events, rings and bouquet for weddings | Common, and easy to sell |
| Supplier names from Shopify are never shown | Families buy from Casa Paris; the supplier is an internal detail |

## R6. Guides, search and AI discovery

| Decision | Why |
|---|---|
| Every guide has a draft and a live copy. The content API can only write drafts | The content machine can run every day without being able to change a public page |
| Each guide opens with a short, complete answer | It's what Google snippets and AI assistants quote, and what a rushed parent needs |
| Eight starter guides and a quinceañera quiz, each in both languages, all saved as drafts | You decide what carries the brand's name |
| No prices or statistics without a linked source. A test enforces it for the starter guides | Made-up numbers are the fastest way to lose trust and ranking |
| Spanish guides are written for Spanish searches with their own addresses, not translated word for word | People search "padrinos de quinceañera", not a translation of the English title |
| AI crawlers are allowed on public pages and named in `robots.txt` to stay off guest pages | Being quoted is a goal; families' pages are not content |
| Guest pages use `noindex`, not a search-engine block | A blocked page can still be listed by address, and WhatsApp couldn't show a preview |
| `llms.txt` plus a plain-text copy of every guide | Cheap to provide and easy for assistants to read |
| Article text allows only bold, italic and safe links | Content from a tool must never be able to inject code |
| Empty sections stay out of the sitemap and menu | Thin pages hurt the pages that are good |

## R7. Vendors

| Decision | Why |
|---|---|
| Vendors apply, you approve, then they appear. The list starts empty | One bad vendor at a real quinceañera costs more than an empty page |
| Listing is free. "Featured" is a switch you flip and invoice for yourself | Proves vendors will pay before anyone builds billing |
| Paid listings are labelled, and their links are marked as sponsored | Required by the FTC and by Google |
| Inquiries go straight to the vendor's email and are counted | The count is what you show a vendor when you ask them to pay |
| A vendor's private name and email never reach the page | They get messages, not scraped spam |
| City pages ask search engines to wait until there are three vendors | A page with one name on it ranks badly and disappoints people |
| No star ratings | There are no reviews to base them on |

## R8. Admin and launch

| Decision | Why |
|---|---|
| `/admin` opens only for addresses in `ADMIN_EMAILS`. Everyone else gets "page not found" | No separate password to lose, and it doesn't reveal that it exists |
| Every admin button checks who you are again on the server | Hiding a page doesn't protect the actions behind it |
| The admin has a Setup list with what's missing | You can see what's left without reading code |
| The homepage opens with a sample padrino list, labeled as an example | It explains the idea faster than a paragraph. The names are invented and say so |
| The homepage says plainly how we make money | Families trust "free" more when they know why |
| An error never clears a form | React does this by default, and it would lose a padrino's message or a vendor's application |
| Publishing refreshes the whole site | The narrower refresh I wrote first matched no pages, so shop changes would have waited up to an hour |
| No privacy policy or terms written | They're legal promises in your name, and minors are involved |
| The catalog copies itself once a day | Shopify always charges its own current price, so a day-old price here can't overcharge anyone |

### After an independent security review

The review found no way into another person's account or event. It did find that an
order that didn't match what was claimed could leave a gift wrongly "Paid".

| Decision | Why |
|---|---|
| Every Shopify order is recorded, and a gift's paid state is worked out from those records | Paying for one of ten used to mark all ten paid, and refunding one reopened all. Now events can repeat or arrive in any order |
| Paying for fewer than were chosen puts the rest back on the list | The family still needs them |
| Paying twice, or for too many, is flagged to the family and in the admin | Someone is owed a refund |
| A shop item can't be changed to something else once someone has chosen it | They may be paying for it at that moment |
| Event emails stop at 300 a day per account and 5 a day per address | A free account could have sent spam from the domain sign-in emails depend on. A bigger guest list finishes the next day |
| Analytics gets nothing automatic from guest pages, dashboards or the admin | Page titles there contain a minor's name |
| Signing in takes a click on our page after opening the email link | Some inbox scanners open links, which used them up. It also stops someone being signed in to an account that isn't theirs |
| Passcodes need 6 characters | A 4-digit code could be guessed in under a day |
| A shared quiz result can't have its email replaced | Result links are meant to be passed around |
| The sign-in page never shows a link on screen on a live site, even with settings missing | A site deployed before its address and email were set would have let anyone sign in as anyone |
| Vercel sets up the database tables on each production deploy | No commands to run on your own computer. A failed update stops the deploy, so the old site stays up |
