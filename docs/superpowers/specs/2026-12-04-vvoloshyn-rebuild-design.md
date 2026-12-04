# vvoloshyn.dev rebuild: design

Date: 2026-12-04. Status: approved by the owner on 2026-12-04.

Inputs this document builds on, all in this repo:

- `PRODUCT.md`: product record (audiences, principles, constraints).
- `design/prototype/index.src.html`: clickable prototype v3, the visual and interaction reference. Build it with `python3 -I design/prototype/build.py design/prototype/index.src.html design/prototype/img <out.html>`. Published copy: https://claude.ai/artifact/4hpa3YmQAvY9mFZCQD6U8V
- `design/seo-plan.md`: the SEO specification. Section 5.9 below lists where this design overrides it.
- `design/seo-audit.md`: audit of the live site on 2026-12-04.
- `design/fonts/specimen.html`: the font comparison that led to the type decision.

## 1. Intent

Vyacheslav Voloshyn's personal site, rebuilt from scratch. It shows what he builds so that two audiences reach the same conclusion without being addressed: a small or mid-size Czech business wants the owner to build their site or app, and an employer wants the owner on a team. The current employer (Prusa Research) reads the site too.

The positioning is one person who carries the whole chain from data and idea through interface to production. The site's own craft is the main proof: design and motion quality carry more weight than copy.

The visual direction is a set of engineering drawings: the home page is the drawing register, every project is a sheet drawn in revisions, the career is a dimension chain to scale, and contact is a transmittal form.

## 2. Goals, non-goals, anti-goals

Goals:

- A visitor remembers the site and writes through the contact form.
- Ranks for the owner's name in every spelling, for project names, and through credit links on client sites.
- English, Czech and Russian at launch, with the same quality in each.
- WCAG 2.2 AA, good Core Web Vitals on mobile, calm under `prefers-reduced-motion`.

Non-goals:

- Service pages, pricing, Google Business Profile, ranking for generic queries such as "tvorba webových stránek Praha". The SEO plan records this cost.
- Ukrainian at launch. The routing allows adding a locale later.
- A CMS. The owner edits content in code.
- A blog at launch. The one long text is the process sheet (5.11).

Anti-goals (failure even if everything works):

- Anything that reads as job hunting or side work: "hire me", "available", "freelance", "services", "pricing", "open to work".
- Invented evidence: testimonials, logos, metrics, press. Every claim is backed by a shipped project or a live link.
- Internal Prusa information on the public site (see 5.10).
- Copy that reads as AI-generated: stock phrases, hype, forced triads, "not X but Y", em-dash asides (5.8).

## 3. Constraints

- Stack chosen by the owner: Next.js 16 (App Router), React 19, TypeScript, Tailwind 4, motion, GSAP, Lenis, CSS scroll-driven animations, View Transitions. Deployed on Vercel. DNS on Cloudflare.
- Domain `vvoloshyn.dev`, apex is canonical. Existing backlinks point to `www`.
- Content parity: a locale ships only when every indexable page in it has reviewed copy (`seo-plan.md` section 4).
- All three locales go live together. Czech and Russian are agent drafts that pass the copy review in 5.8; the owner reviews them on the live site after launch (owner's decision, 2026-12-04).
- Text, register, Path, project content and JSON-LD render in server HTML and are readable without JavaScript.

## 4. Approaches

How the new site gets built, considered:

1. **Rewrite in place in this repo (chosen).** A fresh Next.js 16 app replaces `src/`, the Tailwind v3 configs, framer-motion, SendGrid and Nodemailer in this repository, on a feature branch. Keeps git history, the Vercel project, its environment variables and the domain binding. Launch is a merge to `main`.
2. **New repository and new Vercel project, domain switched at launch.** Cleanest start, but loses history and runs two Vercel projects until cutover. Nothing in the old code is worth isolating from, so the gain is small.
3. **Incremental migration of the current app.** Rejected: the owner asked for a rewrite from scratch, and the current code carries an outdated IDE-style UI and leftover v3 configuration.

The owner accepted approach 1 as the default (2026-12-04).

## 5. Decisions

### 5.1 Pages and URLs

English at the root, other locales under a prefix (`seo-plan.md` section 4). Locales at launch: `en`, `cs`, `ru`.

```
/                        home: register (#work), Path (#path), Contact (#contact)
/contact                 contact page (same form, own title and metadata)
/work/<slug>             project sheet
/cs, /cs/contact, /cs/work/<slug>
/ru, /ru/contact, /ru/work/<slug>
```

- Path and Contact are sections of the home page. Contact also has its own URL so that client credits and email signatures can link to it. `/contact` renders the same form component as the home section.
- Old URLs: `/projects` → `/#work`, `/experience` → `/#path`, all 308. `/contact` is now a real page, so its old redirect is dropped.
- `/en` and `/en/...` redirect to the unprefixed path; `/work` redirects to `/`.
- Unknown locale or slug returns 404 (`dynamicParams = false`, `global-not-found`).
- `www` → apex is a permanent 308 in Vercel.

### 5.2 Sheet list

Ten sheets. Slugs are the same in every locale.

| No      | Slug             | Title             | Kind           | Layout              | Context                     | Role label                         | Live link                                                                                               | Stack shown               |
| ------- | ---------------- | ----------------- | -------------- | ------------------- | --------------------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------------- | ------------------------- |
| A-01.1  | `be-fit-prg`     | be-fit-prg.cz     | Booking        | Exploded view       | Personal trainer, Prague    | Idea to production                 | be-fit-prg.cz                                                                                           | yes, from its repo        |
| A-01.2  | `pulmonology`    | Pulmonology.cz    | Clinic site    | Elevations          | Pulmonology clinic          | Idea to production                 | pulmonology.cz                                                                                          | yes                       |
| A-01.3  | `movecleanmafia` | MoveCleanMafia.cz | Services       | Elevations          | Moving and cleaning company | Idea to production                 | movecleanmafia.cz                                                                                       | yes                       |
| A-01.4  | `prusa-connect`  | Prusa Connect     | Printer cloud  | Exploded view       | Prusa Research              | Fullstack · idea to implementation | connect.prusa3d.com                                                                                     | **no**                    |
| A-01.5  | `connect-farm`   | Connect Farm      | Print-farm ops | Assembly            | Prusa Research              | Fullstack · idea to implementation | launched; public URL confirmed in the content phase (connect.prusa3d.com if there is no dedicated page) | **no**                    |
| A-01.6  | `connect-local`  | Connect Local     | Self-hosted    | Assembly            | Prusa Research              | Fullstack · idea to implementation | github.com/prusa3d/prusa-connect (public)                                                               | yes, from the public repo |
| A-01.7  | `pujdu`          | Pujdu.cz          | Scheduling     | Exploded view       | Economia                    | React · TypeScript at Economia     | none; stamped SUPERSEDED                                                                                | as on the old site        |
| A-01.8  | `elections`      | Elections 2021    | Live results   | Assembly            | Aktuálně.cz, Economia       | React · TypeScript at Economia     | aktualne.cz article                                                                                     | as on the old site        |
| A-01.9  | `live-sports`    | Live Sports Stats | Real time      | Exploded view       | Aktuálně.cz, Economia       | React · TypeScript at Economia     | aktualne.cz article                                                                                     | as on the old site        |
| A-01.10 | `vvoloshyn-dev`  | This drawing set  | Process        | Process note (5.11) | Own                         | Idea to production                 | this site                                                                                               | yes                       |

- The owner did all work on Pulmonology.cz and MoveCleanMafia.cz under the clients' accounts, so "Idea to production" stands although commit authors differ.
- Pujdu.cz was an Economia product. The domain now redirects to centrum.cz. The sheet shows the screenshots and a SUPERSEDED stamp with the date, the way a drawing set marks a withdrawn sheet. No live link.
- Cool Credit, Discussions and Centrum Výběr get no sheets. They appear as lines in Path.
- Stack data per sheet comes from Appendix A (read from each repository's manifests on 2026-12-04). Sheets show technology names only, never internal architecture.
- Prusa Connect and Connect Farm: no technology names (5.10). Their exploded and assembly layers are labelled by function (data, API, interface, operations), not by technology.

### 5.3 Path

A dimension chain to scale in months, company name as the headline (no Data/API/Interface/Production labels):

- Jumpshot, data analyst, 2019-06 → 2020-07.
- Cool Credit, PHP / React developer, 2020-07 → 2022-03.
- Economia, React + TypeScript developer, 2022-03 → 2025-06. Publications listed under it: Aktuálně.cz, Hospodářské noviny. Work lines: election night, live sport, comments (Discussions), Centrum Výběr, Pujdu.cz.
- Prusa Research, fullstack developer, 2025-06 → now: Prusa Connect, Connect Farm, Connect Local.

### 5.4 Contact

- Topics (unchanged from the prototype, approved): Websites and web apps; Booking and scheduling; Dashboards and live data; A sheet in this set; Anything else.
- Form as in the prototype: transmittal with live title block, inline validation, character counter, honeypot, Cmd/Ctrl+Enter, "Received" stamp. Fields: name, reply-to email, message (max 2000), optional link.
- Sending: a Next.js server action sends through Gmail SMTP with Nodemailer, using the environment variables the current site already has in Vercel (`GMAIL_USER`, `GMAIL_APP_PASSWORD`, `ADMIN_EMAIL` as recipient). This keeps the form working at launch with no new secrets or DNS records. SendGrid is removed. Resend can replace Gmail later. Server-side validation mirrors the client rules; the honeypot drops silently; a per-IP rate limit protects the endpoint.
- The page shows the email address as plain selectable text too, with no Cloudflare email obfuscation (it turns mail links into `/cdn-cgi/l/email-protection`, see audit 5.4).
- The visitor's reply language goes into the email, from the page locale.
- No "Remote, Worldwide" or "project in mind" copy (audit 5.5).

### 5.5 Visual system

From the prototype, unchanged unless stated:

- Millimetre-film ground, sheet surfaces, ink and pencil-orange accent; cyanotype dark theme. Tokens as in the prototype `:root`.
- Type (decided 2026-12-04, see `design/fonts/specimen.html`): display **Sofia Sans Extra Condensed** (heavy, uppercase, line height around .86), text **Sofia Sans**, in-between roles such as the title block heading **Sofia Sans Condensed**, labels and data **Martian Mono**. All four cover Latin Extended and Cyrillic. Sofia Sans has no width axis: where the prototype uses `font-stretch` on Archivo (62% display, 70% title block), the builder picks the matching Sofia width family instead.
- Fonts self-hosted through `next/font` with size-adjusted fallbacks so the hero keeps its box when the font swaps.
- `lang` on `<html>` per locale and `hyphens: auto` on display type. Russian headlines run noticeably longer than English (the specimen breaks "спроектировано" at three columns); display sizes are set against the longest locale, not English.
- Photo: `public/profile.jpg` sits in the Contact title block in the "Drawn by" cell, about 96 px square, as a two-tone print in ink on sheet (cyanotype in dark theme), full colour on hover. Not on the first screen. If the owner provides a photo with the face visible, that one goes to Person JSON-LD and the OG image; otherwise this one. The owner may remove the photo later; nothing else depends on it.
- Footer: "Drawn in Prague" replaces the prototype's "Drawn and built by hand".
- Crosshair visor cursor with mm readout on pointer devices; the ring shows only over clickable things. None on touch.

### 5.6 Motion

The prototype defines the behaviour; the libraries implement it:

- Sheet revisions on project pages: Rev A sketch → Rev B wireframe → Rev C screenshot.
- Three project layouts: Exploded view (layers pull apart on scroll), Elevations, Assembly with balloons and a parts list.
- Path drawn as a dimension chain on scroll.
- Register → sheet navigation with View Transitions.
- Smooth scroll (Lenis) only where it does not fight native scrolling on touch.
- Reduced motion: every effect has a static resting state. The prototype's banner with an override stays.

Which library carries which effect is left to the builder (5.13), with the rule: CSS scroll-driven animations or View Transitions first, motion for component state, GSAP only where timelines need it.

### 5.7 Content model

- One typed TypeScript module per sheet with structured fields (number, slug, title, kind, layout, context, role, live link, stack, layout-specific data such as layers, balloons and parts, images with alt text) and per-locale strings.
- The locale type requires all three locales for every string, so a missing translation fails the build.
- Path and Contact copy live in the same typed structure.
- The process sheet (5.11) is long prose and uses MDX, one file per locale.
- Images: only the WebP set in `design/prototype/img/` is cleared for publishing; it moves to `public/` and is served with `next/image`. `design/screens/` holds unredacted source captures; it is git-ignored and never ships. Any new screenshot goes through the same redaction (5.10) before it enters `public/`. (Designer's call.)

### 5.8 Languages and copy

- Locales `en`, `cs`, `ru`. One source of truth `src/i18n/locales.ts` as in `seo-plan.md` section 4, without `uk`.
- No i18n library (checked 2026-12-04 against the Next.js internationalization guide, next-intl and Paraglide docs). A `[locale]` segment with `generateStaticParams`, `dynamicParams = false` and `next.config` rewrites for unprefixed English keeps every page static with no proxy. Content is typed `Record<Locale, …>`, so a missing locale fails `tsc`. Plurals and dates use the built-in `Intl.PluralRules` and `Intl.DateTimeFormat` (Russian and Czech one/few/many). In Next 16 `params` is a Promise; check `global-not-found` and `next/root-params` against the installed version; rewrites must not shadow `/_next`, `public/` files or metadata routes.
- Name spellings: Latin "Vyacheslav Voloshyn", Russian "Вячеслав Волошин".
- Sources for sheet copy (period, three to six features, the technical note on the hardest part):
  - be-fit-prg, Pulmonology, MoveCleanMafia, Connect Local: an agent drafts from each repository and the prototype notes; the owner checks.
  - Prusa Connect and Connect Farm (both launched products): an agent reads the private Prusa repositories listed in the local, git-ignored file `.private/prusa-sources.md` to understand the work, and writes only user-visible functionality in plain words: no technology names, no internals, no repository names. The owner checks. No pre-launch review by Prusa (owner's call: the products are public).
  - Economia sheets (Pujdu, Elections, Live Sports) and Path lines: no questionnaire. Copy comes only from public sources: the live aktualne.cz pages, the old site's descriptions, the screenshots. It describes what is visible and the owner's role; it never adds numbers, outcomes or features that cannot be seen or verified. Where that leaves a sheet thin, it stays short and has no technical note.
- Copy: English is written first. An agent drafts Czech and Russian in the same phase as English, so the build-time locale check passes from the start. Czech and Russian are written as native copy from the English facts, not translated sentence by sentence.
- Copy review: every text (all locales, metadata included) goes through the project skills `.claude/skills/humanizer` and `.claude/skills/stop-slop` (vendored, MIT), then a separate reviewer agent that did not write it checks it against those rules, the owner's prose rules (no em-dash asides, no "not X but Y", no hype) and the anti-goals in section 2. Both skills are English-centred; for Czech and Russian the reviewer applies the same patterns plus their local equivalents (for example Czech "v dnešní době", "posunout na další úroveň"; Russian "в современном мире", "не просто …, а …", "погрузиться").
- Launch ships all three locales at once with the agent drafts. The owner reviews Czech and Russian on the live site afterwards and corrections go in as normal changes.
- The process sheet may ship after launch, in all three locales at once. Until then it is not routed and stays out of the register, sitemap and hreflang sets, so it never blocks launch. (Designer's call.)

### 5.9 SEO

`design/seo-plan.md` is the specification, including its P0/P1 checklist. Overrides from this design:

- Third locale is `ru` only; drop `uk` from routing, hreflang, sitemap, fonts and the checklist.
- `/contact` is a real page with its own metadata and hreflang set (5.1).
- Slugs add `movecleanmafia` and `vvoloshyn-dev`.
- Connect Local is published and indexed like every other sheet (Q4 resolved: the repo is public).
- Person JSON-LD includes `worksFor: Prusa Research`.
- `robots.ts` in code replaces Cloudflare's managed robots.txt and its `Content-Signal` line. Search and answer crawlers (Googlebot, Bingbot, Seznam, OAI-SearchBot, PerplexityBot, Claude-SearchBot) are allowed; training-only crawlers (GPTBot, CCBot, Google-Extended, ClaudeBot) are disallowed.
- Cloudflare email obfuscation is turned off for the domain.
- The P0 item "reviewed by a fluent speaker" becomes the copy review in 5.8 before launch and the owner's review after launch.

### 5.10 Employer content (Prusa)

- Screenshots may be public with sensitive data blurred (printer names, hosts, file names). The Connect printer-detail screen stays out.
- Prusa Connect and Connect Farm sheets show no technology names from the private repositories.
- Connect Local may show everything that is in its public repository `github.com/prusa3d/prusa-connect` (Go, TypeScript, Svelte and the rest of what is published there), and nothing beyond it.
- Private Prusa repositories never appear on the site or in this public repository, by name, link, feature or screenshot. The list lives in `.private/prusa-sources.md` (git-ignored). The only Connect Local link is the public mirror `github.com/prusa3d/prusa-connect`. The Connect Farm sheet is the cloud Connect Farm.
- No internal tooling, processes, accounts or links to private repositories anywhere on the site, including the process sheet.

### 5.11 Process sheet

Sheet A-01.10 `/work/vvoloshyn-dev`, "This drawing set": how this site went from research to prototype to plan to production, with agents working in defined roles (design, implementation, review, search) and the owner deciding and reviewing. It shows the working level without a list of AI tool names. The owner's personal tooling built on top of agents is not mentioned.

The prototype has no layout for this sheet. The plan includes a design step for it (prototype in the same drawing-set language, owner approves) before it is built. (Designer's call.)

Process lines stay off the other sheets: on client sheets they could read as "cheap", on Prusa and Economia sheets they would describe the employer's process.

### 5.12 Credits on client sites

Separate repositories, separate pull requests, each opened only with the owner's go-ahead:

- be-fit-prg.cz (`~/src/github.com/vyacheslav-voloshyn/be-fit-prg.cz`): add a footer credit "by V.Voloshyn" linking to `https://vvoloshyn.dev`, matching the other two sites.
- pulmonology.cz and movecleanmafia.cz: point the existing credit at `https://vvoloshyn.dev` (apex) instead of `www`.

### 5.13 Hosting and operations

- Vercel project and domain as today. Environment variables by name: `GMAIL_USER`, `GMAIL_APP_PASSWORD`, `ADMIN_EMAIL` (already set in the Vercel project).
- Analytics: Vercel Web Analytics and Speed Insights (no cookies, no consent banner). This is the designer's call.
- Cloudflare: proxy settings that must not touch the site's HTML (email obfuscation off, managed robots.txt off). These and the `www` → apex 308 are dashboard settings: the launch run applies what its credentials allow (Vercel CLI is logged in) and leaves the rest as a short owner checklist.

## 6. Left to the builder

- Choice of library per effect within the rule in 5.6.
- Component structure, file layout beyond `seo-plan.md` section 4, styling approach within Tailwind 4 and the prototype tokens.
- Rate-limit mechanism for the contact action.
- Exact display sizes per locale, within 5.5.

## 7. Open, not blocking

- A photo with the face visible for JSON-LD and OG (5.5).
- Real start and end dates per project for the sitemap and JSON-LD; the owner provides them during content work.
- Cleanup of files the SEO audit installed outside the repo (claude-seo `setup`, `npx lighthouse`), if the owner wants it.

## 8. Delivery

The plan is split in phases, each its own implementation plan:

1. Foundation: fresh Next.js 16 app in place, locales and routing, redirects, 404, tokens, fonts, themes, layout shell.
2. Content: typed content model, ten sheets in English, Path, images.
3. Layouts and motion: register, three project layouts, revisions, Path chain, cursor, View Transitions, reduced motion.
4. Contact: form, server action, Gmail SMTP, `/contact`.
5. SEO and launch: metadata, JSON-LD, sitemap, robots, OG images, Cloudflare and Vercel settings, Czech and Russian copy through the copy review, cutover, Search Console.
6. Credits on client sites (separate repositories).

## Appendix A. Stacks for the sheets

Read from each repository's manifests on 2026-12-04. The sheet shows a selection of names, never architecture.

- be-fit-prg.cz (`~/src/github.com/vyacheslav-voloshyn/be-fit-prg.cz`): TanStack Start, React 19, Vite, Neon Postgres, Drizzle, better-auth, TanStack Query, Form and Table, Valibot, Mantine 8, Tailwind 4, Paraglide i18n, grammY (Telegram bot), Stripe, Resend, S3, Turnstile, Vitest, Playwright, Biome, GitHub Actions.
- Pulmonology.cz (`~/src/github.com/jurij-didyk/pulmonology.cz`) and MoveCleanMafia.cz (`~/src/github.com/move-clean-mafia/movecleanmafia.cz`): Next.js 16, React 19, TypeScript, Tailwind, Radix, react-hook-form with zod, i18next, Firebase, Google Maps, Resend, Vercel Analytics, Vitest.
- Connect Local: only what the public repository `github.com/prusa3d/prusa-connect` shows (Go with chi, WebSocket, MQTT and Prometheus; Svelte 5, Vite, Tailwind 4, Storybook, Vitest, Playwright, Docker). Recheck against the public repository before publishing.
- Pujdu.cz, Elections, Live Sports: the names the old site already published (`src/components/projects/constants.ts` in the current code).
- Prusa Connect, Connect Farm: none (5.10).
