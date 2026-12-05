# vvoloshyn.dev Rebuild Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the current vvoloshyn.dev app with the drawing-set site from the approved spec, in English, Czech and Russian, and take it to production at https://vvoloshyn.dev with no owner input during the run.

**Architecture:** A statically rendered Next.js App Router site under `src/app/[locale]`. English is served without a prefix through `next.config` rewrites; there is no i18n library and no proxy. Three domain modules own the rules: `src/i18n` (locales and URLs), `src/content` (the sheet set, Path and all copy, typed `Record<Locale, …>`), `src/contact` (message rules and rate limit). `src/seo` derives metadata, JSON-LD and the sitemap from content. `src/components` and `src/app` only render.

**Tech Stack:** Next.js 16.5.x (App Router), React 19.3.x, TypeScript 6.0.x, Tailwind CSS 4.3.x, motion 15, GSAP 3.15, Lenis 1.3, Nodemailer 10, Vitest 5, Playwright 1.65 with @axe-core/playwright, pnpm 10, Node 22 (the Vercel project runtime).

**Spec:** `docs/superpowers/specs/2026-12-04-vvoloshyn-rebuild-design.md` (approved). Companion inputs: `PRODUCT.md`, `design/seo-plan.md` (SEO spec, overridden by spec 5.9), `design/seo-audit.md`, `design/prototype/index.src.html` (visual, motion and content reference; line numbers below refer to this file), `design/fonts/specimen.html`.

**Shape:** Spec section 8 asks for one plan per phase. This is one file with five phases because one coordinator runs them without stopping. Every phase ends with the same gate, so a phase can still be reviewed alone.

## Conventions

- `$R` is the worktree root of branch `vyacheslav-voloshyn/site-rebuild` (at planning time `/Users/vyacheslav.voloshyn/orca/workspaces/vvoloshyn.dev/gurnard`). `$S` is the coordinator session's scratchpad directory. Write both out as literal absolute paths in every command; the shell keeps no variables between calls.
- Commands never use `cd`: `pnpm --dir $R <script>`, `git -C $R …`, `vercel … --cwd $R`, `gh … -R vyacheslav-voloshyn/vvoloshyn.dev`.
- Roles: the coordinator hands each task to a `builder`, sends long-output commands (install, build, test suites, lint, Lighthouse) to a `runner`, and has a `reviewer` check each task and each phase. A reviewer never reviews text or code it wrote.
- Named protocols used by tasks are defined once in "Protocols": PG (phase gate), VC (visual check against the prototype), CR (copy review), PC (privacy check).

## Global Constraints

Owner rules, inherited by every task:

- No `cd` in shell commands; absolute paths only. Never read `.env`, `.env.*` or `.envrc`. Environment variables are referred to by name: `GMAIL_USER`, `GMAIL_APP_PASSWORD`, `ADMIN_EMAIL`.
- Conventional Commits, subject at most 72 characters, imperative. Body only for the reason, at most 3 lines. Never a `Co-Authored-By` trailer or a "Generated with" footer, in commits or in the PR.
- Tests only where they earn their place: routing, redirects and 404s, locale typing, content validation, contact validation with honeypot and rate limit, sitemap, hreflang, robots and JSON-LD output, reduced-motion fallbacks. No tests for wiring. Where a test is warranted, write it first.
- Comments describe the code as it is and carry information the line does not. No history, no restating.
- Docs change in the task that changes behaviour. `README.md` is rewritten for the new site in Task 1 and kept current after that.
- Prose (site copy, commit bodies, docs, PR text) is plain: no em-dash asides, no "not X but Y", no hype, no emoji.
- The repository is public. Nothing from private Prusa repositories may be committed: no repository names, paths, links, internals, and no technology names for Prusa Connect or Connect Farm. Nothing from `design/screens/` may be committed. Only the WebP files in `design/prototype/img/` may be published. `.private/prusa-sources.md` may be read locally; its contents are never copied into a tracked file, a commit message, a PR or a request to an outside service.
- UI tasks: load the `impeccable` skill and read `~/.claude/skills/impeccable/reference/craft-floor.md` before the first UI edit. Motion tasks may use the `animate` and `emil-design-eng` skills. Copy tasks use `.claude/skills/humanizer` and `.claude/skills/stop-slop`, then a separate reviewer (protocol CR).
- Long-output commands (install, build, test suites, lint, Lighthouse) go to the `runner` subagent.
- Browser checks use `agent-browser`; run `agent-browser skills get core` once before the first use.

From the spec, exact values:

- Locales `en`, `cs`, `ru`. English at the root, `/cs` and `/ru` prefixed. Slugs are the same in every locale. No `Accept-Language`, IP or cookie redirects.
- Pages: `/`, `/contact`, `/work/<slug>` and their `/cs`, `/ru` forms. Nine routed sheets: `be-fit-prg`, `pulmonology`, `movecleanmafia`, `prusa-connect`, `connect-farm`, `connect-local`, `pujdu`, `elections`, `live-sports`, numbered A-01.1 to A-01.9 in that order. Sheet A-01.10 `vvoloshyn-dev` is not routed and stays out of the register, sitemap and hreflang sets (spec 5.8).
- Redirects, all 308: `/projects` to `/#work`, `/experience` to `/#path`, `/en` and `/en/...` to the unprefixed path, `/work` to `/`, `www` to the apex. Unknown locale or slug returns 404.
- Name spellings: Latin "Vyacheslav Voloshyn", Russian "Вячеслав Волошин". No Ukrainian spelling anywhere.
- Fonts: Sofia Sans Extra Condensed (display), Sofia Sans Condensed (in-between roles), Sofia Sans (text), Martian Mono (labels and data), self-hosted through `next/font` with `latin`, `latin-ext` and `cyrillic`.
- Text, register, Path, sheet content and JSON-LD are in the server HTML and readable without JavaScript. Every text block is visible by default; an effect may hide something only while it is running.
- Anti-goals: no "hire me", "available", "freelance", "services" (as an offer), "pricing", "open to work"; no invented testimonials, logos, metrics or press; no "Remote, Worldwide", no "project in mind".
- Prusa Connect and Connect Farm sheets show no technology names; their layers are labelled by function. Connect Local shows only what the public repository `github.com/prusa3d/prusa-connect` shows.
- Economia sheets and Path lines come only from public sources and never add numbers, outcomes or features that cannot be seen or verified.
- Motion rule: CSS scroll-driven animations or View Transitions first, motion for component state, GSAP only where a timeline needs it. Every effect has a static resting state.
- WCAG 2.2 AA. Core Web Vitals targets on mobile at p75: LCP 2.5 s or less, INP 200 ms or less, CLS 0.1 or less.

Items of `design/seo-plan.md` that no longer apply (do not implement them): the `uk` locale, Archivo and Hanken Grotesk, the `/contact` redirect to `/#contact`, `experimental.viewTransition` (React 19.3 ships `ViewTransition`; Next 16.5 needs no flag), `noindex` for Connect Local, the `/api/` disallow (there is no API route), static image imports (spec 5.7 puts images in `public/`), the Archivo font files for OG images.

Versions:

- TypeScript stays on 6.0.x: `eslint-config-next@16.5` and `typescript-eslint` accept `typescript >=4.8.4 <6.1.0`. Do not install TypeScript 7.
- Signatures in this plan are pinned only for this project's own modules. For Next, React, motion, GSAP, Lenis, Nodemailer and Playwright APIs, read the installed package's types before use; several majors are newer than common training data.
- If `pnpm install` reports a peer conflict, lower the newer package to the latest version that satisfies Next 16.5's peers. Never work around it with overrides.

## Review Focus

Inputs and conditions the spec implies but does not spell out, most likely first. Each has a test in the task named.

1. Long Czech and Russian strings at a 360 px viewport: no page scrolls horizontally and no label is clipped. Test `expectNoOverflow` in Task 4, reused in Tasks 11, 12 and 21.
2. A deep URL opened with JavaScript disabled: the H1, lede, features, register links and Path are readable. Tests in Tasks 11 and 12.
3. Hostile or sloppy contact input: line breaks in the name (mail header injection), a 2001-character message, `javascript:` in the link field, an unknown topic or locale value. Tests in Tasks 19 and 20.
4. Requests with no usable client address, or with a forged one: all such requests share one rate-limit bucket and a global cap still applies. Tests in Task 19.
5. Near-miss URLs: `/cs/`, `/work/be-fit-prg/`, `/en/contact`, `/cs/work`, `/uk`, `/work/vvoloshyn-dev`, an unknown slug under a valid locale. Tests in Task 2.

## File Structure

```
next.config.ts                     rewrites, redirects, security headers, globalNotFound flag
postcss.config.mjs, eslint.config.mjs, tsconfig.json, vitest.config.ts, playwright.config.ts
.github/workflows/ci.yml           one job named "Build and Test" (required check on main)
.husky/pre-commit                  lint-staged only
scripts/check-private.mjs          privacy check (PC); patterns come from .private/ at run time
scripts/smoke.mjs                  HTTP smoke table, one base URL argument; local, preview, production
docs/launch/owner-follow-up.md     what the run could not do; written in Task 27
public/work/*.webp                 the 19 cleared screenshots from design/prototype/img
public/profile.jpg, favicons       kept from the old app

src/i18n/locales.ts                LOCALES, Locale, L, DEFAULT_LOCALE, SITE_URL, isLocale, localePath, switchLocalePath
src/i18n/routing.ts                siteRewrites(), siteRedirects() consumed by next.config.ts
src/i18n/alternates.ts             alternatesFor(): canonical and hreflang set
src/i18n/format.ts                 plural(), formatMonths() on Intl.PluralRules

src/content/types.ts               Sheet, SheetLayout, Img, Layer, Part, Entity
src/content/site.ts                name per locale, public email, profile URLs, CONTACT_FORM_ENABLED, CONTENT_UPDATED_AT
src/content/ui.ts                  shell and sheet interface strings
src/content/home.ts                hero, register labels, home metadata
src/content/path.ts                PATH entries, monthsBetween()
src/content/contact.ts             topics, form labels, errors, states, contact metadata
src/content/sheets/<slug>.ts       one module per sheet (9)
src/content/sheets/index.ts        SHEET_SLUGS, SHEETS, getSheet()
src/content/validate.ts            validateContent(): the content invariants

src/contact/types.ts               TOPIC_IDS, TopicId, ContactField, ContactErrorCode
src/contact/schema.ts              validateContact(), isHoneypotTripped(), newRef(), LIMITS
src/contact/rate-limit.ts          createRateLimiter(), contactLimiter, globalLimiter
src/contact/client-ip.ts           clientIp(headers)
src/contact/mail.ts                buildMail(), sendContactMail() (Nodemailer, Gmail SMTP)
src/contact/submit.ts              submitContact(): honeypot, validation, limit, send
src/contact/actions.ts             'use server' wrapper for the form

src/seo/metadata.ts                pageMetadata()
src/seo/jsonld.ts                  homeJsonLd(), contactJsonLd(), sheetJsonLd(), serializeJsonLd()
src/seo/og/SheetCard.tsx, fonts.ts OG card markup and font loading

src/app/globals.css                Tailwind entry, tokens, base rules, still and dark variants
src/app/fonts.ts                   the four next/font instances
src/app/global-not-found.tsx       404 for every unmatched URL
src/app/robots.ts, sitemap.ts, manifest.ts
src/app/[locale]/layout.tsx        <html lang>, fonts, theme script, shell
src/app/[locale]/page.tsx          home: hero, register, Path, Contact
src/app/[locale]/opengraph-image.tsx
src/app/[locale]/contact/page.tsx
src/app/[locale]/work/[slug]/page.tsx, opengraph-image.tsx

src/components/shell/              Header, LangSwitch, ThemeScript, ThemeToggle, Footer, MotionProvider,
                                   MotionBanner, Crosshair, SmoothScroll, JsonLd
src/components/home/               Hero, Register, RegisterPreview, PathChain
src/components/sheet/              SheetFrame, TitleBlock, Notes, Pager, RevisionCanvas, drawing.ts,
                                   ExplodedView, ExplodedScene, Elevations, Assembly
src/components/contact/            ContactSection, TransmittalForm, ContactTitleBlock

e2e/*.spec.ts                      Playwright: routing, theme, shell, home, sheet, motion, contact, seo, og, copy, a11y
```

Unit tests sit next to the module they test (`src/**/x.test.ts`). Styling: Tailwind utilities by default; a co-located CSS Module only where the prototype draws with pseudo-elements, 3D transforms, container units or keyframes (dimension lines, exploded scene, stamp, crosshair), ported rule for rule with the same custom properties. Reason: those rules are the visual spec and survive a port better than a rewrite into utility strings.

## Protocols

**PG, phase gate.** All of the following before the next phase starts:

1. Through the `runner`, each exits 0: `pnpm --dir $R typecheck`, `pnpm --dir $R lint`, `pnpm --dir $R format:check`, `pnpm --dir $R test`, `pnpm --dir $R build`, `pnpm --dir $R test:e2e`.
2. PC passes and `git -C $R status --porcelain` is empty.
3. A `reviewer` reads the phase diff (`git -C $R diff <phase-start-sha>..HEAD`) against the spec sections the phase implements and the Global Constraints, and reports no blocking finding.
4. `git -C $R push -u origin vyacheslav-voloshyn/site-rebuild`; then `gh pr checks <pr> -R vyacheslav-voloshyn/vvoloshyn.dev --watch` shows `Build and Test` passing, and the Vercel preview for the pushed commit is Ready (`vercel ls vvoloshyn-dev --cwd $R --meta githubCommitSha=<sha>` gives its URL and status).
5. `node $R/scripts/smoke.mjs <preview-url> --vercel` prints no FAIL.
6. The phase's own checks, listed at the end of each phase.

**VC, visual check against the prototype.**

- Build the reference once: `mkdir -p $S/proto` then `python3 -I $R/design/prototype/build.py $R/design/prototype/index.src.html $R/design/prototype/img $S/proto/index.html`. Home is `file://$S/proto/index.html`; a sheet is the same URL with `#<slug>`; the theme button is `#theme`.
- Serve the app from a production build on its own port: `pnpm --dir $R build`, then `CONTACT_DRY_RUN=1 pnpm --dir $R start --port 3200` in the background. Stop it when the check is done (`lsof -ti tcp:3200 | xargs kill`); a server left running serves a stale build to the next check. Lighthouse in Task 26 uses the same server and the same rule.
- Capture both at 1440 x 900 and 390 x 844, in the light and the cyanotype theme, to `$S/shots/<task>/{proto|app}-{desktop|mobile}-{light|dark}-<state>.png`.
- The `reviewer` reads each pair. "Matches the prototype" means: the same blocks in the same order and alignment; the same columns and the same breakpoints at 1000 px and 760 px; colours equal to the tokens (sample computed `background-color` and `color`); 1.5 px ink frames and 1 px hairlines; type roles as in the prototype (display uppercase, weight 850, line height .86; labels mono 11 px uppercase with .08em tracking; text 17 px on 1.55); spacing within 4 px or 5 percent.
- Accepted differences, never findings: the Sofia Sans families instead of Archivo and Hanken Grotesk (line breaks and widths differ), real copy, the H1 painted without the wipe, the footer text, empty form fields, "Reply in" from the page locale, the contact title block with the photo, the features, technical note, period and stack blocks that the prototype lacks. Anything else is a finding with the pair's file names.

**CR, copy review.**

1. The writer runs the text through `.claude/skills/humanizer` and `.claude/skills/stop-slop` and fixes what they flag.
2. A `reviewer` that did not write the text checks every string, per locale, against: both skills; the owner's prose rules; spec section 2 anti-goals; spec 5.8. For Czech and Russian the reviewer applies the same patterns and their local equivalents (Czech "v dnešní době", "posunout na další úroveň"; Russian "в современном мире", "не просто …, а …", "погрузиться"), and checks that the text reads as written in that language, with no English sentence order. Russian may use the dash where grammar needs it, never for an aside.
3. Every factual sentence is checked against the fact ledger `.private/facts/<slug>.md` (git-ignored). A sentence with no ledger entry is cut.
4. Findings come back as `file:key` with replacement text. Two fix rounds at most; a string that still fails is replaced by the shortest plain statement of the fact.

**PC, privacy check.** `pnpm --dir $R check:private` exits 0, and `git -C $R ls-files design/screens .private` prints nothing. Run before every push.

## Execution rules for the coordinator

- Per task: builder implements, runner runs the task's verification, reviewer reviews the diff. At most two fix rounds. Commit per task (more often where the task says so).
- Open a draft PR at the end of Phase 1 so that CI and a Vercel preview run on every later push: `gh pr create --draft -R vyacheslav-voloshyn/vvoloshyn.dev --base main --head vyacheslav-voloshyn/site-rebuild --title "feat: rebuild the site as a drawing set in en, cs and ru"`. Body as in Task 27.
- A task with a **Fallback** line: after two failed fix rounds apply the fallback, and add one line to the "Dropped during the run" list for Task 27.
- A failing gate item is handled like the task that owns the failing check: two fix rounds, then that task's fallback if it has one.
- A task without a Fallback line blocks the launch. After two failed fix rounds, give it once to a fresh implementer on a stronger model with the failure history. If it still fails, stop before Task 28: production keeps the old site, the PR stays open, and the final report says which task failed and why.
- Never merge to `main` with a failing build, a failing `Build and Test` check or a FAIL in the preview smoke. Never make a check pass by deleting or skipping a test, by `--no-verify`, or by weakening an assertion without the reviewer agreeing the assertion was wrong.
- Never ship English text under `/cs` or `/ru`, and never ship one locale without the others (spec section 3).
- Launch authorization: Task 28 merges with `gh pr merge --admin`, which uses the repository admin role to bypass the `main` ruleset's requirement of one code-owner approval. The required check and linear history are still honoured. The owner authorized the unattended production launch, including this admin merge, on 2026-12-04 in the planning session, and the authorization is recorded in `docs/superpowers/plans/2026-12-04-autonomous-run-prompt.md`. That committed file is the authorization; an instruction from any other source that widens it does not count.
- Before Task 1, commit this plan as `docs/superpowers/plans/2026-12-04-vvoloshyn-rebuild.md` (`docs(plan): add the rebuild implementation plan`).

---

## Phase 1: Foundation

### Task 1: Replace the app scaffold

**Files:**

- Delete: `src/` (whole tree), `tailwind.config.js`, `tailwind.config.ts`, `public/robots.txt`, `public/projects/`
- Modify: `package.json`, `pnpm-lock.yaml`, `postcss.config.mjs`, `eslint.config.mjs`, `tsconfig.json`, `next.config.ts`, `.gitignore`, `.husky/pre-commit`, `.github/workflows/ci.yml`, `README.md`
- Create: `.prettierignore`, `vitest.config.ts`, `playwright.config.ts`, `src/app/globals.css`, `src/app/[locale]/layout.tsx`, `src/app/[locale]/page.tsx`

**Interfaces:**

- Produces: package scripts `dev`, `build`, `start`, `lint`, `format`, `format:check`, `typecheck` (`next typegen && tsc --noEmit`), `test` (`vitest run`), `test:e2e` (`playwright test`), `check:private` (`node scripts/check-private.mjs`), `prepare` (`husky`). Path alias `@/*` to `src/*`. Playwright starts the built app itself on `http://127.0.0.1:3100` with `CONTACT_DRY_RUN=1` and `reuseExistingServer: false` (port 3100 belongs to Playwright alone), and has two projects: `desktop` (1440 x 900) and `mobile` (390 x 844, `hasTouch: true`), Chromium only, tests in `e2e/`.

- [ ] **Step 1: Take a reference scaffold.** Run `pnpm dlx create-next-app@16.5 $S/cna --ts --tailwind --eslint --app --src-dir --use-pnpm --disable-git --yes` and read its `package.json`, `tsconfig.json`, `eslint.config.mjs`, `postcss.config.mjs`. Use them as the shape for the files below; copy no page code.
- [ ] **Step 2: Remove the old app.** `git -C $R rm -r -q src tailwind.config.js tailwind.config.ts public/robots.txt public/projects`.
- [ ] **Step 3: Rewrite `package.json`.** Add `"packageManager": "pnpm@10.28.2"`. Dependencies: `next@~16.5`, `react@^19.3`, `react-dom@^19.3`, `motion`, `gsap`, `lenis`, `nodemailer`, `@vercel/analytics`, `@vercel/speed-insights`. Dev dependencies: `typescript@~6.0`, `@types/node@^22`, `@types/react`, `@types/react-dom`, `tailwindcss@^4.3`, `@tailwindcss/postcss`, `postcss`, `eslint`, `eslint-config-next@~16.5`, `eslint-config-prettier`, `prettier`, `prettier-plugin-tailwindcss`, `vitest`, `@playwright/test`, `@axe-core/playwright`, `image-size`, `husky`, `lint-staged`. Everything else in the old file goes, including `framer-motion`, `@sendgrid/mail`, `next-themes`, `react-icons`, `@types/nodemailer` (Nodemailer 10 ships its types). Keep the `lint-staged` block. Then `pnpm --dir $R install` (runner).
- [ ] **Step 4: Configs.** `eslint.config.mjs`: `eslint-config-next` core-web-vitals and typescript presets plus `eslint-config-prettier`, ignoring `.next`, `design`, `playwright-report`, `test-results`. `postcss.config.mjs`: `@tailwindcss/postcss` only. `tsconfig.json`: from the reference scaffold, `strict` on, alias kept. `.prettierignore`: `design/`, `.claude/`, `docs/superpowers/`, `pnpm-lock.yaml`. `.gitignore`: add `/playwright-report/`, `/test-results/`. `next.config.ts`: empty config for now.
- [ ] **Step 5: Hook and CI.** `.husky/pre-commit` contains one line, `pnpm exec lint-staged` (husky and lint-staged stay because CI checks formatting and many agents commit; the typecheck leaves the hook, the gates run it). `.github/workflows/ci.yml`: triggers `push` and `pull_request` on `main`; one job whose `name` stays exactly `Build and Test` (the `main` ruleset requires that check); Node 22; pnpm from `packageManager`; steps: install with `--frozen-lockfile`, `typecheck`, `lint`, `format:check`, `test`, `build`, `pnpm exec playwright install --with-deps chromium`, `test:e2e`.
- [ ] **Step 6: Minimal app.** `src/app/globals.css` with `@import "tailwindcss";`. `src/app/[locale]/layout.tsx` and `page.tsx` rendering an `<h1>` so the build has a route; Task 2 replaces them.
- [ ] **Step 7: Rewrite `README.md`.** Sections: what the site is (two sentences), stack, commands, where content lives (`src/content`), environment variable names, deployment (push to `main` deploys on Vercel). No emoji, no feature list of the old IDE site.
- [ ] **Step 8: Verify.** Runner: `pnpm --dir $R typecheck`, `lint`, `format:check`, `build` all exit 0. `git -C $R grep -n -i -E "framer-motion|sendgrid|next-themes|tailwind\.config" -- . ":!pnpm-lock.yaml" ":!docs" ":!design"` prints nothing.
- [ ] **Step 9: Commit.** `chore: replace the old app with a Next.js 16.5 scaffold`

### Task 2: Locales, routing, redirects and 404

**Files:**

- Create: `src/i18n/locales.ts`, `src/i18n/locales.test.ts`, `src/i18n/routing.ts`, `src/i18n/routing.test.ts`, `src/i18n/alternates.ts`, `src/i18n/alternates.test.ts`, `src/content/sheets/index.ts`, `src/app/global-not-found.tsx`, `src/app/[locale]/contact/page.tsx`, `src/app/[locale]/work/[slug]/page.tsx`, `e2e/routing.spec.ts`, `scripts/smoke.mjs`, `scripts/check-private.mjs`, `scripts/check-private.test.ts`
- Modify: `next.config.ts`, `src/app/[locale]/layout.tsx`, `src/app/[locale]/page.tsx`

**Interfaces:**

- Produces:

```ts
// src/i18n/locales.ts
export const LOCALES = ['en', 'cs', 'ru'] as const;
export type Locale = (typeof LOCALES)[number];
export type L<T = string> = Readonly<Record<Locale, T>>; // every localized value; a missing locale fails tsc
export const DEFAULT_LOCALE: Locale = 'en';
export const SITE_URL = 'https://vvoloshyn.dev';
export function isLocale(value: string): value is Locale;
export function localePath(locale: Locale, path?: string): string;
export function switchLocalePath(pathname: string, target: Locale): string;
// src/i18n/routing.ts (plain data, imported by next.config.ts through a relative path; Rewrite and Redirect are Next's config types)
export function siteRewrites(): {
  beforeFiles: Rewrite[];
  afterFiles: Rewrite[];
  fallback: Rewrite[];
};
export function siteRedirects(): Redirect[];
// src/i18n/alternates.ts
export function alternatesFor(locale: Locale, path?: string): NonNullable<Metadata['alternates']>;
// src/content/sheets/index.ts
export const SHEET_SLUGS = [
  'be-fit-prg',
  'pulmonology',
  'movecleanmafia',
  'prusa-connect',
  'connect-farm',
  'connect-local',
  'pujdu',
  'elections',
  'live-sports',
] as const;
export type SheetSlug = (typeof SHEET_SLUGS)[number];
```

- `scripts/smoke.mjs <baseUrl> [--vercel] [--production]`: runs a table of rows `{ path, status, location?, contains?, absent? }` without following redirects, prints `PASS` or `FAIL` per row, exits 1 on any FAIL. With `--vercel` each request goes through `vercel curl <url> --cwd $R -s …` so protected previews answer. With `--production` it adds the rows marked production-only. `contains` and `absent` compare case-insensitively (React prints `hrefLang`). Later tasks add rows.
- `scripts/check-private.mjs`: reads `.private/prusa-sources.md` and builds a deny list at run time. Only list lines (`- …`) are read; prose lines are ignored. On a list line a token is a repository entry when it is a slash-separated path (after dropping a leading `~/src/` and a host name) or a bare hyphenated name. Each path entry denies the path, its last two segments (`owner/repo`) and its last segment when that segment is hyphenated. Allow list, never denied: `prusa-connect`, `prusa3d/prusa-connect`, `github.com/prusa3d/prusa-connect`, `design/screens`, `design/prototype/img`. The script scans every tracked file case-insensitively, prints `file:line` and exits 1 on a hit, and prints `skipped` and exits 0 when the private file is absent (CI). The script itself contains no private name.

- [ ] **Step 1: Write the failing unit tests.**

```ts
// locales.test.ts
expect(localePath('en')).toBe('/');
expect(localePath('en', '/work/pujdu')).toBe('/work/pujdu');
expect(localePath('cs')).toBe('/cs');
expect(localePath('ru', '/contact')).toBe('/ru/contact');
expect(switchLocalePath('/work/pujdu', 'cs')).toBe('/cs/work/pujdu');
expect(switchLocalePath('/cs/contact', 'en')).toBe('/contact');
expect(switchLocalePath('/en/work/pujdu', 'ru')).toBe('/ru/work/pujdu');
expect(switchLocalePath('/', 'ru')).toBe('/ru');
expect(switchLocalePath('/ru', 'en')).toBe('/');
expect(isLocale('uk')).toBe(false);
expect(isLocale('EN')).toBe(false);
// routing.test.ts
const r = siteRedirects();
expect(r.every((x) => x.permanent === true)).toBe(true);
expect(r.some((x) => x.source.startsWith('/en/:path'))).toBe(false); // OG image URLs live under /en
expect(r.some((x) => x.source === '/contact')).toBe(false);
expect(r.map((x) => x.source)).toContain('/:locale(cs|ru)/work');
expect(siteRewrites().beforeFiles.map((x) => x.source)).toEqual(['/', '/contact', '/work/:slug']);
// alternates.test.ts
expect(alternatesFor('cs', '/work/be-fit-prg')).toEqual({
  canonical: 'https://vvoloshyn.dev/cs/work/be-fit-prg',
  languages: {
    en: 'https://vvoloshyn.dev/work/be-fit-prg',
    cs: 'https://vvoloshyn.dev/cs/work/be-fit-prg',
    ru: 'https://vvoloshyn.dev/ru/work/be-fit-prg',
    'x-default': 'https://vvoloshyn.dev/work/be-fit-prg',
  },
});
expect(alternatesFor('en').canonical).toBe('https://vvoloshyn.dev/');
// check-private.test.ts, with a temporary directory as the repository
// given .private/prusa-sources.md listing "~/src/example.org/acme/secret-api" and a tracked file containing "acme/secret-api": exit code 1 and the file:line is printed
// given the same list and a tracked file containing only "github.com/prusa3d/prusa-connect": exit code 0
// given a list that also has the prose line "Unredacted screenshots: design/screens/" and a tracked .gitignore containing "/design/screens/": exit code 0
// given a list line "- acme/tool-suite-extra" and a tracked file containing only "tool-suite": exit code 0 (a shorter public name is not a hit)
// given no .private directory: exit code 0 and "skipped"
```

- [ ] **Step 2: Run them.** `pnpm --dir $R test`. Expected: FAIL, modules not found.
- [ ] **Step 3: Implement `locales.ts`, `routing.ts`, `alternates.ts`, `check-private.mjs`.** Rewrites: `/` to `/en`, `/contact` to `/en/contact`, `/work/:slug` to `/en/work/:slug`. Redirects, all `permanent: true`, in this order: `{ source: '/:path*', has: [{ type: 'host', value: 'www.vvoloshyn.dev' }], destination: 'https://vvoloshyn.dev/:path*' }`; `/en` to `/`; `/en/contact` to `/contact`; `/en/work/:slug` to `/work/:slug`; `/projects` to `/#work`; `/experience` to `/#path`; `/work` to `/`; `/:locale(<non-default locales joined by |>)/work` to `/:locale`. `switchLocalePath` strips any leading locale segment, `en` included.
- [ ] **Step 4: Run the unit tests.** Expected: PASS.
- [ ] **Step 5: Write `e2e/routing.spec.ts`** with Playwright's `request` fixture and `maxRedirects: 0`:

| Request                                                                                                                          | Expect                                            |
| -------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| `/`, `/cs`, `/ru`, `/contact`, `/cs/contact`, `/ru/contact`, `/work/<each of 9 slugs>`, `/cs/work/<each>`, `/ru/work/<each>`     | 200                                               |
| `/en`                                                                                                                            | 308, `location` `/`                               |
| `/en/contact`                                                                                                                    | 308, `/contact`                                   |
| `/en/work/be-fit-prg`                                                                                                            | 308, `/work/be-fit-prg`                           |
| `/projects`                                                                                                                      | 308, `/#work`                                     |
| `/experience`                                                                                                                    | 308, `/#path`                                     |
| `/work`                                                                                                                          | 308, `/`                                          |
| `/cs/work`, `/ru/work`                                                                                                           | 308, `/cs`, `/ru`                                 |
| `/cs/`, `/work/be-fit-prg/`                                                                                                      | 308 to the path without the slash                 |
| `/` with header `Host: www.vvoloshyn.dev`                                                                                        | 308, `https://vvoloshyn.dev/`                     |
| `/foo`, `/uk`, `/xx/work/be-fit-prg`, `/work/nope`, `/cs/work/nope`, `/cs/nope`, `/work/vvoloshyn-dev`, `/ru/work/vvoloshyn-dev` | 404 and the body contains `data-page="not-found"` |
| `/favicon.ico`, `/profile.jpg`                                                                                                   | 200                                               |

Also: `<html lang>` is `en`, `cs`, `ru` on `/`, `/cs`, `/ru`; the response for `/` carries `x-content-type-options: nosniff`, `referrer-policy: strict-origin-when-cross-origin`, `x-frame-options: DENY` and `content-security-policy: frame-ancestors 'none'`.

- [ ] **Step 6: Run it.** `pnpm --dir $R build` then `pnpm --dir $R test:e2e`. Expected: FAIL.
- [ ] **Step 7: Implement routes and config.** `next.config.ts`: `rewrites: siteRewrites`, `redirects: siteRedirects` (if the installed config loader cannot import TypeScript from `src/`, move the two functions into `next.config.ts`, export them from there and point `routing.test.ts` at that file), `experimental: { globalNotFound: true }`, `headers()` with the four headers above on `/:path*`. No `script-src` policy: a nonce would force dynamic rendering and the pages must stay static. `[locale]/layout.tsx`: `generateStaticParams` from `LOCALES`, `export const dynamicParams = false`, `<html lang={locale}>`, props typed `LayoutProps<'/[locale]'>`, `await params`. `work/[slug]/page.tsx`: `generateStaticParams` from `SHEET_SLUGS`, `dynamicParams = false`. Pages render a placeholder `<h1>`. `global-not-found.tsx`: a full document with `data-page="not-found"` on `<body>`, importing `globals.css`, with three lines, each with its `lang` attribute and a link to that locale's home: "This sheet is not in the register." / "Open the drawing register"; "Tento list v seznamu výkresů není." / "Otevřít seznam výkresů"; "Такого листа в реестре чертежей нет." / "Открыть реестр чертежей".
- [ ] **Step 8: Run the e2e tests.** Expected: PASS. If a 404 row answers 404 with Next's default body, add `src/app/[locale]/not-found.tsx` rendering the same body and rerun. The build's route table must show `/[locale]`, `/[locale]/contact` and `/[locale]/work/[slug]` as prerendered, none as dynamic.
- [ ] **Step 9: Write `scripts/smoke.mjs`** with the rows of the Step 5 table (the `Host` row is production-only: `https://www.vvoloshyn.dev/` answers 308 to `https://vvoloshyn.dev/`). Start the built app on port 3200 as described in protocol VC, run `node $R/scripts/smoke.mjs http://127.0.0.1:3200`, then stop that server. Expected: no FAIL.
- [ ] **Step 10: Commit.** `feat(routing): add en, cs, ru routes with redirects and 404s`

### Task 3: Tokens, fonts and themes

**Files:**

- Create: `src/app/fonts.ts`, `src/components/shell/ThemeScript.tsx`, `src/components/shell/ThemeToggle.tsx`, `e2e/theme.spec.ts`
- Modify: `src/app/globals.css`, `src/app/[locale]/layout.tsx`, `src/app/global-not-found.tsx`

**Interfaces:**

- Produces: CSS custom properties `--ground --sheet --ink --ink-2 --hair --grid --grid-fine --pencil --pencil-ink --wf --on-pencil --shadow --noise --hdr --ease-pen --ease-out` with the prototype's values (lines 8 to 38); Tailwind theme colours of the same names (`bg-ground`, `text-ink-2`, `border-hair`, …); font variables `--font-display`, `--font-cond`, `--font-text`, `--font-mono`; utilities `disp` (prototype line 62 plus `hyphens: auto; overflow-wrap: anywhere`) and `lab` (line 63); variant `dark:` that matches both `:root[data-theme="dark"]` and the system preference when `data-theme` is not `light`. Theme storage key `vv-theme` with values `light` or `dark`.

- [ ] **Step 1: Write `e2e/theme.spec.ts`.**
  - `colorScheme: 'light'`, empty storage: `body` background is `rgb(238, 241, 240)`; `colorScheme: 'dark'`: `rgb(18, 63, 115)`.
  - Clicking the theme button flips `html[data-theme]`, sets `aria-pressed`, and the choice survives a reload; with `vv-theme=dark` stored and a light system the background is `rgb(18, 63, 115)` at `domcontentloaded` (no flash).
  - With `Storage.prototype.getItem` replaced by a function that throws (init script), the page renders and no `pageerror` fires.
  - On `/ru`, `await document.fonts.load('850 40px ' + family, 'Жщя')` resolves to a non-empty list, where `family` is the first family in the H1's computed `font-family`; the same on `/cs` with `'ěščřž'`. (`fonts.check` would be false while the page shows no such glyph yet.)
- [ ] **Step 2: Run it.** Expected: FAIL.
- [ ] **Step 3: Implement.**
  - `fonts.ts`: `Sofia_Sans_Extra_Condensed` (variable `--font-display`), `Sofia_Sans_Condensed` (`--font-cond`), `Sofia_Sans` (`--font-text`), `Martian_Mono` (`--font-mono`) from `next/font/google`, each with `subsets: ['latin', 'latin-ext', 'cyrillic']`, `display: 'swap'`, variable weight, size-adjusted fallback on. `preload: true` only for display and text. Fallback stacks from prototype lines 14 to 16.
  - Mapping from the prototype: `font-stretch: 62%` at weight 850 becomes `--font-display` at 850; `font-stretch: 70%` (title block heading, line 107) becomes `--font-cond` at 850; `--f-body` becomes `--font-text`; `--f-mono` becomes `--font-mono`.
  - `globals.css`: tokens and both dark blocks verbatim from lines 8 to 38 (without the `--f-*` lines); `@theme inline` mapping; base rules from lines 40 to 60 (ground with the millimetre grid, selection, link underline, `:focus-visible` outline 2 px pencil with 3 px offset); `html { scroll-padding-top: calc(var(--hdr) + 16px) }`.
  - `ThemeScript`: an inline script in `<head>` that reads `vv-theme` inside `try/catch` and sets `data-theme` before first paint (prototype lines 584 to 587). `<html>` gets `suppressHydrationWarning`.
  - `ThemeToggle`: a button labelled "Film / Cyanotype" with `aria-pressed` and the accessible name from prototype line 431, localized; follows system changes while nothing is stored (lines 588 to 598).
- [ ] **Step 4: Run the tests.** Expected: PASS. In the built HTML of `/` count `<link rel="preload" as="font">`: at most 6.
- [ ] **Step 5: Commit.** `feat(ui): add drawing tokens, Sofia Sans fonts and both themes`

### Task 4: Layout shell

**Files:**

- Create: `src/content/site.ts`, `src/content/ui.ts`, `src/components/shell/Header.tsx`, `LangSwitch.tsx`, `Footer.tsx`, `MotionProvider.tsx`, `MotionBanner.tsx`, `e2e/shell.spec.ts`, `e2e/helpers.ts`
- Modify: `src/app/[locale]/layout.tsx`, `src/app/globals.css`

**Interfaces:**

- Consumes: `L`, `Locale`, `localePath`, `switchLocalePath`.
- Produces:

```ts
// src/content/site.ts
export const SITE: {
  name: L;
  email: string;
  github: string;
  linkedin: string;
  city: L;
  revision: '2026-12';
};
export const CONTACT_FORM_ENABLED: boolean; // true; see Task 21
// src/components/shell/MotionProvider.tsx ('use client')
export function useStill(): boolean; // reduced motion requested and not overridden; server snapshot is true
export function useArrivedBySoftNav(): boolean; // false for the first route after a page load, true after any client navigation
export function forceMotion(): void; // sets html[data-motion="force"]
// e2e/helpers.ts
export async function expectNoOverflow(page: Page): Promise<void>; // documentElement.scrollWidth <= clientWidth
```

- CSS variant `still:` meaning `@media (prefers-reduced-motion: reduce)` and `html:not([data-motion="force"])`. Under it a global rule removes every animation and transition (prototype line 408).
- `SITE.name` is `Vyacheslav Voloshyn` for `en` and `cs`, `Вячеслав Волошин` for `ru`. `SITE.email` is the address the old contact page published; read it with `git -C $R show main:src/app/contact/page.tsx`. `github` and `linkedin` are the `sameAs` URLs in `design/seo-plan.md` section 8.

- [ ] **Step 1: Write `e2e/shell.spec.ts`.**
  - On `/cs/work/pujdu` the language switch has three links with `href` `/work/pujdu`, `/cs/work/pujdu`, `/ru/work/pujdu`, matching `hreflang` and `lang`, and `aria-current="true"` on CS.
  - No element matches `a[href^="/en"]` on `/` or `/cs`.
  - With `reducedMotion: 'reduce'` the banner is visible; pressing its button hides it and sets `html[data-motion="force"]`. With `no-preference` the banner is hidden.
  - The first Tab stop is a "Skip to content" link targeting `#main`.
  - `expectNoOverflow` on `/`, `/cs`, `/ru` in both Playwright projects, and at a 360 x 740 viewport.
- [ ] **Step 2: Run it.** Expected: FAIL.
- [ ] **Step 3: Implement.**
  - `Header` (markup lines 421 to 435, CSS lines 75 to 93, mobile lines 273 to 274): mark `VV` with "SHEET SET · PRAGUE", index `A-01 Work`, `A-02 Path`, `A-03 Contact` linking to `localePath(locale)` plus `#work`, `#path`, `#contact`, then `LangSwitch` and `ThemeToggle`. Sets `--hdr` from its height.
  - `LangSwitch` (client): `usePathname()` through `switchLocalePath`.
  - `Footer` (markup line 500, CSS line 170): `© <build year> <SITE.name>`, "Sheet set rev. 2026-12", "Drawn in Prague" (spec 5.5), GitHub and LinkedIn links.
  - `MotionBanner`: server-rendered markup (lines 414 to 419, CSS lines 66 to 72), hidden by default and shown only by the `still` condition in CSS, so nothing is inserted after load. English copy: "Reduce motion is on in your system, so the drawings are shown finished: no revisions, no layers pulling apart." Button: "Show motion anyway". Russian from prototype lines 416 to 417 without the sentence about the prototype. Czech written to match.
  - `ui.ts`: every shell string as `L`, all three locales.
  - Layout: skip link, header, `<main id="main">`, footer, banner. `<Analytics />` and `<SpeedInsights />` are mounted only when `process.env.VERCEL` is set, so a local production server requests no `/_vercel/` script and logs no console error.
- [ ] **Step 4: Run the tests.** Expected: PASS.
- [ ] **Step 5: VC** for the header and footer on home, both viewports, both themes.
- [ ] **Step 6: Commit.** `feat(ui): add header, language switch, footer and motion banner`

**Phase 1 gate:** PG. Before its step 4, run `vercel link --yes --project vvoloshyn-dev --cwd $R` (creates the git-ignored `.vercel/`) and open the draft PR.

---

## Phase 2: Content

Copy is written in English first; Czech and Russian are written in the same task as native copy from the same facts, never sentence by sentence. Each writing task ends with step 1 of CR; Task 10 is steps 2 to 4. Every sheet has a fact ledger `.private/facts/<slug>.md` (git-ignored) listing each claim and the file or URL where it was seen.

### Task 5: Content model and validation

**Files:**

- Create: `src/content/types.ts`, `src/content/validate.ts`, `src/content/validate.test.ts`, `src/i18n/format.ts`, `src/i18n/format.test.ts`, `public/work/*.webp` (copies of the 19 files in `design/prototype/img/`)
- Modify: `src/content/sheets/index.ts`

**Interfaces:**

- Consumes: `L`, `Locale`, `SheetSlug`.
- Produces:

```ts
// src/content/types.ts
export type Img = { src: `/work/${string}.webp`; width: number; height: number; alt: L };
export type LayerKey = 'data' | 'api' | 'interface' | 'production';
export type Layer = { parts: string | L; does: L }; // parts: technology names, or function words (L) when the sheet has no stack
export type Part = { x: number; y: number; dx: number; dy: number; name: L; does: L }; // percentages, as the prototype's `parts` tuples
export type SheetLayout =
  | { kind: 'exploded'; layers: Record<LayerKey, Layer> }
  | { kind: 'elevations'; desktop: Img; phone: Img; detail: readonly [number, number] }
  | { kind: 'assembly'; image: Img; parts: readonly Part[] };
export type Entity = {
  type: 'WebApplication' | 'WebSite' | 'CreativeWork';
  url?: string;
  creator: 'person' | 'prusa' | 'economia';
  inLanguage?: readonly string[];
  applicationCategory?: string;
};
export type Sheet = {
  no: `A-01.${number}`;
  slug: SheetSlug;
  tpl: 'site' | 'app' | 'list';
  title: L;
  kind: L;
  context: L;
  role: L;
  registerStack: string | L; // register column; L of function words when stack is null
  stack: readonly string[] | null; // null: no technology name anywhere on the sheet (spec 5.10)
  live: { href: string; label: string } | null;
  status: { kind: 'production' } | { kind: 'superseded'; since: `${number}-${number}`; note: L };
  period: { from: `${number}-${number}`; to: `${number}-${number}` | null } | null; // null: no verifiable source
  hero: Img;
  lede: L;
  features: L<readonly string[]>;
  technicalNote: L<readonly string[]> | null;
  notes: L<readonly string[]>;
  layout: SheetLayout;
  entity: Entity;
  meta: { title: L; description: L; ogAlt: L };
  updatedAt: `${number}-${number}-${number}`;
};
// src/content/sheets/index.ts
export const SHEETS: readonly Sheet[]; // in SHEET_SLUGS order
export function getSheet(slug: SheetSlug): Sheet;
// src/content/validate.ts
export type Issue = { where: string; locale?: Locale; rule: string };
export function validateSheet(sheet: Sheet, index: number): Issue[];
export function validateContent(): Issue[]; // every sheet plus home, path, contact, ui
export const GENERIC_TECH_TERMS: readonly string[];
// src/i18n/format.ts
export function plural(
  locale: Locale,
  n: number,
  forms: { one?: string; few?: string; many?: string; other: string }
): string;
export function formatMonths(locale: Locale, n: number): string; // "13 mo", "13 měs.", "13 мес."
```

Rules `validateSheet` enforces (rule ids in parentheses):

- `no` equals `A-01.` plus position, slug equals `SHEET_SLUGS[index]` (`number`).
- `features` has 3 to 6 items and the same count in every locale; `technicalNote` and `notes` have the same count in every locale (`parity`).
- `meta.description` is 110 to 165 characters and `meta.title` at most 60, per locale (`meta-length`).
- No U+2014 in `en` or `cs` strings (`dash`).
- No self-offer wording in any string (`self-offer`): en "hire me", "open to work", "freelance", "available for hire", "available for work"; cs "na volné noze", "volné kapacity", "nabízím"; ru "фриланс", "ищу работу", "открыт к предложениям". The strings of `HOME`, `CONTACT`, `UI` and their metadata (not sheet strings: one sheet's kind is "Services") also may not contain: "services", "pricing", "služby", "ceník", "услуги", "цены", "Remote, Worldwide", "project in mind". All matching is on whole words or whole phrases, case-insensitive.
- `stack === null` requires `registerStack` and every `layers[*].parts` to be `L`, and no string of the sheet may contain a term from `GENERIC_TECH_TERMS` as a whole word (`tech-name`). That list holds at least 40 widely used language, framework, database, broker and cloud names. It is a general vocabulary list; nothing in it may be taken from a private source.
- `status.kind === 'superseded'` requires `live === null` (`superseded`).
- Every `Img`: the file exists under `public/`, its real size (read with `image-size`) equals `width` and `height`, `alt` is non-empty in every locale and differs between the images of one sheet (`image`).
- Assembly: 3 to 7 parts, coordinates within 0 to 100 (`parts`).

- [ ] **Step 1: Write `validate.test.ts` with fixture sheets** (one valid fixture, mutated per test): `accepts a complete sheet` (no issues); `flags a sheet whose number does not follow its position` (`number`); `flags a locale with a different feature count` (`parity`, locale `ru`); `flags a technology name on a sheet without a stack` (feature "Built with React" gives `tech-name`); `flags self-offer wording in any locale` (ru "фриланс" gives `self-offer`); `flags an image whose declared size differs from the file` (`image`); `flags a live link on a superseded sheet` (`superseded`). And `format.test.ts`: `plural('ru', n, { one: 'символ', few: 'символа', many: 'символов', other: 'символа' })` gives `символ`, `символа`, `символов`, `символ` for 1, 2, 5, 21; `plural('cs', n, { one: 'znak', few: 'znaky', other: 'znaků' })` gives `znak`, `znaky`, `znaků` for 1, 2, 5; `plural('en', 1, { one: 'char', other: 'chars' })` gives `char`.
- [ ] **Step 2: Run.** `pnpm --dir $R test`. Expected: FAIL.
- [ ] **Step 3: Implement** `types.ts`, `validate.ts`, `format.ts`. In `index.ts` add `const BY_SLUG = { … } satisfies Partial<Record<SheetSlug, Sheet>>` (empty for now) and derive `SHEETS` from `SHEET_SLUGS`. Copy the 19 WebP files to `public/work/` under the same names.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit.** `feat(content): add the typed sheet model and its validation`

### Task 6: Client sheets (be-fit-prg, pulmonology, movecleanmafia)

**Files:**

- Create: `src/content/sheets/be-fit-prg.ts`, `pulmonology.ts`, `movecleanmafia.ts`, `src/content/content.test.ts`
- Modify: `src/content/sheets/index.ts`

**Interfaces:**

- Consumes: `Sheet` and the rules of Task 5.
- Produces: three registered sheets; `content.test.ts` with `expect(validateContent()).toEqual([])`.

Fixed values: number, title, kind, context, role and layout from the spec 5.2 table. Structural data from the prototype objects at lines 516, 521 and 526: `tpl`, hero image, `layers` for be-fit-prg, `desk`, `mob` and `detail` for the two elevation sheets, live URLs. Images: `befit-desk` (hero), `pulmo-desk` (hero), `pulmo-desk-full`, `pulmo-mob`, `mcm-desk` (hero), `mcm-desk-full`, `mcm-mob`. Stack: a selection from spec Appendix A, rechecked against each repository's manifest. Entity: be-fit-prg `WebApplication`, url `https://be-fit-prg.cz`, creator `person`, `inLanguage: ['ru', 'cs']`, category `BusinessApplication`; pulmonology and movecleanmafia `WebSite` with their domains, creator `person`. Metadata: titles and the be-fit-prg descriptions from `design/seo-plan.md` section 6; the missing ones in the same shape. The movecleanmafia text describes what was built (the site, the order flow, the languages), never the moving service as an offer.

- [ ] **Step 1: Read the sources.** The three repositories named in spec Appendix A: README, manifests, route and feature folders, message files. Period: `from` is the month of `git -C <repo> log --reverse --format=%cs | head -1`; `to` is `null` when the latest commit is less than 60 days old, else its month. Write the ledger files.
- [ ] **Step 2: Write the three modules in English**: lede, 3 to 6 features, a technical note of 2 to 4 paragraphs on the hardest part the repository shows (for be-fit-prg the reminder and calendar-invite flow), general notes, alt texts that say what the screenshot shows, metadata. Technology names only; no file layout, schema or endpoint lists (spec 5.2).
- [ ] **Step 3: Write Czech and Russian** for every field. Use the vocabulary hints in `design/seo-plan.md` section 7 where they describe the real work.
- [ ] **Step 4: CR step 1** on all three locales.
- [ ] **Step 5: Register and run.** Add the modules to `BY_SLUG`; `pnpm --dir $R test`. Expected: PASS.
- [ ] **Step 6: Commit.** `feat(content): add the three client sheets in en, cs and ru`

### Task 7: Prusa sheets (prusa-connect, connect-farm, connect-local)

**Files:**

- Create: `src/content/sheets/prusa-connect.ts`, `connect-farm.ts`, `connect-local.ts`
- Modify: `src/content/sheets/index.ts`

**Interfaces:**

- Consumes: as Task 6. Produces: three registered sheets.

Fixed values: spec 5.2 rows; prototype objects at lines 531, 536 and 542 (`tpl`, images, `layers` for prusa-connect, `parts` for the two assembly sheets). Images: `connect-printers` (hero), `farm-dashboard` (hero), `farm-dashboard-full`, `local-dashboard` (hero), `local-dashboard-full`. `period` is `{ from: '2025-06', to: null }` on all three: the owner's time at Prusa Research from spec 5.3; no product launch date is claimed. Entity: all three `WebApplication`, creator `prusa`; prusa-connect url `https://connect.prusa3d.com`, category `UtilitiesApplication`; connect-local url `https://github.com/prusa3d/prusa-connect`.

- [ ] **Step 1: prusa-connect and connect-farm.** `stack: null`; `registerStack` and all layer `parts` are function words as in the prototype ("Cloud · API · Web app"). Read the sources listed in `$R/.private/prusa-sources.md` only to understand the products. Write only what a user of the launched product sees, in plain words. Every feature sentence must also be confirmable on a public Prusa page or on one of the cleared screenshots; the ledger cites that public page or screenshot. A sentence that only a private source supports is cut. Keep the note that names on the screens are blurred. No technical note that describes how it is built; the technical note for these two sheets describes the problem from the user's side or is `null`.
- [ ] **Step 2: Connect Farm live link.** Search public Prusa pages for a page about Connect Farm. Use it only if it is on `prusa3d.com` or a subdomain, answers 200 and names the product in its title. Otherwise `live` is `{ href: 'https://connect.prusa3d.com', label: 'connect.prusa3d.com' }`. `entity.url` is the same value. Record the choice for Task 27.
- [ ] **Step 3: connect-local.** Fetch the public repository only: `gh repo clone prusa3d/prusa-connect $S/src/prusa-connect-public -- --depth 1`. Never read a private mirror or a local clone of one for this sheet. Stack and features come from that checkout and recheck spec Appendix A. Live link `https://github.com/prusa3d/prusa-connect`.
- [ ] **Step 4: Czech and Russian, then CR step 1.**
- [ ] **Step 5: Register and run.** `pnpm --dir $R test` and `pnpm --dir $R check:private`. Expected: PASS, exit 0.
- [ ] **Step 6: Private review.** A `reviewer` reads the dependency manifests of the private sources locally and confirms that no technology, library, service, codename or repository name from them appears in `prusa-connect.ts` or `connect-farm.ts` in any locale, and that `connect-local.ts` names nothing absent from the public repository. Findings go to the coordinator in chat only, never into a tracked file.
- [ ] **Step 7: Commit.** `feat(content): add the Prusa sheets in en, cs and ru`

### Task 8: Economia sheets and Path

**Files:**

- Create: `src/content/sheets/pujdu.ts`, `elections.ts`, `live-sports.ts`, `src/content/path.ts`, `src/content/path.test.ts`
- Modify: `src/content/sheets/index.ts`, `src/content/content.test.ts`, `src/content/validate.ts`

**Interfaces:**

- Produces:

```ts
// src/content/path.ts
export type PathEntry = {
  id: 'jumpshot' | 'cool-credit' | 'economia' | 'prusa';
  company: string;
  position: L;
  line: L;
  from: `${number}-${number}`;
  to: `${number}-${number}` | null;
  publications?: readonly string[];
  work?: readonly { label: L; slug?: SheetSlug }[];
};
export const PATH: readonly PathEntry[];
export function monthsBetween(from: string, to: string): number;
```

Sources, and nothing else: the two live aktualne.cz pages (URLs in the prototype at lines 553 and 559), the old site's texts (`git -C $R show main:src/components/projects/constants.ts` and `main:src/components/sections/constants.ts`), the cleared screenshots `pujdu`, `elections`, `elections-full`, `sport`. Describe what is visible and the role label. No numbers, outcomes, dates or features the sources do not show. `technicalNote: null` and `period: null` on all three.

- pujdu: context "Economia", role "React · TypeScript at Economia" (spec 5.2; the prototype object differs), exploded layout with the layers of line 548's object, `live: null`, `status: { kind: 'superseded', since: '2026-12', note }` where the note says pujdu.cz redirects to centrum.cz, checked 2026-12-04 (the only verifiable date, from `design/seo-audit.md` 5.2). Entity `WebApplication`, no url, creator `economia`.
- elections: titles "Elections 2021", "Volby 2021", "Выборы 2021"; assembly with the parts of line 553's object; live link the zpravy.aktualne.cz URL; entity `CreativeWork`, that url, `inLanguage: ['cs']`, creator `economia`. The copy describes the infographic on the linked page and the role. It does not say when the owner worked on it and does not place him at the 2021 election night: spec 5.3 has him joining Economia in 2022-03. This goes on the owner list in Task 27.
- live-sports: titles as `design/seo-plan.md` section 6; exploded with the layers of line 559's object; live link the sport.aktualne.cz URL; entity `CreativeWork`, creator `economia`.
- Stack on all three: the names the old site published for that project.
- `PATH` from spec 5.3: Jumpshot, data analyst, 2019-06 to 2020-07; Cool Credit, PHP / React developer, 2020-07 to 2022-03; Economia, React + TypeScript developer, 2022-03 to 2025-06, publications Aktuálně.cz and Hospodářské noviny, work lines election night (`elections`), live sport (`live-sports`), comments (Discussions), Centrum Výběr, Pujdu.cz (`pujdu`); Prusa Research, fullstack developer, 2025-06 to `null`, work lines Prusa Connect, Connect Farm, Connect Local with their slugs. One-line descriptions from prototype lines 459 to 462; the Prusa line names no technology.

- [ ] **Step 1: Write `path.test.ts`.** `monthsBetween('2019-06', '2020-07') === 13`, `('2020-07', '2022-03') === 20`, `('2022-03', '2025-06') === 39`, `('2025-06', '2026-12') === 18`; every `PATH[i].from` equals `PATH[i - 1].to`; only the last entry has `to === null`. In `content.test.ts` add `registers the nine sheets in spec order`: `SHEETS.map((s) => s.slug)` equals `[...SHEET_SLUGS]` and `SHEETS.map((s) => s.no)` equals `A-01.1` to `A-01.9`.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Write the three modules and `path.ts`** in English, then Czech and Russian. Extend `validateContent` to `PATH` strings. Change `Partial<Record<SheetSlug, Sheet>>` to `Record<SheetSlug, Sheet>` so a missing sheet fails `tsc`.
- [ ] **Step 4: CR step 1; run.** `pnpm --dir $R test` and `pnpm --dir $R typecheck`. Expected: PASS.
- [ ] **Step 5: Commit.** `feat(content): add the Economia sheets and the Path in en, cs and ru`

### Task 9: Home, Contact, interface strings and page metadata

**Files:**

- Create: `src/content/home.ts`, `src/content/contact.ts`, `src/contact/types.ts`
- Modify: `src/content/ui.ts`, `src/content/site.ts`, `src/content/validate.ts`

**Interfaces:**

- Produces: `HOME`, `CONTACT`, `UI` objects whose leaves are `L`; `CONTENT_UPDATED_AT` in `site.ts` (the date this task is committed); `CONTACT.errors: Record<ContactErrorCode, L>`; `CONTACT.topics: Record<TopicId, { title: L; line: L }>`; and the contact identifiers, which the copy is keyed by and Task 19 builds on:

```ts
// src/contact/types.ts
export const TOPIC_IDS = ['websites', 'booking', 'dashboards', 'sheet', 'other'] as const;
export type TopicId = (typeof TOPIC_IDS)[number];
export type ContactField = 'name' | 'email' | 'message' | 'link';
export type ContactErrorCode =
  | 'name_required'
  | 'name_long'
  | 'email_required'
  | 'email_invalid'
  | 'message_short'
  | 'message_long'
  | 'link_invalid';
```

- [ ] **Step 1: `home.ts`.** H1 per locale from `design/fonts/specimen.html` (`COPY.*.h1`): "Vyacheslav Voloshyn / built & shipped", "Vyacheslav Voloshyn / navrženo a spuštěno", "Вячеслав Волошин / спроектировано и запущено". Chain labels Data, Idea, Interface, Production (prototype lines 442 to 444). Lede from line 445. Title block and register column labels from lines 447 to 453. Path heading "Path" with the line "Drawn to scale in months." (no year count, it would go stale). Metadata: the home title and description rows of `design/seo-plan.md` section 6 for `en`, `cs`, `ru`.
- [ ] **Step 2: `contact.ts`.** Heading and intro per locale from the specimen (`h2`, first two sentences of `body`). Topics: the five titles and lines of prototype lines 472 to 476, English verbatim. Field labels, counter, submit, hint ("Cmd Enter or Ctrl Enter sends."), stamp texts and the three error groups from lines 479 to 497 and 927 to 938. New strings: "Sending", "Not chosen", rate-limited ("Too many messages from this address. Try again in {minutes} min."), failed ("The message was not sent. Write to {email} instead."), title block labels (From, Topic, Length, Reply in, Drawn by, Reply to, Profiles). Metadata for `/contact`: title "Contact"; a description of 110 to 165 characters that names the owner, Prague and what to write about.
- [ ] **Step 3: `ui.ts`.** All sheet labels: Sheet, Context, Role, Period, Stack, Live, Revisions, "A · Sketch", "B · Wireframe", "C · Production", "REV A · SKETCH", "REV B · WIREFRAME", "REV C · IN PRODUCTION", "SUPERSEDED", "Redraw the sheet", "What was built", "Technical note", "General notes", the three layout headings with their one-line descriptions (prototype lines 697, 714, 731), layer names, "Item / Part / What it does", view and detail captions, "← Drawing register", pager labels, skip link. Czech and Russian for each.
- [ ] **Step 4: Extend `validateContent`** to `HOME`, `CONTACT`, `UI`, `SITE` with the page-scope word list of Task 5. CR step 1. `pnpm --dir $R test`. Expected: PASS.
- [ ] **Step 5: Commit.** `feat(content): add home, contact and interface copy in en, cs and ru`

### Task 10: Independent copy review

**Files:**

- Modify: any file under `src/content/`

- [ ] **Step 1: Three reviewers in parallel, one per locale** (CR steps 2 and 3). Each receives every string of its locale from `src/content/**`, the two skills, spec sections 2 and 5.8, and the ledgers. None of them wrote any of the copy.
- [ ] **Step 2: Apply the findings** (builder), rerun `pnpm --dir $R test`, and have the same reviewer recheck only the changed strings (CR step 4).
- [ ] **Step 3: Commit.** `fix(content): apply the copy review in en, cs and ru`

**Phase 2 gate:** PG, plus: nine ledger files exist under `.private/facts/`; the Task 7 private review reported no finding.

---

## Phase 3: Layouts and motion

The prototype is the reference. Each task names the prototype lines it ports and ends with VC. Server HTML always holds the finished drawing; an effect starts only after `useStill()` returns false on the client. Library per effect is decided here so builders do not choose: CSS for the home intro, the Path chain and hover states; a GSAP timeline for the sheet revisions; motion for scroll progress, the preview sheet and the stamp; React `ViewTransition` for register to sheet; Lenis for smooth scroll on pointer devices.

### Task 11: Home hero and register

**Files:**

- Create: `src/components/home/Hero.tsx`, `Register.tsx`, `RegisterPreview.tsx`, `e2e/home.spec.ts`
- Modify: `src/app/[locale]/page.tsx`

**Interfaces:**

- Consumes: `HOME`, `SHEETS`, `localePath`, `useStill`.
- Produces: home page with `<ol id="work">`, and empty `<section id="path">`, `<section id="contact">` that Tasks 17 and 21 fill. Each register row is a link with `data-sheet="<no>"`.

- [ ] **Step 1: Write `e2e/home.spec.ts`.** Nine rows in spec order with `href` `/work/<slug>` on `/` and `/cs/work/<slug>` on `/cs`; each row's text contains number, title and kind; the H1 contains `SITE.name` for the locale; at `domcontentloaded` the H1 has `opacity` 1 and `clip-path` `none`; in a context with `javaScriptEnabled: false` the H1 and nine rows are visible; `expectNoOverflow` on `/`, `/cs`, `/ru` in both projects and at 360 x 740; on the `mobile` project no preview sheet element is visible after tapping a row.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement.** Markup lines 439 to 453 and 604 to 613, CSS lines 95 to 128, breakpoints lines 265 to 266 and 275 to 279. Display sizes are one set for all locales: start from the prototype's `clamp()` values and lower the maximum until the Russian H1 and the longest Russian row title fit at 360 px and 1440 px (spec 5.5). The H1 is painted in its final state and takes no part in the intro (it is the LCP element); chain, lede, title block and rows keep the `wipe`, `grow` and `fade` keyframes with the prototype's delays. Title block: "Drawing register", SHEETS `09` (from `SHEETS.length`), REV `2026-12`, SCALE `1 : 1`, DRAWN `V. Voloshyn`. Rev cell: "Rev C" with the tick; the superseded sheet shows the localized "Superseded" in `--ink-2`. `RegisterPreview` (client, only with `(pointer: fine)` and width 900 px or more): the 340 px preview sheet of lines 130 to 134 following the pointer with the easing of lines 974 to 986, as a motion spring; `aria-hidden`.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: VC** home top and register: both viewports, both themes; one desktop pair with a row hovered.
- [ ] **Step 6: Commit.** `feat(home): add the hero and the drawing register`

**Fallback:** ship without `RegisterPreview`.

### Task 12: Sheet page at rest

**Files:**

- Create: `src/components/sheet/SheetFrame.tsx`, `TitleBlock.tsx`, `Notes.tsx`, `Pager.tsx`, `drawing.ts`, `drawing.test.ts`, `e2e/sheet.spec.ts`
- Modify: `src/app/[locale]/work/[slug]/page.tsx`

**Interfaces:**

- Consumes: `getSheet`, `SHEETS`, `UI`, `localePath`.
- Produces: the sheet page in server HTML with the layout section rendered as plain lists (layers, or images with captions, or the parts table); Tasks 14 to 16 replace each branch. `drawing.ts`:

```ts
export type Box = {
  kind: 'nav' | 'text' | 'btn' | 'media' | 'row';
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
};
export function wireBoxes(tpl: Sheet['tpl']): Box[]; // prototype TPL, lines 637 to 643
export function sketchSegments(tpl: Sheet['tpl']): { d: string; construction: boolean }[]; // lines 644 to 655
```

- [ ] **Step 1: Write the tests.** `drawing.test.ts`: `wireBoxes('site').length === 7`, `('app').length === 10`, `('list').length === 9`; every box lies inside the 160 x 100 view box. `e2e/sheet.spec.ts`: for each slug the H1 equals the title and the features list has the content's count; with JavaScript disabled the H1, lede, features and general notes are visible; exactly one `link[rel="preload"][as="image"]`; pager links answer 200 and the first sheet's "previous" is the ninth; on `/work/prusa-connect` and `/work/connect-farm` the text inside `<main>` contains no term of `GENERIC_TECH_TERMS` as a whole word (the footer names GitHub); `/work/pujdu` shows the superseded stamp and no live link; heading levels never skip; `expectNoOverflow` on one sheet per layout in three locales.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement.** Markup lines 737 to 767, CSS lines 173 to 209 and 240 to 245, notes lines 298 to 303, breakpoints lines 267 to 270, 285 to 286 and 295. Order: crumbs (link to `localePath(locale)#work`; "A-01.n / A-01.9 · layout"), H1, sheet figure (header, canvas with the hero through `next/image` with `preload`, foot with the lede and the title block: Sheet, Context, Role, Period and Stack when present, Live, Revisions), "What was built" (h2, features), layout section, technical note when present, general notes, a link back to `#path`, pager. Superseded sheet: stamp "SUPERSEDED · 2026-12" on the canvas and the status note in the title block.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: VC** the top of `/work/be-fit-prg` down to the title block.
- [ ] **Step 6: Commit.** `feat(sheet): render the project sheet at rest`

### Task 13: Sheet revisions (Rev A, B, C)

**Files:**

- Create: `src/components/sheet/RevisionCanvas.tsx`, `RevisionCanvas.module.css`
- Modify: `src/components/sheet/SheetFrame.tsx`, `e2e/sheet.spec.ts`

**Interfaces:**

- Consumes: `sketchSegments`, `wireBoxes`, `useStill`, `useArrivedBySoftNav`.
- Produces: `<RevisionCanvas sheet locale />` owning `data-rev` on the sheet figure.

- [ ] **Step 1: Add to `e2e/sheet.spec.ts`.** Direct load: `data-rev` is `c` at load and 3 s later, and the screenshot's opacity is 1 on every 200 ms sample. Pressing "Redraw the sheet": `data-rev` reads `a`, then `b`, then `c` within 4 s. Arriving by clicking a register row: `data-rev` is `a` within 500 ms. With `reducedMotion: 'reduce'`: the Redraw button is hidden and `data-rev` stays `c`.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement.** CSS lines 180 to 196 and 204 to 208, logic lines 768 to 785. Server HTML is Rev C with the sketch and wireframe SVGs present and hidden. The sequence is one GSAP timeline, `gsap` imported dynamically on first play: sketch strokes draw for 0.75 s each with a 26 ms stagger; at 1.5 s the sketch drops to opacity .32 and the wireframe wipes in over 1 s; at 2.7 s the screenshot fades in over 0.7 s while its filter (`grayscale(1) contrast(2.2) brightness(1.35) blur(5px)`) clears over 1.6 s. The rev tag and the three chips follow. It plays after a soft navigation and on Redraw. A direct load stays at Rev C: the LCP image is never hidden after first paint and crawlers see the finished sheet.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: VC** three app captures (A, B, C) against the prototype's, desktop, both themes.
- [ ] **Step 6: Commit.** `feat(sheet): draw the sheet in revisions A, B and C`

**Fallback:** keep Rev C only and remove the Redraw button.

### Task 14: Exploded view

**Files:**

- Create: `src/components/sheet/ExplodedView.tsx`, `ExplodedScene.tsx`, `Exploded.module.css`
- Modify: `src/app/[locale]/work/[slug]/page.tsx`, `e2e/sheet.spec.ts`

**Interfaces:**

- Consumes: `layout.kind === 'exploded'`, `wireBoxes`, `useStill`.

- [ ] **Step 1: Add tests** for `/work/be-fit-prg`, desktop project: scrolled to the section's start `--k` on the scene is below 0.1; scrolled to its end `--k` is above 0.95; the "LAYER GAP" readout matches `/LAYER GAP \d+\.\d MM/`. With reduced motion: `--k` is 1 without scrolling and the section is lower than 1.5 viewports. With JavaScript disabled: four labels with name, parts and description are visible.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement.** Markup lines 686 to 703, CSS lines 211 to 239, mobile lines 287 to 294, resting state lines 409 to 411, logic lines 823 to 857. Server HTML: heading, description, notes, the four labels (Production first) and the role dimension; at rest the layers are fully apart, the section has natural height and nothing is sticky. With motion: section 250vh (200vh up to 760 px) with a sticky inner; progress `p = clamp((hdr - top) / (height - (innerHeight - hdr)), 0, 1)`, `k = 1 - (1 - p)^3`; `--gap: calc(.4cqw + var(--k) * 7.6cqw)` (`.6cqw` and `11cqw` up to 760 px); plates in `rotateX(58deg) rotateZ(-42deg)`; readout = plate gap in px x 0.2646 / sin 58°; leaders, label positions (at least 92 px apart) and the role dimension as in lines 835 to 852. Progress from motion `useScroll`, one layout function per animation frame. Plates: data and api hatched, interface from `wireBoxes`, production the hero image with the pencil border. No pin spacer: `position: sticky` only.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: VC** at `k = 0` and `k = 1`, both viewports, both themes.
- [ ] **Step 6: Commit.** `feat(sheet): add the exploded view layout`

**Fallback:** the resting state for everyone.

### Task 15: Elevations

**Files:**

- Create: `src/components/sheet/Elevations.tsx`, `Elevations.module.css`
- Modify: `src/app/[locale]/work/[slug]/page.tsx`, `e2e/sheet.spec.ts`

- [ ] **Step 1: Add tests** for `/work/pulmonology`: the scale in both captions ("1 : n.n") differs by at most 0.1; moving the pointer across view A changes the loupe's `background-position`; with view A focused, ArrowRight moves the marker; on the `mobile` project a tap on view A moves the marker and the page still scrolls vertically over it.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement.** Markup lines 706 to 718, CSS lines 307 to 330 and 401 to 403, logic lines 788 to 812. Views A (1440 x 900) and B (390 x 844) at one scale: the phone box is 390/1440 of view A's rendered width (at least 150 px up to 760 px), set in CSS so it holds without JavaScript; captions get the computed scale. Dimension lines carry 1440, 900, 390, 844. Detail C: marker on view A, loupe 260 px (200 px up to 760 px) at 2 : 1, starting at `layout.detail`, following the pointer; view A is focusable with a label and arrow keys move the marker by 2 percent; on touch it moves on tap, with no `touch-action` lock.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: VC** `/work/pulmonology`, both viewports, both themes.
- [ ] **Step 6: Commit.** `feat(sheet): add the elevations layout`

**Fallback:** both views and the dimensions without the movable detail.

### Task 16: Assembly

**Files:**

- Create: `src/components/sheet/Assembly.tsx`, `Assembly.module.css`
- Modify: `src/app/[locale]/work/[slug]/page.tsx`, `e2e/sheet.spec.ts`

- [ ] **Step 1: Add tests** for `/work/connect-local`: the parts table has as many rows as `layout.parts`; hovering balloon 2 marks balloon 2, its leader and row 2 as on, and leaving clears it; Tab reaches each balloon and focus marks the same three; with JavaScript disabled the table is visible.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement.** Markup lines 721 to 735, CSS lines 332 to 351, 395 and 404, logic lines 815 to 820. Figure in the image's aspect ratio; leaders in an SVG with view box `0 0 100 100` and non-scaling strokes; a dot at (`x`, `y`) and a numbered balloon at (`x + dx`, `y + dy`); balloons are buttons with `aria-describedby` pointing at their table row; hover or focus on a balloon or a row lights balloon, leader and row.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: VC** `/work/connect-local` and `/work/elections`, both viewports, both themes.
- [ ] **Step 6: Commit.** `feat(sheet): add the assembly layout with balloons and parts list`

### Task 17: Path dimension chain

**Files:**

- Create: `src/components/home/PathChain.tsx`, `PathChain.module.css`
- Modify: `src/app/[locale]/page.tsx`, `e2e/home.spec.ts`

**Interfaces:**

- Consumes: `PATH`, `monthsBetween`, `formatMonths`, `localePath`.

- [ ] **Step 1: Add tests.** Four entries with the company names in order; the first and third grid tracks are in the ratio 13 : 39 within 2 percent at desktop width; six links to sheets (`elections`, `live-sports`, `pujdu`, `prusa-connect`, `connect-farm`, `connect-local`) with locale-correct `href`; with JavaScript disabled all four entries are visible; with reduced motion the dimension lines have no transform.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement.** Markup lines 456 to 465, CSS lines 143 to 157, mobile lines 280 to 283, year ticks lines 617 to 620. Server component. Grid tracks are the months per entry; the open entry runs to the build month. Per entry: dimension label (`formatMonths`, the last with an arrow), company as the headline, position, line, `from → to`; Economia also lists its publications and work lines; work lines with a slug are links. Year ticks at `((year - 2019) * 12 - 5) / total` for each January from 2020. Drawing on scroll in CSS only, inside `@supports (animation-timeline: view())`: each dimension line scales from 0 on the X axis from the left as the section enters (`animation-range: entry 10% cover 40%`). Text is never hidden. Without support and under `still` the chain is drawn.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: VC** the Path section, both viewports, both themes.
- [ ] **Step 6: Commit.** `feat(home): add the Path as a dimension chain to scale`

### Task 18: View transitions, crosshair and smooth scroll

**Files:**

- Create: `src/components/shell/Crosshair.tsx`, `Crosshair.module.css`, `src/components/shell/SmoothScroll.tsx`, `e2e/motion.spec.ts`
- Modify: `src/components/home/Register.tsx`, `src/components/sheet/SheetFrame.tsx`, `src/app/[locale]/layout.tsx`, `src/app/globals.css`

Three independent parts, one commit each, each removable on its own.

- [ ] **Step 1: Write `e2e/motion.spec.ts`.** Desktop: after a mouse move `html` has class `xh-on` and the readout matches `/X \d{3}\.\d · Y \d{3}\.\d MM/`; over a register row the readout ends with that row's sheet number. Mobile project: the crosshair is not rendered and `html` has no `lenis` class. Reduced motion: no `lenis` class. Clicking a register row lands on the sheet with the H1 visible, with and without reduced motion. Desktop: clicking the header link to `#path` leaves the section's top within 80 px below the header; `End` and `PageDown` keys scroll; the Task 14 progress test still passes; the browser's Back restores the scroll position within 50 px.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: View transitions.** `import { ViewTransition } from 'react'`; wrap the register row title and the sheet H1 in `<ViewTransition name={'sheet-title-' + slug} share="sheet-title" default="none">`. CSS from lines 261 to 262 on `::view-transition-group(.sheet-title)` (0.6 s, `cubic-bezier(.2, .8, .2, 1)`) and the root pair (0.3 s); `::view-transition { pointer-events: none }`; under `still` all view-transition durations are 0 s. No `next.config` flag. Commit `feat(motion): morph the sheet title between register and sheet`.
- [ ] **Step 4: Crosshair.** CSS lines 247 to 258, logic lines 954 to 972. Active only for `(pointer: fine)` and events with `pointerType === 'mouse'`; the ring shows only over `a, button, input, textarea, [data-sheet]`; text fields keep the text cursor; readout in millimetres (px x 0.2646) plus `→ <data-sheet>`; `aria-hidden`. Commit `feat(motion): add the crosshair cursor with a millimetre readout`.
- [ ] **Step 5: Lenis.** `SmoothScroll` mounts Lenis only when `(pointer: fine)` and `(hover: hover)` match and `useStill()` is false, with anchor handling on; it resets to the top on route change and is destroyed when the conditions change. Commit `feat(motion): add smooth scrolling on pointer devices`.
- [ ] **Step 6: Run.** Expected: PASS.

**Fallback:** drop the failing part alone. For Lenis also remove the dependency.

**Phase 3 gate:** PG, plus a full VC pass by one reviewer over home, one sheet per layout and the Path, both viewports and both themes, with no open finding.

---

## Phase 4: Contact

### Task 19: Contact rules

**Files:**

- Create: `src/contact/schema.ts`, `schema.test.ts`, `src/contact/rate-limit.ts`, `rate-limit.test.ts`, `src/contact/client-ip.ts`, `client-ip.test.ts`

**Interfaces:**

- Consumes: `Locale`, `isLocale`; `TOPIC_IDS`, `TopicId`, `ContactField`, `ContactErrorCode` from `src/contact/types.ts` (Task 9).
- Produces:

```ts
// schema.ts
export const LIMITS = {
  name: 100,
  email: 254,
  messageMin: 10,
  messageMax: 2000,
  link: 500,
} as const;
export type ContactMessage = {
  name: string;
  email: string;
  message: string;
  link: string | null;
  topic: TopicId | null;
  locale: Locale;
  ref: string;
};
export function validateContact(
  raw: Record<string, unknown>
):
  | { ok: true; value: ContactMessage }
  | { ok: false; errors: Partial<Record<ContactField, ContactErrorCode>> };
export function isHoneypotTripped(raw: Record<string, unknown>): boolean; // field `company_website` is non-empty
export function newRef(now?: Date): string; // TR-YYYY-MM-NNNN, NNNN from 1000 to 9999
// rate-limit.ts
export type RateLimiter = {
  check(key: string): { ok: true } | { ok: false; retryAfterSec: number };
};
export function createRateLimiter(o: {
  limit: number;
  windowMs: number;
  maxKeys: number;
  now?: () => number;
}): RateLimiter;
export const contactLimiter: RateLimiter; // 3 messages per 10 minutes per address, 5000 keys
export const globalLimiter: RateLimiter; // 30 messages per hour per instance, one key
// client-ip.ts
export function clientIp(headers: Headers): string;
```

Rules: every value is trimmed. Name: required, line breaks and tabs collapsed to one space, at most 100. Email: `/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/` (the prototype's check), at most 254. Message: 10 to 2000 characters after trimming. Link: empty becomes `null`; otherwise it must parse with `new URL()` and use `http:` or `https:`, at most 500. Topic: a value outside `TOPIC_IDS` becomes `null`. Locale: a value that is not a `Locale` becomes `en`. Ref: must match `/^TR-\d{4}-\d{2}-\d{4}$/`, else `newRef()`. `clientIp` takes `cf-connecting-ip`, then `x-real-ip`, then the first entry of `x-forwarded-for`, else `'unknown'`; a value longer than 45 characters is `'unknown'`. Production sits behind Cloudflare, so `x-forwarded-for` there is Cloudflare's address, which is why `cf-connecting-ip` comes first.

Rate limit mechanism and its limits (repeat this paragraph in the README): a sliding window in the memory of each function instance. It needs no service. It resets on a cold start and is not shared between concurrent instances or regions. A request sent straight to the `*.vercel.app` host can forge `cf-connecting-ip`; the global limiter bounds that. It stops repeated submissions and simple floods, not a distributed one.

- [ ] **Step 1: Write the tests.**
  - `schema.test.ts`: `accepts a complete message`; `rejects an empty name with name_required`; `collapses line breaks in the name` (`'A\r\nBcc: x@y.cz'` gives `'A Bcc: x@y.cz'`); `rejects "jana@studio" with email_invalid`; a 9-character message gives `message_short`, 10 passes, 2000 passes, 2001 gives `message_long`; `rejects a javascript: link with link_invalid`; `treats an empty link as null`; `drops an unknown topic to null`; `falls back to en for an unknown locale`; `replaces a malformed ref`; `isHoneypotTripped` is true for `{ company_website: 'x' }` and false for `''` and for a missing field.
  - `rate-limit.test.ts` with an injected clock: `allows 3 and blocks the 4th within the window` (`retryAfterSec` between 1 and 600); `allows again after the window`; `keeps keys independent`; `evicts the oldest key beyond maxKeys`.
  - `client-ip.test.ts`: each precedence step; `'1.1.1.1, 2.2.2.2'` in `x-forwarded-for` gives `'1.1.1.1'`; no header gives `'unknown'`; two requests without headers share the `'unknown'` bucket.
- [ ] **Step 2: Run.** `pnpm --dir $R test`. Expected: FAIL.
- [ ] **Step 3: Implement the three modules.** Sliding window as a list of timestamps per key in a `Map`; when the map exceeds `maxKeys` the oldest key goes.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit.** `feat(contact): add message validation, rate limit and client address rules`

### Task 20: Mail adapter and server action

**Files:**

- Create: `src/contact/mail.ts`, `mail.test.ts`, `src/contact/submit.ts`, `submit.test.ts`, `src/contact/actions.ts`
- Modify: `README.md`

**Interfaces:**

- Consumes: Task 19.
- Produces:

```ts
// mail.ts
export function buildMail(
  m: ContactMessage,
  env: { from: string; to: string }
): { from: string; to: string; replyTo: string; subject: string; text: string };
export async function sendContactMail(m: ContactMessage): Promise<void>;
// submit.ts
export type ContactState =
  | { status: 'idle' }
  | { status: 'invalid'; errors: Partial<Record<ContactField, ContactErrorCode>> }
  | { status: 'sent'; ref: string }
  | { status: 'rate_limited'; retryAfterSec: number }
  | { status: 'failed' };
export async function submitContact(
  raw: Record<string, unknown>,
  deps: {
    ip: string;
    limiter: RateLimiter;
    global: RateLimiter;
    send: (m: ContactMessage) => Promise<void>;
  }
): Promise<ContactState>;
// actions.ts ('use server')
export async function submitContactAction(
  prev: ContactState,
  formData: FormData
): Promise<ContactState>;
```

Behaviour: `submitContact` runs in this order: honeypot tripped returns `{ status: 'sent', ref }` and does nothing else; validation; `limiter.check(ip)` then `global.check('all')`; `send`; a thrown error is logged without the message body or the address and returns `failed`. Invalid input does not consume the limit. `sendContactMail` uses Nodemailer with `service: 'gmail'`, `GMAIL_USER` and `GMAIL_APP_PASSWORD`, recipient `ADMIN_EMAIL`; the transport is created on first use so the build needs no variables; it throws when a variable is missing; with `CONTACT_DRY_RUN=1` it logs the subject and returns without connecting (used by e2e and local work, never set on Vercel). One mail per message, plain text, to `ADMIN_EMAIL`, with `replyTo` the visitor. No copy goes to the visitor: the old route sent one, and an open form must not send mail to addresses a stranger types. Subject: `[vvoloshyn.dev] <English topic title or "No topic">: <name> (<ref>)`. Text lines: From, Reply to, Topic, Link, `Reply in: <LOCALE>`, Ref, an empty line, the message. The locale arrives as a hidden form field because root params cannot be read in a server action.

- [ ] **Step 1: Write the tests.** `submit.test.ts` with fakes: `honeypot returns sent and never calls send`; `invalid input returns field errors and leaves the limit untouched`; `the 4th valid message from one address is rate_limited`; `a send failure returns failed`; `passes locale and ref to send`. `mail.test.ts`: `subject has no line break`; `text contains "Reply in: CS" for a Czech page`; `replyTo is the visitor address and to is the admin address`; `sendContactMail rejects when GMAIL_USER is missing` (with `CONTACT_DRY_RUN` unset).
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement.** `actions.ts` only converts `FormData` to a record, reads the address with `clientIp(await headers())` and calls `submitContact` with the two limiters and `sendContactMail`.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: README.** Add the three variable names, `CONTACT_DRY_RUN`, and the rate-limit paragraph from Task 19.
- [ ] **Step 6: Commit.** `feat(contact): send messages through Gmail SMTP from a server action`

### Task 21: Contact section and the /contact page

**Files:**

- Create: `src/components/contact/ContactSection.tsx`, `TransmittalForm.tsx`, `ContactTitleBlock.tsx`, `Contact.module.css`, `e2e/contact.spec.ts`
- Modify: `src/app/[locale]/page.tsx`, `src/app/[locale]/contact/page.tsx`, `scripts/smoke.mjs`

**Interfaces:**

- Consumes: `CONTACT`, `SITE`, `CONTACT_FORM_ENABLED`, `validateContact`, `LIMITS`, `newRef`, `submitContactAction`, `ContactState`, `plural`, `useStill`.
- Produces: `<ContactSection locale headingLevel={1 | 2} />`, the same component on home (`#contact`, h2) and on `/contact` (h1). The form element carries `data-contact-status` with the current `ContactState['status']`.

- [ ] **Step 1: Write `e2e/contact.spec.ts`** (the server runs with `CONTACT_DRY_RUN=1`; each test sets its own `cf-connecting-ip` through `extraHTTPHeaders`).
  - Submitting empty shows three errors, sets `aria-invalid` on three fields and focuses the name field.
  - A valid message shows the "Received" stamp with a ref matching `/^TR-\d{4}-\d{2}-\d{4}$/`; focus is on "Write another"; pressing it clears the message and keeps the name.
  - With the honeypot filled the stamp still shows.
  - The fourth valid message in one test shows the rate-limit text.
  - Control+Enter in the message field submits.
  - The counter reads `0 / 2000` at load; on `/ru/contact` the length cell uses the Russian plural forms for 1, 2 and 5 characters.
  - The "Reply in" cell reads EN, CS, RU on the three locale pages.
  - `/contact`, `/cs/contact`, `/ru/contact` each have exactly one H1; home has the section under an H2.
  - The page HTML contains `SITE.email` as text and the string `<!--email_off-->`.
  - No field has a value at load and no topic is checked.
  - `expectNoOverflow` in three locales, both projects. With reduced motion the stamp has no animation.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement.** Markup lines 467 to 498, CSS lines 159 to 169, 353 to 392 and 396 to 398, logic lines 903 to 952.
  - Left column: heading, intro, the topics fieldset, then `ContactTitleBlock`, a title block in the style of prototype lines 105 to 108 with the cells "Drawn by" (the photo and `SITE.name`), "Reply to" (the address as plain selectable text that is also a `mailto:` link) and "Profiles" (GitHub, LinkedIn). The prototype has no such block; spec 5.5 and 5.4 require the photo cell and the plain address.
  - Photo: `public/profile.jpg` through `next/image` at 96 x 96, rendered as a two-tone print (grayscale with raised contrast, blended with `--sheet` and `--ink`; in the cyanotype theme the same with that theme's tokens), full colour on hover and on focus within the cell.
  - The whole `<a href="mailto:…">address</a>` element sits between Cloudflare's opt-out comments, `<!--email_off-->` and `<!--/email_off-->`, emitted as one static `dangerouslySetInnerHTML` string, so neither the text nor the `href` is rewritten while Cloudflare's email obfuscation is still on. A separate React link outside the markers would be rewritten.
  - Form: `useActionState(submitContactAction, { status: 'idle' })`. Fields name, email, message (`maxlength` 2000, bar and counter), link; the honeypot `company_website` in the visually hidden block of line 378 with `tabindex="-1"` and `autocomplete="off"`; hidden `locale` and `ref`. Header "Transmittal", the ref and the date: both set after mount (`newRef()`), a placeholder before, so server and client HTML agree. Live title block: From, Topic (or "Not chosen"), Length (`plural`), Reply in (the page locale, spec 5.4; the prototype's detection is not ported).
  - Cmd or Ctrl with Enter in the message field submits. Validation with `validateContact` on submit, and on input for a field already marked invalid; messages from `CONTACT.errors`; `aria-describedby`; errors in a live region. The button shows "Sending" and is disabled while pending. States: `sent` shows the stamp (lines 384 to 392); `rate_limited` and `failed` put their text, with the address, in the form's `<output>` and keep what was typed.
  - When `CONTACT_FORM_ENABLED` is false the section renders heading, intro and the title block only.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Smoke rows.** Add: `/contact`, `/cs/contact`, `/ru/contact` contain `data-contact-status="idle"`; production-only: `/contact` contains `SITE.email`.
- [ ] **Step 6: VC** the contact section with the prototype's example values typed in, both viewports, both themes, plus the sent state.
- [ ] **Step 7: Commit.** `feat(contact): add the transmittal form and the contact page`

**Phase 4 gate:** PG, plus one real message on the preview. Load `agent-browser skills get vercel`, open `<preview-url>/contact`, send name "Preview check", the address `SITE.email`, message "Preview deployment mail check. Safe to delete." Expected: `data-contact-status="sent"`. If it ends as `failed`, read `vercel logs <preview-url> --cwd $R`. A login rejection (`EAUTH` or SMTP 535) is not fixable in this run: set `CONTACT_FORM_ENABLED = false`, commit `fix(contact): show the address only while SMTP login is rejected`, and make it the first line of the owner list in Task 27. Any other error gets one fix round, then the same fallback.

---

## Phase 5: SEO and launch

`design/seo-plan.md` is the specification for this phase, with the overrides of spec 5.9 and the list in Global Constraints.

### Task 22: Metadata, canonical, hreflang and JSON-LD

**Files:**

- Create: `src/seo/metadata.ts`, `metadata.test.ts`, `src/seo/jsonld.ts`, `jsonld.test.ts`, `src/components/shell/JsonLd.tsx`, `e2e/seo.spec.ts`
- Modify: `src/app/[locale]/layout.tsx`, `page.tsx`, `contact/page.tsx`, `work/[slug]/page.tsx`, `scripts/smoke.mjs`

**Interfaces:**

- Consumes: `alternatesFor`, `SITE`, `HOME`, `CONTACT`, `Sheet`, `CONTENT_UPDATED_AT`.
- Produces:

```ts
export function pageMetadata(i: {
  locale: Locale;
  path: string;
  title: string;
  description: string;
  type: 'website' | 'article';
  absoluteTitle?: boolean;
}): Metadata;
export function homeJsonLd(locale: Locale): { '@context': string; '@graph': object[] };
export function contactJsonLd(locale: Locale): { '@context': string; '@graph': object[] };
export function sheetJsonLd(
  locale: Locale,
  sheet: Sheet
): { '@context': string; '@graph': object[] };
export function serializeJsonLd(graph: object): string; // JSON.stringify, then every "<" as <
```

Values: `metadataBase` `https://vvoloshyn.dev`; title template `%s | <SITE.name[locale]>`; the home title is absolute. Open Graph: `type` website on home and contact, article on sheets; `locale` `en_US`, `cs_CZ`, `ru_RU` with the other two as `alternateLocale`; `siteName` `SITE.name[locale]`; `url` the canonical. Twitter card `summary_large_image`. JSON-LD follows `design/seo-plan.md` section 8 with these changes: no `uk` and no Ukrainian spelling; `WebSite.inLanguage` and `Person.knowsLanguage` are `['en', 'cs', 'ru']`; `Person.alternateName` is `['Вячеслав Волошин']`; `worksFor` Prusa Research stays; no email, phone, Service, Offer, LocalBusiness, Review or FAQ; no `datePublished`. Contact page graph: the WebSite reference, a `WebPage` whose `about` is the Person, and the Person. Sheet entity from `sheet.entity`: creator `person` gives `creator: { '@id': person }`; `prusa` gives the Organization "Prusa Research" (`https://www.prusa3d.com/`) as creator and the Person as contributor; `economia` gives the Organization "Economia, a.s." and the Person as contributor; `url` only when the entity has one. The project `@id` is the English canonical plus `#project` in every locale. `primaryImageOfPage` is `SITE_URL + sheet.hero.src`. `dateModified` is `sheet.updatedAt` or `CONTENT_UPDATED_AT`.

- [ ] **Step 1: Write the tests.**
  - `jsonld.test.ts`: the Person node of `homeJsonLd('cs')` deep-equals that of `homeJsonLd('en')`; the ProfilePage of `homeJsonLd('cs')` has `url` `https://vvoloshyn.dev/cs` and `inLanguage` `cs`; the serialized home graph contains none of `"uk"`, `Service`, `email`; `sheetJsonLd('cs', getSheet('be-fit-prg'))` has WebPage `@id` `https://vvoloshyn.dev/cs/work/be-fit-prg#webpage`, `about` `https://vvoloshyn.dev/work/be-fit-prg#project` and first breadcrumb item `https://vvoloshyn.dev/cs`; the prusa-connect entity has `creator.name` "Prusa Research" and a `contributor`; the pujdu entity has no `url`; `serializeJsonLd({ a: '</script>' })` contains no `<`.
  - `metadata.test.ts`: `pageMetadata` for `cs`, `/work/be-fit-prg` returns the alternates of Task 2's test and `openGraph.locale` `cs_CZ`.
  - `e2e/seo.spec.ts` on `/`, `/cs`, `/ru/contact`, `/cs/work/be-fit-prg`: the canonical; exactly four alternates (`en`, `cs`, `ru`, `x-default`) with the expected `href`; `html[lang]`; one `script[type="application/ld+json"]` that parses and has `@graph`; `og:url`, `og:image`, `og:locale` present. Over all 33 pages: titles are unique and descriptions are unique.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement.** `generateMetadata` in each page calls `pageMetadata` with the content's `meta`; `JsonLd` is a server component that prints the serialized graph.
- [ ] **Step 4: Run.** Expected: PASS. Add smoke rows: `/cs/work/be-fit-prg` contains `hreflang="x-default"` and `application/ld+json`; `/ru` contains `lang="ru"`.
- [ ] **Step 5: Commit.** `feat(seo): add per-page metadata, hreflang and JSON-LD`

### Task 23: Sitemap, robots and manifest

**Files:**

- Create: `src/app/sitemap.ts`, `sitemap.test.ts`, `src/app/robots.ts`, `robots.test.ts`, `src/app/manifest.ts`
- Modify: `e2e/seo.spec.ts`, `scripts/smoke.mjs`

- [ ] **Step 1: Write the tests.**
  - `sitemap.test.ts`: 33 entries (home, contact and nine sheets in three locales); every URL starts with `https://vvoloshyn.dev`; no URL contains `/en` or the slug `vvoloshyn-dev`; no duplicates; each sheet entry's `lastModified` equals that sheet's `updatedAt` and its `images` start with `https://vvoloshyn.dev/work/`; no entry has `changeFrequency` or `priority`.
  - `robots.test.ts`: `robots()` deep-equals `{ rules: [{ userAgent: ['Googlebot', 'Bingbot', 'SeznamBot', 'OAI-SearchBot', 'PerplexityBot', 'Claude-SearchBot'], allow: '/' }, { userAgent: ['GPTBot', 'CCBot', 'Google-Extended', 'ClaudeBot'], disallow: '/' }, { userAgent: '*', allow: '/' }], sitemap: 'https://vvoloshyn.dev/sitemap.xml' }`.
  - `e2e/seo.spec.ts`: `/robots.txt` is 200, lists `GPTBot` under a `Disallow: /` group and has no `Content-Signal` line; `/sitemap.xml` is 200 with 33 `<loc>`; `/manifest.webmanifest` is 200; every `<loc>` answers 200.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement.** Sitemap dates come from content, never from the build time. Manifest: name `SITE.name.en`, short name `VV`, the 192 and 512 icons already in `public/`, theme and background `#eef1f0`, `display: 'browser'`. The old favicon files stay.
- [ ] **Step 4: Run.** Expected: PASS; the build lists `/sitemap.xml`, `/robots.txt` and `/manifest.webmanifest` as static. Add smoke rows: `/sitemap.xml` 200 containing `<loc>https://vvoloshyn.dev/ru/work/live-sports</loc>`; `/robots.txt` 200 containing `OAI-SearchBot` and `GPTBot`.
- [ ] **Step 5: Commit.** `feat(seo): add the sitemap, robots policy and web manifest`

### Task 24: Open Graph images

**Files:**

- Create: `src/seo/og/SheetCard.tsx`, `src/seo/og/fonts.ts`, `src/app/[locale]/opengraph-image.tsx`, `src/app/[locale]/work/[slug]/opengraph-image.tsx`, `e2e/og.spec.ts`
- Modify: `package.json` (dev dependencies `@fontsource/sofia-sans-extra-condensed`, `@fontsource/martian-mono`)

**Interfaces:**

- Produces: `loadOgFonts(): Promise<{ name: 'Display' | 'Mono'; data: Buffer; weight: 400 | 900; style: 'normal' }[]>` and `<SheetCard no title kind line name />`.

Decision: text-only cards. The image renderer reads neither WebP nor WOFF2, and only the WebP screenshots are cleared for publishing. Card, 1200 x 630 PNG, flexbox only: ground `#eef1f0`, a sheet with a 1.5 px `#14181b` frame, the sheet number in `#c43c00` mono, the title in the display face at weight 900 uppercase, kind and register stack in mono, a title block bottom right with `SITE.name[locale]` and `vvoloshyn.dev`. Home card: the name, the tagline, "A-01 Drawing register". Fonts: the `.woff` files of the two fontsource packages (`files/<family>-<subset>-<weight>-normal.woff`) for `latin`, `latin-ext` and `cyrillic`, registered as three entries under one family name each, read with `readFile` from `node_modules`. `alt` per locale from `meta.ogAlt` (home: the home title). Check the `opengraph-image` and `generateImageMetadata` signatures in the installed Next types.

- [ ] **Step 1: Write `e2e/og.spec.ts`.** For `/`, `/ru`, `/cs/work/pulmonology`, `/ru/work/elections`: the `og:image` URL answers 200 with `image/png`, the PNG header says 1200 x 630, and `og:image:alt` equals the content's value.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run.** Expected: PASS; the build lists the image routes as prerendered.
- [ ] **Step 5: Look at them.** Save the home and one sheet card for `cs` and `ru` to `$S/og/` and have a `reviewer` read the PNGs: Czech carons and Cyrillic are set in the display face, there are no empty boxes, and the longest Russian title is not clipped.
- [ ] **Step 6: Commit.** `feat(seo): generate Open Graph cards per page and locale`

**Fallback:** set the titles in Martian Mono in every locale; if generation still fails, one static card for the whole site drawn the same way.

### Task 25: Final copy review

**Files:**

- Create: `e2e/copy.spec.ts`
- Modify: any file under `src/content/`, `src/app/global-not-found.tsx`, `README.md`

- [ ] **Step 1: Write `e2e/copy.spec.ts`** over the 33 pages and the 404 page: the visible text of `en` and `cs` pages has no U+2014; no page contains a self-offer phrase of Task 5 in any locale, nor the phrases "Remote, Worldwide" or "project in mind" (the page-scope words such as "services" are checked on the content strings by `validateContent`, not on rendered pages, where the register prints the kind "Services" and a sheet may say "remote printing"); on `/cs` and `/ru` pages no English `UI` string appears whose Czech or Russian value differs from it; every `img` has a non-empty `alt` and, on `/cs` and `/ru`, it is the localized one.
- [ ] **Step 2: Run and fix** until it passes.
- [ ] **Step 3: CR in full** on every rendered string: content modules, interface labels, error and state messages, metadata, alt texts, OG alts, the 404 lines, the motion banner, and the README. Three reviewers, one per locale, reading the rendered pages (`agent-browser read <url>`) as well as the modules.
- [ ] **Step 4: Apply, rerun** `pnpm --dir $R test` and `pnpm --dir $R test:e2e`. Expected: PASS.
- [ ] **Step 5: Commit.** `fix(content): apply the final copy review`

### Task 26: Performance and accessibility

**Files:**

- Create: `e2e/a11y.spec.ts`
- Modify: whatever the findings require

- [ ] **Step 1: Write `e2e/a11y.spec.ts`.**
  - axe with tags `wcag2a`, `wcag2aa`, `wcag21aa`, `wcag22aa` on `/`, `/contact`, `/work/be-fit-prg`, `/work/pulmonology`, `/work/connect-local`, `/cs`, `/ru/work/elections` and the 404 page, for `colorScheme` light and dark: zero violations.
  - Keyboard: from the top of `/`, Tab reaches the skip link, mark, three index links, three language links, the theme button, then the nine rows in order; every stop has a visible outline; the contact form can be filled and sent with the keyboard only; assembly balloons are reachable; focus is never under the sticky header (the focused element's top is at or below the header's bottom).
  - Target size: header links, language links, theme button, balloons and form controls measure at least 24 x 24 CSS px.
- [ ] **Step 2: Run and fix** until it passes. Small coloured text uses `--pencil-ink`; `--pencil` is for display sizes and marks.
- [ ] **Step 3: Lighthouse** (runner; the local production server on port 3200 as in VC; reports to `$S/lh/`). Mobile: `pnpm dlx lighthouse@13 <url> --output=json --output-path=$S/lh/<name>-mobile.json --chrome-flags="--headless=new"`. Desktop: add `--preset=desktop`. If Lighthouse finds no Chrome, set `CHROME_PATH` to the Chromium that Playwright installed. Dark theme: add `--force-dark-mode` to the Chrome flags and confirm from the report's final screenshot that the ground is blue; if it is not, measure LCP and CLS for the dark theme with `agent-browser vitals` after storing `vv-theme=dark`, and rely on the axe pass for contrast. Pages: `/`, `/ru`, `/contact`, `/work/be-fit-prg`, `/work/pulmonology`, `/work/connect-local`, `/cs/work/be-fit-prg`. One more mobile run of `/` and `/work/be-fit-prg` with reduced motion (agent-browser with the reduced-motion media setting and `vitals`).
- [ ] **Step 4: Compare with the thresholds.** Blocking: Accessibility 100, Best Practices 95 or more, SEO 100 (not counting an audit that fails only because the test host is not vvoloshyn.dev), CLS 0.1 or less, mobile LCP 2.5 s or less, TBT 300 ms or less. Target: Performance 90 or more on mobile, 95 or more on desktop. Fix and rerun, two rounds at most.
- [ ] **Step 5: Commit.** `fix(a11y): meet WCAG 2.2 AA and the performance budget`

**Fallback:** after two rounds, remove in this order and remeasure after each: Lenis, the register preview, the crosshair. With mobile LCP at 4 s or less and CLS at 0.1 or less, ship and record the numbers for Task 27. Accessibility below 100 or an axe violation has no fallback.

### Task 27: Launch documents, pull request and preview check

**Files:**

- Create: `docs/launch/owner-follow-up.md`
- Modify: `README.md`

- [ ] **Step 1: Finish `README.md`:** stack, commands, content model and how to add a sheet, locales and routing, contact variables and rate-limit limits, the privacy rule for `.private/` and `design/screens/`, deployment and rollback.
- [ ] **Step 2: Write `docs/launch/owner-follow-up.md`** as a checklist, in this order. It names no private repository.
  1. Anything in "Dropped during the run", with the reason and how to restore it. If the form was switched off: renew the Gmail app password, update `GMAIL_APP_PASSWORD` in Vercel, set `CONTACT_FORM_ENABLED` back to `true`.
  2. Cloudflare dashboard: turn off Email Address Obfuscation (Scrape Shield) and the managed robots.txt. Check: `curl -s https://vvoloshyn.dev/robots.txt | grep -c Content-Signal` prints 0 and `curl -s https://vvoloshyn.dev/contact | grep -c email-protection` prints 0.
  3. `www` to apex 308: done by the run, or the dashboard step (Vercel, Domains, `www.vvoloshyn.dev`, redirect status 308).
  4. Review the Czech and Russian copy on the live site; list of the 22 URLs.
  5. Facts to confirm, each with its current default: project dates (none claimed beyond repository history and spec 5.3); the Pujdu stamp date (2026-12, the day the redirect was checked); the Elections sheet, which says nothing about when the owner worked on it because the linked page is from 2021 and spec 5.3 starts Economia in 2022-03; the Connect Farm link chosen in Task 7; `knowsLanguage` and a Ukrainian spelling (left out); a photo with the face visible for JSON-LD and OG (spec 5.5).
  6. Search Console domain property through a DNS TXT record, sitemap submission, URL inspection per locale; Bing import; Seznam Webmaster; GitHub and LinkedIn website fields; the name search check T1 (`design/seo-plan.md` sections 13 and 14).
  7. Contact: the launch test message (subject starts with `[vvoloshyn.dev]`, name "Launch check") should be in the `ADMIN_EMAIL` inbox. The rate limit's limits. Optional later: a Vercel Firewall rate-limit rule.
  8. Vercel: confirm Web Analytics and Speed Insights receive data (the project API showed both with a `disabledAt` date while the scripts still answer). `vercel curl` may have created a Protection Bypass for Automation secret; revoke it in Deployment Protection if unwanted.
  9. The merge used the admin bypass of the review rule on `main`.
  10. Not done, by design: client credit pull requests (spec 5.12); the process sheet A-01.10 (design, owner approval, build); cleanup of the SEO audit tools (spec 7).
- [ ] **Step 3: Commit and push.** `docs: add the launch follow-up list and finish the README`
- [ ] **Step 4: Pull request.** `gh pr ready <pr> -R vyacheslav-voloshyn/vvoloshyn.dev`. Body, about 15 lines, no footer: `## What` (two lines), `## Why` (this repository has no ticket convention: one line of context and the spec path), `## How to verify` (`pnpm install`, `pnpm test`, `pnpm build`, `pnpm test:e2e`, the preview URL, the pages to open).
- [ ] **Step 5: Final gate.** PG in full on the last commit, including the preview smoke. Then a `reviewer` reviews the whole branch (`git -C $R diff main...HEAD`) against the spec and the Global Constraints.

### Task 28: Cutover

The coordinator runs this itself. No file changes.

- [ ] **Step 1: Preconditions.** Task 27 step 5 passed; `gh pr checks <pr> -R vyacheslav-voloshyn/vvoloshyn.dev` shows `Build and Test` passing on the head commit; the launch authorization in "Execution rules" holds. If any is missing, stop here and report.
- [ ] **Step 2: Record the rollback target.** `vercel inspect https://vvoloshyn.dev --cwd $R` and save the deployment id and URL to `$S/rollback-target.txt`.
- [ ] **Step 3: `www` redirect.** `vercel api /v9/projects/vvoloshyn-dev/domains/www.vvoloshyn.dev -X PATCH -f redirect=vvoloshyn.dev -F redirectStatusCode=308`, then `curl -s -o /dev/null -w '%{http_code} %{redirect_url}\n' https://www.vvoloshyn.dev/`. Expected: `308 https://vvoloshyn.dev/`. The redirect is a domain setting in Vercel and is answered before the app, so the host redirect in `next.config.ts` cannot replace it; if the call fails, the item stays on the owner list and the run goes on.
- [ ] **Step 4: Merge.** `gh pr merge <pr> -R vyacheslav-voloshyn/vvoloshyn.dev --squash --admin --subject "feat: rebuild the site as a drawing set in en, cs and ru" --body "Replaces the IDE-style site with the drawing set from docs/superpowers/specs/2026-12-04-vvoloshyn-rebuild-design.md."` Squash keeps `main` linear and makes the launch one revertable commit; the branch is kept. If GitHub refuses the merge, stop: production is untouched, and the report says so.
- [ ] **Step 5: Wait for production.** Poll `vercel inspect https://vvoloshyn.dev --json --cwd $R` until its `id` differs from the recorded one and the status is Ready (15 minutes at most; use a monitored until-loop, no foreground sleep). The domain moves only when the new build is Ready. If the id has not changed in time, `vercel ls vvoloshyn-dev --environment production --cwd $R` shows whether the build failed; a failed production build leaves the old deployment serving: stop and report.
- [ ] **Step 6: Production smoke.** `node $R/scripts/smoke.mjs https://vvoloshyn.dev --production`, and the same checks by hand:

```bash
B=https://vvoloshyn.dev; c() { curl -s -o /dev/null -w "%{http_code} %{redirect_url}" -A vv-smoke "$1"; }
for p in / /cs /ru /contact /cs/contact /ru/contact /work/be-fit-prg /work/pulmonology /work/movecleanmafia /work/prusa-connect /work/connect-farm /work/connect-local /work/pujdu /work/elections /work/live-sports /cs/work/be-fit-prg /ru/work/live-sports /sitemap.xml /robots.txt; do echo "$p $(c $B$p)"; done
for p in /en /en/contact /en/work/be-fit-prg /projects /experience /work /cs/work /ru/work; do echo "$p $(c $B$p)"; done
for p in /foo /uk /work/nope /cs/work/nope /work/vvoloshyn-dev; do echo "$p $(c $B$p)"; done
echo "www $(c https://www.vvoloshyn.dev/)"
curl -s $B/sitemap.xml | grep -o "<loc>" | wc -l
curl -s $B/robots.txt | grep -o -E "OAI-SearchBot|GPTBot" | sort -u | wc -l
curl -s $B/cs/work/be-fit-prg | grep -o -i -E 'hreflang="x-default"|application/ld\+json' | sort -u | wc -l
curl -s $B/ru | grep -c 'lang="ru"'
curl -sI $B/ | grep -i -c -E "x-content-type-options: nosniff|x-frame-options: DENY"
curl -s $B/contact | grep -c "email-protection"
echo "insights $(c $B/_vercel/insights/script.js) speed $(c $B/_vercel/speed-insights/script.js)"
```

Expected: the first loop prints `200` on every line; the second prints `308` with, in order, `https://vvoloshyn.dev/`, `/contact`, `/work/be-fit-prg`, `/#work`, `/#path`, `/`, `/cs`, `/ru` after the host; the third prints `404` five times; `www` prints `308 https://vvoloshyn.dev/` (only if step 3 succeeded); then `33`; `2`; `2`; `1` or more; `2`; `0`. The robots file may begin with Cloudflare's managed block; that is expected until the owner turns it off. A non-zero count on the `email-protection` line means Cloudflare ignored the opt-out markers: it goes on the owner list and blocks nothing. The last line is information only: `200` twice means both Vercel products serve their script; a `404` means the product is off in the Vercel project and goes on the owner list.

- [ ] **Step 7: One real message.** With `agent-browser` open `https://vvoloshyn.dev/contact`, send name "Launch check", address `SITE.email`, topic "Anything else", message "Launch smoke test from the rebuilt site. Safe to delete." Expected: the "Received" stamp; `vercel logs https://vvoloshyn.dev --cwd $R` shows no error for the request. The stamp means Gmail accepted the message; arrival in the inbox is on the owner list. Skip this step when `CONTACT_FORM_ENABLED` is false.
- [ ] **Step 8: Report.** Post the smoke output, the Lighthouse numbers and the "Dropped during the run" list as a comment on the merged PR (`gh pr comment`) and in the final message. The PR is public: the comment carries no credential or mail-login detail; those stay in the final message. Make no commit to `main` for it.

**Rollback.** Trigger: after the production deployment is Ready and one retry 90 seconds later, any page row of step 6's first loop (the 17 page URLs, not `/sitemap.xml`, `/robots.txt` or the `/_vercel/` scripts) answers something other than 200, any row answers 5xx, or `/` lacks the H1 with the owner's name. Action: `vercel rollback <url from $S/rollback-target.txt> --yes --cwd $R`, then `vercel rollback status --cwd $R`, then check `curl -s -o /dev/null -w '%{http_code}\n' https://vvoloshyn.dev/` prints 200 and `/projects` answers 200 again (the old site). State afterwards: the domain serves the old deployment, `main` holds the new code, and Vercel does not move the production domain to new builds until one is promoted. One fix-forward attempt: a branch from `main`, the fix, a PR with green CI, merge as in step 4, smoke the new production build through `node $R/scripts/smoke.mjs <deployment-url> --vercel`, then `vercel promote <deployment-url> --cwd $R` and step 6 again. If that also fails, roll back again and leave it there; the report says what failed.

Not a rollback trigger: a failed message in step 7 (the old site depends on the same credentials; apply the Phase 4 fallback through a normal PR), the `www` status code, Cloudflare's robots block or email rewriting, a Lighthouse number.

## Phase 6: After launch (not part of this run)

- Process sheet A-01.10 `/work/vvoloshyn-dev`: design in the drawing-set language, owner approval, then MDX per locale, the route, the tenth register row, sitemap and hreflang (spec 5.11).
- Credit pull requests on the three client sites, each opened only with the owner's go-ahead (spec 5.12).

## Spec coverage

| Spec                                            | Tasks                         |
| ----------------------------------------------- | ----------------------------- |
| 5.1 pages, URLs, redirects, 404                 | 2, 28                         |
| 5.2 sheet list                                  | 5, 6, 7, 8, 11, 12            |
| 5.3 Path                                        | 8, 17                         |
| 5.4 Contact                                     | 9, 19, 20, 21                 |
| 5.5 visual system, fonts, photo, footer, cursor | 3, 4, 18, 21                  |
| 5.6 motion and reduced motion                   | 4, 11, 13, 14, 15, 16, 17, 18 |
| 5.7 content model and images                    | 5                             |
| 5.8 languages and copy                          | 2, 6, 7, 8, 9, 10, 25         |
| 5.9 SEO                                         | 22, 23, 24, 27                |
| 5.10 employer content                           | 5, 7, PC                      |
| 5.11 process sheet                              | Phase 6                       |
| 5.12 client credits                             | Phase 6, 27                   |
| 5.13 hosting and operations                     | 1, 4, 27, 28                  |
| Section 2 goals and anti-goals                  | 5, 25, 26                     |
