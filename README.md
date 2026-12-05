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

English is served at the root, Czech and Russian under `/cs` and `/ru`. The routing rules (rewrites and redirects) are in `src/i18n/routing.ts`, loaded by `next.config.ts`. Any URL outside the route set answers 404 with the page in `src/app/global-not-found.tsx`.

`/sitemap.xml`, `/robots.txt` and `/manifest.webmanifest` are generated in `src/app`. The sitemap lists the 33 pages with dates from the content; robots allows search and answer crawlers (Googlebot, Bingbot, SeznamBot, OAI-SearchBot, PerplexityBot, Claude-SearchBot) and disallows training crawlers (GPTBot, CCBot, Google-Extended, ClaudeBot).

`node scripts/smoke.mjs <baseUrl> [--vercel] [--production]` checks status codes, redirects and 404 bodies against a running site.

## Content

Copy and project data live in `src/content`. The 404 lines are in `src/app/global-not-found.tsx`, the wireframe labels in `src/components/sheet/drawing.ts` and the month abbreviation in `src/i18n/format.ts`.

## Environment variables

- `GMAIL_USER`: Gmail account used to send contact messages
- `GMAIL_APP_PASSWORD`: app password for that account
- `ADMIN_EMAIL`: address that receives contact messages
- `CONTACT_DRY_RUN`: set to `1` to log the subject and skip sending mail (used by the e2e tests and local work; never set on Vercel)

## Contact form

The form is `src/components/contact`, shown as section A-03 on home and as the `/contact` page. With `CONTACT_FORM_ENABLED` false in `src/content/site.ts` the section shows the address and the profiles only. The address is wrapped in Cloudflare's `email_off` comments so email obfuscation cannot rewrite it.

Each message goes to `ADMIN_EMAIL` as one plain-text mail with the visitor's address in `Reply-To`. The visitor gets no copy. The mail transport is created on first send, so the build needs none of the mail variables; a send with one missing fails and the form shows its error state.

The rate limit is a sliding window in the memory of each function instance. It needs no service. It resets on a cold start and is not shared between concurrent instances or regions. A request sent straight to the `*.vercel.app` host can forge `cf-connecting-ip`; the global limiter bounds that. It stops repeated submissions and simple floods. A distributed flood can still use up the global limit of 30 per hour.

Each address may send 3 messages per 10 minutes, and the instance accepts 30 per hour in total.

## Deployment

A push to `main` deploys on Vercel. CI runs the check named `Build and Test` on pushes to `main` and on pull requests into `main`.
