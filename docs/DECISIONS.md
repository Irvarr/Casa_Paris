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
