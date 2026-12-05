# vvoloshyn.dev

The personal site of Vyacheslav Voloshyn, a fullstack developer in Prague. It presents selected work as a set of technical drawings, in English, Czech and Russian.

## Stack

- Next.js 16 (App Router) and React 19
- TypeScript 6, Tailwind CSS 4
- motion, GSAP and Lenis for animation
- Nodemailer for the contact form
- Vitest for unit tests, Playwright for end-to-end tests
- pnpm 10, Node 22

## Commands

```bash
pnpm install
pnpm dev            # development server
pnpm build          # production build
pnpm start          # serve the production build
pnpm typecheck      # next typegen and tsc
pnpm lint           # eslint
pnpm format:check   # prettier, use `pnpm format` to fix
pnpm test           # vitest
pnpm test:e2e       # playwright, starts the built app on port 3100
pnpm check:private  # privacy check before a push
```

`pnpm test:e2e` needs a production build and a Chromium install (`pnpm exec playwright install chromium`).

## Routing

The locales are `en`, `cs` and `ru`, listed in `src/i18n/locales.ts`. English is served at the root, Czech and Russian under `/cs` and `/ru`. The routing rules (rewrites and redirects) are in `src/i18n/routing.ts`, loaded by `next.config.ts`. Any URL outside the route set answers 404 with the page in `src/app/global-not-found.tsx`.

`/sitemap.xml`, `/robots.txt` and `/manifest.webmanifest` are generated in `src/app`. The sitemap lists the 33 pages with dates from the content; robots allows search and answer crawlers (Googlebot, Bingbot, SeznamBot, OAI-SearchBot, PerplexityBot, Claude-SearchBot) and disallows training crawlers (GPTBot, CCBot, Google-Extended, ClaudeBot).

`node scripts/smoke.mjs <baseUrl> [--vercel] [--production]` checks status codes, redirects and 404 bodies against a running site.

## Content

Copy and project data live in `src/content`. The 404 lines are in `src/app/global-not-found.tsx`, the wireframe labels in `src/components/sheet/drawing.ts` and the month abbreviation in `src/i18n/format.ts`.

Each project is a sheet: one module in `src/content/sheets`, holding its text in all three locales. `validateContent` in `src/content/validate.ts` checks every sheet, and `pnpm test` runs it, so a sheet with a missing locale or a banned phrase fails the tests.

To add a sheet:

1. Add the slug to `SHEET_SLUGS` in `src/content/sheets/index.ts` and create the sheet file next to it.
2. Put the cleared screenshots in `public/work`. Only images that are cleared for publication go there.
3. Write the facts behind each sentence into `.private/facts` (local only, see below).
4. Run `pnpm test`. The sitemap, hreflang set and routes pick the slug up from `SHEET_SLUGS`.

## Environment variables

- `GMAIL_USER`: Gmail account used to send contact messages
- `GMAIL_APP_PASSWORD`: app password for that account
- `ADMIN_EMAIL`: address that receives contact messages
- `CONTACT_DRY_RUN`: set to `1` to log the subject and skip sending mail (used by the e2e tests and local work; never set on Vercel)

## Contact form

The form is `src/components/contact`, shown as section A-03 on home and as the `/contact` page. With `CONTACT_FORM_ENABLED` false in `src/content/site.ts` the section shows the address and the profiles only. The address is wrapped in Cloudflare's `email_off` comments so email obfuscation cannot rewrite it.

Each message goes to `ADMIN_EMAIL` as one plain-text mail with the visitor's address in `Reply-To`. The visitor gets no copy. The mail transport is created on first send, so the build needs none of the mail variables; a send with one missing fails and the form shows its error state.

The rate limit is a sliding window in the memory of each function instance. It needs no service. It resets on a cold start and is not shared between concurrent instances or regions. The server trusts `cf-connecting-ip` first, so a single client that posts straight to the `*.vercel.app` host can forge it and use up the global limit of 30 per hour, which blocks the form for everyone for an hour. The limits stop repeated submissions and simple floods from one address; they do not stop that abuse or a distributed flood.

Each address may send 3 messages per 10 minutes, and the instance accepts 30 per hour in total.

## Private material

The repository is public. `.private/` (fact ledgers, source notes) and `design/screens/` stay on the owner's machine and are git-ignored. `pnpm check:private` fails if tracked files contain material from them, and `git ls-files .private design/screens` must print nothing. Run the check before every push.

## Deployment

A push to `main` deploys on Vercel. CI runs the check named `Build and Test` on pushes to `main` and on pull requests into `main`. Each pull request gets a preview deployment, and `node scripts/smoke.mjs <preview-url> --vercel` checks it.

Set the three mail variables in the Vercel project for production and preview. Leave `CONTACT_DRY_RUN` unset there.

### Rollback

Either of these restores the previous production deployment:

- Instant rollback: `vercel rollback <deployment-url> --cwd .`, or the Instant Rollback action on the earlier deployment in the Vercel dashboard. It takes effect without a build.
- Revert the squash commit on `main` with `git revert <sha>` and push. Vercel deploys the revert.

After an instant rollback Vercel stops promoting new pushes to production until you promote a deployment by hand. Revert the bad commit on `main` too, then promote the deployment built from the revert.
