# SEO plan: vvoloshyn.dev rewrite

Status: draft for the owner. Written 2026-12-04 against PRODUCT.md, the prototype in `design/prototype/`, the current code in `src/`, and the live site. No paid or keyed SEO tools were used, so this plan contains no search volumes, difficulty scores or traffic estimates. Every Czech, Russian and Ukrainian string below is a draft that a native speaker must review before launch.

The seo-plan skill asks for five files and an industry template. A personal site with about ten URLs per language does not need that, so this is one file. The skill's competitor analysis and content calendar are reduced to what applies (sections 2 and 14). The KPI table has no numbers; the baseline comes from Search Console after launch.

---

## 1. Goals and how to measure them

The site has two implicit audiences (Czech small businesses, employers and recruiters) and one constraint (the current employer reads it). Search serves them in different ways:

- Recruiters and employers mostly find the owner on LinkedIn, GitHub or through a referral, then search his name to check him. For them search is a verification step: the name query must return this site first, with a clear snippet and a good preview when the link is pasted into LinkedIn, Slack or email.
- Czech small businesses mostly arrive by referral or by seeing a site he built. Search helps when they look up a project they saw, the owner's name, or a specific kind of thing they need (a booking system with reminders, a multilingual clinic site).

Measurable goals, no targets invented:

| Goal                                                                        | How to measure                                                                      | Source                              |
| --------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | ----------------------------------- |
| Name query: site ranks first for the owner's name in every spelling he uses | Manual check in a private window, Google and Seznam, per spelling; GSC query report | GSC, manual                         |
| Every indexable URL is indexed in every launched language                   | GSC Pages report; count should equal pages x locales                                | GSC                                 |
| No hreflang or canonical errors                                             | GSC, URL Inspection on a sample of pages per locale                                 | GSC                                 |
| Structured data valid                                                       | Rich Results Test and Schema Markup Validator per page type                         | Google tools                        |
| Core Web Vitals pass at p75 on mobile                                       | Vercel Speed Insights (CrUX will probably have too little traffic for this site)    | Speed Insights                      |
| People write                                                                | Contact form submissions per month, with the page they came from                    | Own server log or email subject tag |

Baseline: take it from GSC four weeks after launch. Do not set traffic targets: low organic traffic is the expected result of the strategy in section 2.

---

## 2. Strategy: no service pages, and what that costs

### The tension

Local SEO for client acquisition normally means service pages and a Google Business Profile aimed at queries like "tvorba webových stránek Praha", "programátor na zakázku" or "webový vývojář Praha". Those pages read as advertising side work, which the employer constraint forbids. This plan drops them entirely.

### What the site competes on instead

1. **Name queries.** The owner's name in Latin script, the Czech transliterations and the Cyrillic forms (see open question 2). Owned by the home page title, the H1, the Person JSON-LD (`name`, `alternateName`, `sameAs`) and consistent profiles on GitHub and LinkedIn that link back. This is the one query type the site can realistically own outright.
2. **Project and case-study pages.** One page per project, written as a record of what was built, for whom, how and with what. The copy describes the work in the words a client would use when looking for the same thing ("rezervační systém s připomínkami v Telegramu", "vícejazyčný web kliniky", "онлайн-запись для тренера"). That is description of shipped work, never an offer. Each page can catch long-tail queries that describe the problem, plus queries that combine a project name with the owner's name.
3. **Technical topics, inside the case studies.** There is no blog in the decided page list. Each project page gets one short technical section on the interesting part of the build (Telegram reminders and calendar invites; election-night load on serverless; live match data on Lambda; a print-farm dashboard). This serves employers and developers and gives the pages substance. A separate writing section is the only lever that scales technical reach; it is an open question (Q8), not part of launch.
4. **The projects' own brands.** be-fit-prg.cz, pulmonology.cz and pujdu.cz are live sites. People who see them and want to know who built them search the domain or follow a credit link. A small credit on those sites, linking to the matching case study with the owner's name as anchor text, is the most valuable link the plan can get (Q6: needs the client's consent and the owner's decision). For Prusa and Economia products the opposite holds: the site must not try to rank for "Prusa Connect" or "volby 2021 výsledky". Those belong to the employer and the publisher, and competing with them would look wrong. The pages exist for "<owner name> Prusa Connect" style queries and for visitors already on the site.
5. **Russian and Ukrainian pages.** Prague has Russian- and Ukrainian-speaking small business owners (the be-fit-prg client is one). Assumption, not checked: competition for Cyrillic queries about Prague web projects is lower than for Czech head terms. There is no volume data behind it; GSC will confirm or refute it within a few months of launch.

### What this costs, plainly

- The site will not rank for Czech commercial head terms ("tvorba webových stránek Praha", "tvorba webu na zakázku", "webový vývojář Praha", "programátor Praha"). These are the obvious commercial queries for web development in Prague, and agencies, catalogues and the map pack hold them. No volume data was checked, but it is safe to assume they carry a large part of the commercial demand.
- No Google Business Profile means no presence in the local pack or Google Maps, where many "near me" style searches end. A profile would require presenting a business, which the constraint rules out. The same applies to Firmy.cz and similar catalogues.
- Organic search will bring few new client leads. Clients will come from referrals, credits on built sites, and the owner's network; search mostly confirms what they already heard.
- Recruiter reach is probably not reduced much, on the assumption that recruiters find candidates through LinkedIn and referrals more than through Google.
- Without a writing section, technical reach stays limited to the eight case studies.

The owner gets a site that is safe to show the employer, ranks for his name, and converts visitors who already arrived. He gives up search as a client-discovery channel.

### Why the skill's competitor analysis is skipped

For name queries the competitors are other people with the same name; the owner has to check that SERP himself (owner task T1 in section 14), because this plan does not send his name to outside services. For commercial queries the competitors are agencies, and the strategy above deliberately does not compete with them.

---

## 3. What exists today (live site and current code)

Checked on 2026-12-04 with plain HTTP requests.

| Finding                                      | Detail                                                                                                                                                                                                                                                 | Action in the rewrite                        |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------- |
| Same title and description on every page     | `/`, `/projects`, `/experience`, `/contact` all return "Vyacheslav Voloshyn \| Web Developer" and "Personal website of Vyacheslav Voloshyn - Web Developer"                                                                                            | Per-page metadata (section 6)                |
| No canonical, no hreflang, no `metadataBase` | Nothing in `<head>`                                                                                                                                                                                                                                    | Section 5                                    |
| No JSON-LD                                   | Zero `application/ld+json` blocks                                                                                                                                                                                                                      | Section 8                                    |
| No OG image                                  | `og:image` missing, `twitter:card` is `summary`                                                                                                                                                                                                        | Section 10                                   |
| `<html lang="en">` only                      | No i18n in the code                                                                                                                                                                                                                                    | Section 4                                    |
| Sitemap `lastModified` is the build time     | `new Date()` in `src/app/sitemap.ts`                                                                                                                                                                                                                   | Use real content dates                       |
| robots.txt is two files glued together       | Cloudflare prepends a "managed content" block (Content-Signal, about 30 AI training crawlers disallowed, including GPTBot, ClaudeBot, Google-Extended, CCBot, GoogleOther, Baiduspider). Then `public/robots.txt` adds a second `User-agent: *` group. | Section 9 and Q7                             |
| `www` redirect is temporary                  | `https://www.vvoloshyn.dev/` returns 307 to the apex                                                                                                                                                                                                   | Make it 308 or 301 in Vercel domain settings |
| http to https                                | 308, correct                                                                                                                                                                                                                                           | Keep                                         |
| Cloudflare proxies Vercel                    | `server: cloudflare`, `cf-cache-status: DYNAMIC`                                                                                                                                                                                                       | Keep in mind for headers and robots          |
| `/cs`, `/en`                                 | 404                                                                                                                                                                                                                                                    | New routes                                   |

The prototype (`design/prototype/index.src.html`) builds the project register from a JavaScript array, opens project sheets with JS routing, and inlines screenshots as base64 data URIs through `build.py`. None of these patterns may reach production: section 11 covers why.

---

## 4. URL structure and locale routing

### Decision

English at the root without a prefix, other languages under a prefix. Project slugs are the same in every language (they are brand names or neutral words).

```
/                              en  home: register (#work), Path (#path), contact (#contact)
/work/<slug>                   en  project page
/cs                            cs  home
/cs/work/<slug>                cs  project page
/ru, /ru/work/<slug>           ru  (if Russian ships)
/uk, /uk/work/<slug>           uk  (if Ukrainian ships)
/sitemap.xml, /robots.txt
```

Slugs, taken from the prototype ids: `be-fit-prg`, `pulmonology`, `prusa-connect`, `connect-farm`, `connect-local`, `pujdu`, `elections`, `live-sports`.

Reasons:

- English at `/` keeps the URL that is already indexed and gives a natural `x-default`.
- Path and Contact are sections of the home page with anchors, so there are no thin standalone pages for them. If the design ends up making them separate routes, use `/path` and `/contact` (same slugs in all languages), each with its own title, description and hreflang set built the same way as the project pages (Q3).
- Language codes are ISO 639-1: `cs` (never `cz`), `uk` for Ukrainian (never `ua`), `ru`. No region subtags: the content is not region-specific.
- No redirect or content change based on `Accept-Language`, IP or cookies. Googlebot crawls mostly from the US without `Accept-Language`, so automatic redirects hide the other languages from it. The language switcher is the only way to change language. A non-blocking hint ("Tato stránka je i česky") is allowed if it does not shift layout.

### Implementation

One source of truth for locales, used by routing, metadata, sitemap and the switcher:

```ts
// src/i18n/locales.ts
export const LOCALES = ['en', 'cs', 'ru', 'uk'] as const; // drop 'ru' or 'uk' per Q1
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';
export const SITE_URL = 'https://vvoloshyn.dev';

export function localePath(locale: Locale, path: string = ''): string {
  const prefix = locale === DEFAULT_LOCALE ? '' : `/${locale}`;
  return `${prefix}${path}` || '/';
}
```

App structure:

```
src/app/[locale]/layout.tsx          root layout, <html lang={locale}>, per-locale fonts
src/app/[locale]/page.tsx            home
src/app/[locale]/opengraph-image.tsx
src/app/[locale]/not-found.tsx
src/app/[locale]/work/[slug]/page.tsx
src/app/[locale]/work/[slug]/opengraph-image.tsx
src/app/sitemap.ts
src/app/robots.ts
```

- `generateStaticParams` returns every locale, and every locale x slug for project pages. Set `export const dynamicParams = false` so unknown locales and slugs return 404.
- 404 handling: `src/app/[locale]/not-found.tsx` covers unknown slugs inside a locale. Because the root layout sits under `[locale]`, a path outside any locale (`/foo`) has no layout to render in; Next provides `app/global-not-found.tsx` for this case. Check in the installed Next 16 docs whether it still needs an experimental flag. Verify with `curl -sI` that `/foo`, `/xx/work/be-fit-prg` and `/work/nope` return status 404, not 200 or a redirect.
- In Next 16 `params` is a Promise: `const { locale, slug } = await params`.
- The unprefixed English URLs are served by rewrites in `next.config.ts`, with explicit patterns so metadata routes and assets are untouched. No proxy (middleware) is needed, because there is no language detection:

```ts
// next.config.ts (excerpt)
async rewrites() {
  return {
    beforeFiles: [
      { source: '/', destination: '/en' },
      { source: '/work/:slug', destination: '/en/work/:slug' },
    ],
  };
},
async redirects() {
  return [
    // the /en prefix is never public
    { source: '/en', destination: '/', permanent: true },
    { source: '/en/work/:slug', destination: '/work/:slug', permanent: true },
    // old URLs from the current site
    { source: '/projects', destination: '/#work', permanent: true },
    { source: '/experience', destination: '/#path', permanent: true },
    { source: '/contact', destination: '/#contact', permanent: true },
    // index pages that do not exist
    { source: '/work', destination: '/', permanent: true },
    { source: '/:locale(cs|ru|uk)/work', destination: '/:locale', permanent: true },
  ];
},
```

Keep the `/en` redirects as exact patterns. English OG image URLs live under `/en/...` (for example `/en/work/be-fit-prg/opengraph-image`), and a catch-all `/en/:path*` redirect would break them.

Check after deploy with `curl -sI` that the redirects return 308 and that the fragment survives in `Location`. If a fragment causes trouble, redirect to `/` without it; Google drops fragments anyway.

next-intl with `localePrefix: 'as-needed'` and `localeDetection: false` gives the same behaviour through a proxy. Use it only if the message handling it brings is wanted; for static copy in four languages the plain setup above is smaller.

### Content parity rule

A language ships only when every indexable page in it has reviewed copy. Never point hreflang to a page that does not exist or still shows English text. A project page that exists in English but not yet in Czech means Czech is not ready.

---

## 5. Canonical and hreflang

Method: HTML `<link rel="alternate" hreflang>` tags through the Metadata API. The sitemap lists URLs without hreflang, so there is one method to keep correct. At about ten URLs per language, HTML tags are easy to inspect.

Rules:

- Every page has a self-referencing absolute canonical without a trailing slash.
- Every page lists all launched languages, including itself, plus `x-default` pointing to the English URL.
- `lang` on `<html>` matches the page language; JSON-LD `inLanguage` matches too.
- Pages that are `noindex` (Connect Local until it has content, see section 8) are left out of every hreflang set and out of the sitemap.

```ts
// src/i18n/alternates.ts
import type { Metadata } from 'next';
import { LOCALES, DEFAULT_LOCALE, SITE_URL, localePath, type Locale } from './locales';

export function alternatesFor(locale: Locale, path: string = ''): Metadata['alternates'] {
  const languages: Record<string, string> = {};
  for (const l of LOCALES) languages[l] = SITE_URL + localePath(l, path);
  languages['x-default'] = SITE_URL + localePath(DEFAULT_LOCALE, path);
  return { canonical: SITE_URL + localePath(locale, path), languages };
}
```

Next's `Languages` type accepts `x-default` and the codes `en`, `cs`, `ru`, `uk` (checked in `node_modules/next/dist/lib/metadata/types/alternative-urls-types.d.ts`).

Expected output on `/cs/work/be-fit-prg`:

```html
<html lang="cs">
  <link rel="canonical" href="https://vvoloshyn.dev/cs/work/be-fit-prg" />
  <link rel="alternate" hreflang="en" href="https://vvoloshyn.dev/work/be-fit-prg" />
  <link rel="alternate" hreflang="cs" href="https://vvoloshyn.dev/cs/work/be-fit-prg" />
  <link rel="alternate" hreflang="ru" href="https://vvoloshyn.dev/ru/work/be-fit-prg" />
  <link rel="alternate" hreflang="uk" href="https://vvoloshyn.dev/uk/work/be-fit-prg" />
  <link rel="alternate" hreflang="x-default" href="https://vvoloshyn.dev/work/be-fit-prg" />
</html>
```

If only one of Russian and Ukrainian ships, do not map the other language to it: hreflang `uk` must never point to a Russian page. Users of the missing language fall back to `x-default`.

---

## 6. Titles and descriptions

Set `metadataBase: new URL('https://vvoloshyn.dev')` in the root layout. Use a title template per locale:

| Locale | `title.default` (home)                             | `title.template`            |
| ------ | -------------------------------------------------- | --------------------------- |
| en     | Vyacheslav Voloshyn, fullstack developer in Prague | `%s \| Vyacheslav Voloshyn` |
| cs     | Vyacheslav Voloshyn, fullstack vývojář v Praze     | `%s \| Vyacheslav Voloshyn` |
| ru     | Вячеслав Волошин, fullstack-разработчик в Праге    | `%s \| Вячеслав Волошин`    |
| uk     | В'ячеслав Волошин, fullstack-розробник у Празі     | `%s \| В'ячеслав Волошин`   |

The Latin name in Czech follows how the owner writes it in Czech documents (Q2). Use one apostrophe character in the Ukrainian name everywhere (ASCII `'` or U+2019).

### Home descriptions (about 150 characters)

| Locale | Description                                                                                                                                                       |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| en     | Fullstack developer in Prague. Projects taken from data and idea to production: a booking system, a clinic site, Prusa Connect, live election and sport graphics. |
| cs     | Fullstack vývojář v Praze. Projekty od dat a nápadu až do produkce: rezervační systém, web kliniky, Prusa Connect, živé grafiky voleb a sportu.                   |
| ru     | Fullstack-разработчик в Праге. Проекты от данных и идеи до продакшена: онлайн-запись, сайт клиники, Prusa Connect, live-графика выборов и спорта.                 |
| uk     | Fullstack-розробник у Празі. Проєкти від даних та ідеї до продакшену: онлайн-запис, сайт клініки, Prusa Connect, live-графіка виборів і спорту.                   |

None of these say "hire", "freelance", "services" or "available". They state what was built.

### Project pages

Title pattern: `<Project>: <what it is>` and the template appends the name. Keep the part before the separator under about 45 characters so the name stays visible in results. Google may rewrite long titles; the H1 should carry the same words.

| Slug          | en                                              | cs                                            | ru                                              | uk                                            |
| ------------- | ----------------------------------------------- | --------------------------------------------- | ----------------------------------------------- | --------------------------------------------- |
| be-fit-prg    | be-fit-prg.cz: booking for a personal trainer   | be-fit-prg.cz: rezervace k osobnímu trenérovi | be-fit-prg.cz: запись к персональному тренеру   | be-fit-prg.cz: запис до персонального тренера |
| pulmonology   | Pulmonology.cz: website of a pulmonology clinic | Pulmonology.cz: web plicní kliniky            | Pulmonology.cz: сайт пульмонологической клиники | Pulmonology.cz: сайт пульмонологічної клініки |
| prusa-connect | Prusa Connect: cloud for Prusa 3D printers      | Prusa Connect: cloud pro 3D tiskárny Prusa    | Prusa Connect: облако для 3D-принтеров Prusa    | Prusa Connect: хмара для 3D-принтерів Prusa   |
| connect-farm  | Connect Farm: print-farm management             | Connect Farm: správa tiskové farmy            | Connect Farm: управление фермой 3D-печати       | Connect Farm: керування фермою 3D-друку       |
| connect-local | Connect Local: Prusa Connect on site            | Connect Local: Prusa Connect lokálně          | Connect Local: локальная версия Prusa Connect   | Connect Local: локальна версія Prusa Connect  |
| pujdu         | Pujdu.cz: scheduling meetings                   | Pujdu.cz: plánování schůzek                   | Pujdu.cz: планирование встреч                   | Pujdu.cz: планування зустрічей                |
| elections     | Elections 2021: live results on election night  | Volby 2021: živé výsledky ve volební noci     | Выборы 2021: результаты в ночь подсчёта         | Вибори 2021: результати в ніч підрахунку      |
| live-sports   | Live Sports Stats: football match centre        | Živé statistiky: fotbalové zápasy online      | Live-статистика футбольных матчей               | Live-статистика футбольних матчів             |

Description pattern (140 to 160 characters): what it is, for whom, the one or two concrete things built, the owner's role. No metrics unless the owner has real ones.

Examples:

| Slug          | Locale | Description                                                                                                                                                  |
| ------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| be-fit-prg    | en     | Booking site for a personal trainer in Prague: free-slot picker, client area with lesson balance, Telegram reminders and calendar invites. Built end to end. |
| be-fit-prg    | cs     | Rezervační web osobního trenéra v Praze: výběr volných termínů, klientská zóna se zůstatkem lekcí, připomínky v Telegramu a pozvánky do kalendáře.           |
| be-fit-prg    | ru     | Сайт записи к персональному тренеру в Праге: выбор свободного времени, личный кабинет с балансом занятий, напоминания в Telegram и приглашения в календарь.  |
| be-fit-prg    | uk     | Сайт запису до персонального тренера в Празі: вибір вільного часу, особистий кабінет із балансом занять, нагадування в Telegram і запрошення в календар.     |
| prusa-connect | en     | Prusa Connect, the cloud service for Prusa 3D printers: live printer status, files, materials and remote printing. Fullstack work at Prusa Research.         |
| prusa-connect | cs     | Prusa Connect, cloudová služba pro 3D tiskárny Prusa: živý stav tiskáren, soubory, materiály a tisk na dálku. Fullstack vývoj v Prusa Research.              |
| prusa-connect | ru     | Prusa Connect, облачный сервис для 3D-принтеров Prusa: статус принтеров в реальном времени, файлы, материалы и удалённая печать. Fullstack в Prusa Research. |
| prusa-connect | uk     | Prusa Connect, хмарний сервіс для 3D-принтерів Prusa: стан принтерів наживо, файли, матеріали та віддалений друк. Fullstack у Prusa Research.                |

Write the rest in the same shape from the `desc` fields in the prototype data. Keep descriptions in the content files next to the page copy, one entry per locale, so they are reviewed together.

### Other metadata per page

- `openGraph`: `type: 'website'` on home, `type: 'article'` on project pages; `locale` `en_US`, `cs_CZ`, `ru_RU`, `uk_UA`; `alternateLocale` with the others; `siteName` = the name in that locale; `url` = canonical.
- `twitter.card: 'summary_large_image'`.
- `robots`: default index, follow. `noindex` only on Connect Local while it has no content, and on the 404 page (Next does this for `notFound()`).
- Contact form API route: not linked, POST only; disallowed in robots.txt.

---

## 7. Page content requirements

### Home (per locale)

- One H1: the owner's name in that locale's form. The tagline ("Fullstack developer in Prague...") sits right under it as text in the HTML, not as an image or canvas.
- The drawing register is a server-rendered list of `<a href="/work/<slug>">` rows (localized path). Row text includes the project title and kind, so the links carry descriptive anchor text.
- Path section (`id="path"`) with each job as text: company, role, dates, one line. Prusa Research and Economia rows link to their project pages.
- Contact section (`id="contact"`) with the form. The invitation stays neutral ("Write to me about a sheet in this set, something you are building, or anything else"), as in the prototype.
- Links to GitHub and LinkedIn in the footer (the same URLs as `sameAs`).

### Project page (per locale)

Outline. Lengths are a guide, not a quota; the page must answer what, for whom, how and with what.

1. H1: project name. Lead paragraph: what it is and for whom, in the client's vocabulary.
2. Context line: client or employer, role ("Idea to production" or "Fullstack at Prusa Research, idea to implementation", as in the prototype), period.
3. What was built: three to six concrete features, plain text.
4. How it is built: the layer stack from the prototype (data, server, interface, production) as text.
5. One technical note: the hardest or most interesting part, a few paragraphs. This is where technical-topic queries land.
6. Screenshots via `next/image` with localized `alt` that describes what the screenshot shows ("Free-slot picker on be-fit-prg.cz, desktop").
7. Link to the live product, and previous/next sheet links.

Do not invent metrics, quotes, testimonials or logos. If a client agrees to a real quote later, add it as text with their name; no Review markup.

Vocabulary hints for the Czech pages (use where they describe the real work, never as a list of keywords): rezervační systém, online rezervace, klientská zóna, připomínky v Telegramu, vícejazyčný web, web pro kliniku, plánování schůzek. Russian and Ukrainian equivalents: онлайн-запись / онлайн-запис, личный кабинет / особистий кабінет, сайт на чешском и русском / сайт чеською та українською. These are unvalidated guesses at client vocabulary; adjust after GSC shows real queries.

Prusa pages need the employer's clearance for screenshots and text (Connect Local already waits for it). Describe the owner's part of the work, credit the team, and link to the product.

### Translation quality

Machine translation without human review counts as scaled content abuse in Google's spam policy. Every locale's copy is reviewed by a fluent speaker before it ships (Q9).

---

## 8. Structured data (JSON-LD)

Render JSON-LD in the server HTML of each page (a `<script type="application/ld+json">` in the page component), not injected after hydration. Use one `@graph` per page with stable `@id`s so the Person and WebSite nodes are the same entity on every page.

Stable ids:

- Person: `https://vvoloshyn.dev/#person`
- WebSite: `https://vvoloshyn.dev/#website`
- Page: `<canonical URL>#webpage`
- Project entity: `<English canonical URL of the project>#project` (same id in all languages, because it is one thing)

### Types used and types avoided

| Use                                   | Where                                   |
| ------------------------------------- | --------------------------------------- |
| WebSite                               | every page, same node                   |
| Person                                | every page, same node                   |
| ProfilePage                           | home, `mainEntity` = Person             |
| WebPage                               | project pages, `about` = project entity |
| WebApplication, WebSite, CreativeWork | the project entity, per the table below |
| BreadcrumbList                        | project pages                           |

Avoid: Service, Offer, ProfessionalService, LocalBusiness, AggregateRating, Review, FAQPage, HowTo. The first four advertise services; ratings and reviews do not exist and must not be faked; FAQ and HowTo no longer produce rich results. No email or phone in JSON-LD.

Expectations: BreadcrumbList is the only type here with a likely visible effect in results. WebApplication (a SoftwareApplication subtype) will not earn a software rich result, because Google requires `offers` with a price and a rating for that; neither applies, and neither may be faked. ProfilePage and Person help Google tie the name to the site and the profiles, which matters for the name query and for AI answers, but there is no guaranteed visual result.

### Project entity mapping

| Slug          | Entity type    | `url`                              | creator                     | contributor |
| ------------- | -------------- | ---------------------------------- | --------------------------- | ----------- |
| be-fit-prg    | WebApplication | https://be-fit-prg.cz              | Person (built end to end)   | none        |
| pulmonology   | WebSite        | https://pulmonology.cz             | Person                      | none        |
| prusa-connect | WebApplication | https://connect.prusa3d.com        | Organization Prusa Research | Person      |
| connect-farm  | WebApplication | none (beta, part of Prusa Connect) | Organization Prusa Research | Person      |
| connect-local | WebApplication | only if a public page exists (Q4)  | Organization Prusa Research | Person      |
| pujdu         | WebApplication | https://pujdu.cz                   | Person                      | none        |
| elections     | CreativeWork   | the aktualne.cz article URL        | Organization Economia, a.s. | Person      |
| live-sports   | CreativeWork   | the sport.aktualne.cz URL          | Organization Economia, a.s. | Person      |

The page about a project is the owner's work (`author` = Person on the WebPage). The product often is not: for employer products the organisation is the creator and the owner a contributor. Confirm the client-project rows with the owner (were any built with someone else?).

### Home (English)

```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": "https://vvoloshyn.dev/#website",
      "url": "https://vvoloshyn.dev/",
      "name": "Vyacheslav Voloshyn",
      "inLanguage": ["en", "cs", "ru", "uk"],
      "publisher": { "@id": "https://vvoloshyn.dev/#person" }
    },
    {
      "@type": "ProfilePage",
      "@id": "https://vvoloshyn.dev/#webpage",
      "url": "https://vvoloshyn.dev/",
      "name": "Vyacheslav Voloshyn, fullstack developer in Prague",
      "inLanguage": "en",
      "isPartOf": { "@id": "https://vvoloshyn.dev/#website" },
      "mainEntity": { "@id": "https://vvoloshyn.dev/#person" },
      "dateModified": "2027-01-15"
    },
    {
      "@type": "Person",
      "@id": "https://vvoloshyn.dev/#person",
      "name": "Vyacheslav Voloshyn",
      "alternateName": ["Вячеслав Волошин", "В'ячеслав Волошин"],
      "url": "https://vvoloshyn.dev/",
      "image": "https://vvoloshyn.dev/profile.jpg",
      "jobTitle": "Fullstack developer",
      "worksFor": {
        "@type": "Organization",
        "name": "Prusa Research",
        "url": "https://www.prusa3d.com/"
      },
      "address": {
        "@type": "PostalAddress",
        "addressLocality": "Prague",
        "addressCountry": "CZ"
      },
      "knowsAbout": ["React", "TypeScript", "Next.js", "Node.js", "PostgreSQL", "AWS Lambda"],
      "knowsLanguage": ["en", "cs", "ru", "uk"],
      "sameAs": [
        "https://github.com/slava-voloshyn",
        "https://www.linkedin.com/in/vyacheslav-voloshyn-74ab3b194/"
      ]
    }
  ]
}
```

Notes:

- `dateModified` is the real date the content changed, from the content files. The value above is an example.
- `alternateName` holds only spellings the owner confirms (Q2). Candidates: Вячеслав Волошин (ru), В'ячеслав Волошин (uk), Vjačeslav Vološin and Vjačeslav Vološyn (Czech transliterations).
- `knowsLanguage` lists the languages the owner actually speaks; confirm.
- `worksFor` states the current employer, which the Path section shows anyway (Q12).
- On other locales only the ProfilePage node changes (`url`, `name`, `inLanguage`). Person and WebSite stay identical.

### Project page, client project (Czech, be-fit-prg)

```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": "https://vvoloshyn.dev/cs/work/be-fit-prg#webpage",
      "url": "https://vvoloshyn.dev/cs/work/be-fit-prg",
      "name": "be-fit-prg.cz: rezervace k osobnímu trenérovi",
      "inLanguage": "cs",
      "isPartOf": { "@id": "https://vvoloshyn.dev/#website" },
      "author": { "@id": "https://vvoloshyn.dev/#person" },
      "about": { "@id": "https://vvoloshyn.dev/work/be-fit-prg#project" },
      "primaryImageOfPage": {
        "@type": "ImageObject",
        "url": "https://vvoloshyn.dev/_next/static/media/befit-desk.HASH.webp"
      },
      "breadcrumb": { "@id": "https://vvoloshyn.dev/cs/work/be-fit-prg#breadcrumb" },
      "dateModified": "2027-01-15"
    },
    {
      "@type": "WebApplication",
      "@id": "https://vvoloshyn.dev/work/be-fit-prg#project",
      "name": "be-fit-prg.cz",
      "url": "https://be-fit-prg.cz",
      "applicationCategory": "BusinessApplication",
      "operatingSystem": "Web browser",
      "inLanguage": ["ru", "cs"],
      "creator": { "@id": "https://vvoloshyn.dev/#person" }
    },
    {
      "@type": "BreadcrumbList",
      "@id": "https://vvoloshyn.dev/cs/work/be-fit-prg#breadcrumb",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Vyacheslav Voloshyn",
          "item": "https://vvoloshyn.dev/cs"
        },
        { "@type": "ListItem", "position": 2, "name": "be-fit-prg.cz" }
      ]
    },
    { "@type": "WebSite", "@id": "https://vvoloshyn.dev/#website" },
    { "@type": "Person", "@id": "https://vvoloshyn.dev/#person", "name": "Vyacheslav Voloshyn" }
  ]
}
```

`primaryImageOfPage.url` is the absolute URL of the screenshot as served; take it from the static import (`img.src`) and prefix `SITE_URL`. The last two nodes are references to the full nodes on the home page; include the full Person node on every page if simpler. The breadcrumb has two levels because there is no Work index page; the last item needs no `item` URL.

### Project page, employer product (English, prusa-connect), entity node only

```json
{
  "@type": "WebApplication",
  "@id": "https://vvoloshyn.dev/work/prusa-connect#project",
  "name": "Prusa Connect",
  "url": "https://connect.prusa3d.com",
  "applicationCategory": "UtilitiesApplication",
  "operatingSystem": "Web browser",
  "creator": {
    "@type": "Organization",
    "name": "Prusa Research",
    "url": "https://www.prusa3d.com/"
  },
  "contributor": { "@id": "https://vvoloshyn.dev/#person" }
}
```

### Project page, media work (English, elections), entity node only

```json
{
  "@type": "CreativeWork",
  "@id": "https://vvoloshyn.dev/work/elections#project",
  "name": "Elections 2021: live results",
  "url": "https://zpravy.aktualne.cz/domaci/parlamentni-volby-2021-vysledky/r~fe2b3768280211eca7d3ac1f6b220ee8/",
  "inLanguage": "cs",
  "creator": { "@type": "Organization", "name": "Economia, a.s." },
  "contributor": { "@id": "https://vvoloshyn.dev/#person" }
}
```

Add `datePublished` only with a date the owner confirms.

### Implementation

- Build the graph in one function per page type (`homeJsonLd(locale)`, `projectJsonLd(locale, project)`) that reads the same project data the page renders. No hand-written JSON per page.
- Serialize with `JSON.stringify(...).replace(/</g, '\\u003c')` before putting it in the script tag.
- Validate every page type in the Rich Results Test and the Schema Markup Validator before launch.

---

## 9. Sitemap and robots

### sitemap.ts

One sitemap, every indexable URL in every launched locale, real `lastModified` from content, no hreflang (that lives in HTML). Screenshots added through `images` so project screenshots can appear in image search.

```ts
// src/app/sitemap.ts
import type { MetadataRoute } from 'next';
import { LOCALES, SITE_URL, localePath } from '@/i18n/locales';
import { projects } from '@/content/projects';

export default function sitemap(): MetadataRoute.Sitemap {
  const home = LOCALES.map((l) => ({
    url: SITE_URL + localePath(l),
    lastModified: projects.updatedAt, // newest content date, not build time
  }));
  const work = projects.list
    .filter((p) => p.indexable) // Connect Local stays out until it has content
    .flatMap((p) =>
      LOCALES.map((l) => ({
        url: SITE_URL + localePath(l, `/work/${p.slug}`),
        lastModified: p.updatedAt,
        images: p.screenshots.map((s) => SITE_URL + s.src),
      }))
    );
  return [...home, ...work];
}
```

Leave out `changeFrequency` and `priority`; Google ignores both. Check `next build` output shows `/sitemap.xml` as static (`○`). If Cache Components is enabled and the sitemap uses a request-time value, it turns dynamic; real content dates avoid that.

### robots.ts

```ts
// src/app/robots.ts
import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/api/'] }],
    sitemap: 'https://vvoloshyn.dev/sitemap.xml',
  };
}
```

Delete `public/robots.txt`; a static file and `robots.ts` must not both exist.

Cloudflare currently prepends its managed block to whatever the origin returns. Choose one owner of the policy (Q7):

- Option A (recommended): turn off Cloudflare's managed robots.txt and keep the whole policy in `robots.ts`, versioned with the code. If the owner wants to keep blocking AI training crawlers, add groups for GPTBot, ClaudeBot, Google-Extended, CCBot, Bytespider, Applebot-Extended and meta-externalagent to `robots.ts`. Keep search crawlers for AI answers allowed (OAI-SearchBot, Claude-SearchBot, PerplexityBot): blocking these removes the site from answers when someone asks an assistant about the owner.
- Option B: keep Cloudflare's block and reduce `robots.ts` to the sitemap line and the `/api/` disallow. Accept that the served file has two `User-agent: *` groups (crawlers merge them, so it works, but it is harder to read).

Vercel preview deployments send `X-Robots-Tag: noindex` by default; verify once on a preview URL.

---

## 10. Open Graph images

For the employer audience the link is likely to be pasted into LinkedIn, Slack, Teams or email, so the preview card matters as much as the search snippet.

- One generated image per page and locale with `opengraph-image.tsx` in `src/app/[locale]/` and `src/app/[locale]/work/[slug]/`. 1200 x 630 PNG. Prerendered at build from `generateStaticParams`; check the build route table.
- Design: a sheet from the drawing set. Sheet number (A-01.3), project title in the display face, the localized "kind", the stack line, a cropped screenshot on the right, and a title block with "Vyacheslav Voloshyn · vvoloshyn.dev". Home card: name, tagline, and the register lines.
- Export `alt` per locale, for example "be-fit-prg.cz: booking for a personal trainer, sheet A-01.1".
- Connect Local: text-only card until screenshots are cleared.

Constraints of `ImageResponse` (Satori), from the Next docs:

- Fonts: TTF, OTF or WOFF only, no WOFF2. Variable axes are not reliable; use static instances (an Archivo ExtraCondensed heavy weight for the title, Martian Mono Regular for metadata). Read them with `readFile` at module scope.
- Layout: flexbox and a subset of CSS; no grid.
- Archivo has no Cyrillic. Russian and Ukrainian cards need a Cyrillic-capable title face (Martian Mono has Cyrillic and works for metadata; the title face depends on Q10).
- Screenshot source for the crop: PNG or JPEG files (the repo has PNGs in `public/projects/`), loaded as data at build time.

```tsx
// src/app/[locale]/work/[slug]/opengraph-image.tsx (shape only)
import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { getProject, ogStrings } from '@/content/projects';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const display = await readFile(join(process.cwd(), 'assets/og/Archivo-ExtraCondensed-Black.ttf'));
const mono = await readFile(join(process.cwd(), 'assets/og/MartianMono-Regular.ttf'));

export async function generateImageMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  return [{ id: 'og', alt: ogStrings(locale, slug).alt, size, contentType }];
}

export default async function Image({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const p = getProject(locale, slug);
  return new ImageResponse(<SheetCard project={p} />, {
    ...size,
    fonts: [
      { name: 'Display', data: display, weight: 900, style: 'normal' },
      { name: 'Mono', data: mono, weight: 400, style: 'normal' },
    ],
  });
}
```

Check the exact `generateImageMetadata` and `params` signatures against the installed Next 16 docs when implementing; the shape above shows the intent (localized alt, one image per locale and slug).

---

## 11. Rendering and Core Web Vitals risks

The site's argument is its motion and typography, which are also the main CWV risks. Targets at p75 on mobile: LCP 2.5 s or less, INP 200 ms or less, CLS 0.1 or less.

### Rendering (crawlability)

1. **Real routes, server HTML.** The prototype renders the register from a JS array and opens projects with JS routing. In Next, the register rows, Path, project text and JSON-LD are server components in the initial HTML. Every project is a real URL that renders fully on a direct load. If project sheets open as an overlay on soft navigation (intercepting routes), the direct URL still renders the complete page.
2. **No base64 screenshots.** `design/prototype/build.py` inlines WebP files as data URIs. In production that bloats the HTML (Googlebot reads only the first 2 MB of HTML), defeats caching, delays parsing and hides the images from image search. Use `next/image` with static imports.
3. **Content visible by default.** Googlebot renders with a tall viewport and does not scroll, so scroll-triggered reveals may never fire for it. The CSS default state of every text block is visible. JS adds the pre-animation hidden state only when it will run the animation and motion is allowed. Never use `display: none` or `visibility: hidden` as the waiting state.
4. **Metadata in the first response.** Title, description, canonical, hreflang, robots and JSON-LD come from `generateMetadata` and server components, never from client effects.

### LCP

- On home the LCP element is probably the large display name. If it starts at `opacity: 0` or behind a clip-path reveal, LCP waits for the animation. Paint the name in its final state on first paint; animate decoration around it, or animate from a visible state using transform only.
- The prototype's intro ("revisions", layers spreading apart) must not hold back the first meaningful paint.
- On project pages the LCP is the first screenshot: `next/image` with `preload` (the Next 16 name for the deprecated `priority`), correct `sizes`, AVIF/WebP. Only that one image is preloaded; others lazy-load.
- Self-host fonts with `next/font` (the prototype loads Google Fonts CSS from the Google CDN, which blocks rendering and sends visitor IPs to Google). For Archivo, request only the axes and ranges in use (`axes: ['wdth']`, the weights used) and subsets `latin` and `latin-ext` (Czech diacritics). Preload only the face used above the fold.

### CLS

- **Font swap on huge display text** is the largest shift risk: a fallback with different width moves everything below. Use `next/font` (it generates `size-adjust` fallback metrics), give the hero a fixed line count and line height, and test with the font blocked in DevTools. For a condensed face the automatic fallback width will still differ; tune `adjustFontFallback` or set a manual fallback with `size-adjust` until the hero box keeps its height.
- **Fonts lacking Cyrillic.** Checked against Google Fonts: Archivo covers latin, latin-ext and vietnamese only; Hanken Grotesk covers cyrillic-ext but not basic Cyrillic; Martian Mono covers Cyrillic. On `/ru` and `/uk` the display and body text would render in a system fallback, which breaks the layout and shifts on load. Choose Cyrillic-capable faces for those locales and load them only in those locales (Q10).
- **Pinned sections.** GSAP `pin` inserts spacer padding after hydration, which shifts content. Reserve the space in CSS, or use `position: sticky`.
- **The reduced-motion notice.** The prototype inserts a banner after load when `prefers-reduced-motion` is set. Render it server-side in reserved space, or as a fixed overlay that does not push content.
- **Theme (Film / Cyanotype).** Apply the saved theme from an inline script in `<head>` before first paint, as the prototype does, so there is no flash or reflow after hydration.
- Every image has `width` and `height` (static imports do this).

### INP

- Lenis and GSAP ScrollTrigger run on the main thread. Disable Lenis under `prefers-reduced-motion`, keep it off on touch, and make sure anchor links (`#path`, `#contact`) and keyboard scrolling still work.
- Prefer CSS scroll-driven animations (`animation-timeline: view()` inside `@supports`) for reveals; they run off the main thread where supported. Load GSAP only for the parts that need it, and after the page is interactive.
- View transitions capture snapshots of the old state before the update runs, which delays the next paint after a click. Limit `view-transition-name` to the few elements that morph (the sheet title), and skip the transition under reduced motion.
- Keep the register list and Path as server components; hydrate only the interactive parts (theme switch, language switch, form, motion controllers).
- The contact form shows its pending state immediately on submit; the email sending happens in the server action.

### View transitions

`experimental.viewTransition` in Next 16 is documented as experimental and not recommended for production. Navigation must work fully without it: links are plain `next/link`, pages render without the transition, and the transition is an enhancement on top. CSS cross-document view transitions (`@view-transition { navigation: auto; }`) apply only to full page loads, which App Router soft navigations are not. Either way the SEO impact is neutral as long as the routes are real.

### Measurement

- Keep `@vercel/speed-insights` for field data. The site will probably not have enough traffic for CrUX, so PageSpeed Insights field data may stay empty.
- Run Lighthouse on home and two project pages per locale before launch, throttled mobile, both themes, with and without reduced motion.

---

## 12. Linking

### Internal

- Home register: one link per project, anchor text = title and kind.
- Path: Prusa Research links to Prusa Connect, Connect Farm and Connect Local; Economia links to Elections 2021 and Live Sports Stats. Project pages link back to the matching Path entry (`/#path`, localized).
- Project pages: previous and next sheet, back to the register (`/#work`), and the live product.
- Language switcher: links to the same page in each language (not to the other language's home), as `<a href hreflang lang>`, server-rendered.
- Footer: GitHub and LinkedIn, same URLs as `sameAs`.
- Every page is one click from home; nothing is deeper than two.

### External (earned, low effort)

- GitHub profile: website field = `https://vvoloshyn.dev`. Pinned public repos link to the site in their README where relevant.
- LinkedIn: website field and a Featured link to the site.
- Credits on client sites (be-fit-prg.cz, pulmonology.cz, pujdu.cz if it is a client site) linking to the matching case study, with the owner's name as anchor text, on one page or in the footer. Keyword anchors ("tvorba webu") in site-wide footers can count as link spam and read as advertising; use the name only. Needs client consent (Q6).
- No paid links, directories or link exchanges.

---

## 13. Tools and submission (after launch)

- Google Search Console: verify the domain property through a DNS TXT record in Cloudflare. Submit the sitemap. Inspect home and one project page per locale.
- Bing Webmaster Tools: import from GSC.
- Seznam Webmaster: add the site; Seznam still has a share of Czech search and its crawler is separate.
- IndexNow: optional. Bing, Seznam, Yandex and others support it (not Google). With about forty URLs that change rarely, a one-off submission after launch and after each content change is enough; a small script or a GitHub Action can send the changed URLs.
- `llms.txt`: not needed; no search engine uses it.

---

## 14. Prioritised checklist

### P0: before launch (blocks indexing or causes errors)

- [ ] `LOCALES` array decided (Q1); routes `[locale]` and `work/[slug]` with `generateStaticParams`, `dynamicParams = false`.
- [ ] English unprefixed via rewrites; `/en` paths redirect; old URLs (`/projects`, `/experience`, `/contact`) redirect with 308.
- [ ] No `Accept-Language` or IP redirects.
- [ ] `<html lang>` per locale; `metadataBase`; self-referencing canonical; hreflang full set with `x-default` from `alternatesFor()`.
- [ ] Per-page title and description in every locale, reviewed by a fluent speaker.
- [ ] Register, Path, project text and JSON-LD in server HTML; no base64 images; text visible without JS.
- [ ] JSON-LD for home (WebSite, ProfilePage, Person) and project pages (WebPage, entity, BreadcrumbList); validated.
- [ ] `sitemap.ts` with real dates; `robots.ts`; `public/robots.txt` removed; Cloudflare robots decision made (Q7).
- [ ] Connect Local: `noindex`, out of the sitemap and hreflang sets, or not routed at all, until cleared (Q4).
- [ ] Fonts: Czech diacritics covered; Cyrillic faces chosen for ru/uk (Q10); hero keeps its box when the font swaps.
- [ ] Hero name painted visible on first paint; LCP image on project pages preloaded.
- [ ] `www` redirect switched to permanent in Vercel.
- [ ] Contact copy and all metadata checked for "hire", "freelance", "services", "pricing", "available".

### P1: launch week and first month

- [ ] OG images per page and locale, Cyrillic-capable for ru/uk; check previews in LinkedIn Post Inspector and a Slack paste.
- [ ] GSC (DNS), Bing, Seznam set up; sitemap submitted; URL inspection per locale.
- [ ] GitHub and LinkedIn website fields point to the site.
- [ ] T1: owner checks the name SERP in a private window for each spelling, in Google and Seznam, and notes who else holds those results.
- [ ] Speed Insights and Lighthouse checks pass on mobile in both themes and with reduced motion.
- [ ] Each project page has its technical note and localized screenshot alt text.

### P2: later

- [ ] Client-site credits, with consent (Q6).
- [ ] Image entries in the sitemap verified in GSC.
- [ ] IndexNow submission script.
- [ ] Review GSC queries after three months: which Czech and Cyrillic phrases bring impressions; adjust case-study wording to match real queries, without adding service language.
- [ ] Decide on a writing section (Q8).

---

## 15. Open questions for the owner

1. **Third language.** Russian, Ukrainian, or both? Many Ukrainians live in Czechia (check current figures if it matters for the decision); the be-fit-prg client works in Russian. Both are supported by the routing; each needs reviewed copy for every page before it ships.
2. **Name spellings.** The exact Latin form used in Czech, and which Cyrillic forms (Вячеслав Волошин, В'ячеслав Волошин) and Czech transliterations (Vjačeslav Vološin, Vološyn) to use in titles and `alternateName`.
3. **Path and Contact.** This plan makes them home sections with anchors. If the design needs separate URLs, they get `/path` and `/contact`.
4. **Connect Local.** Publish later when cleared, or publish now with `noindex`? Is there a public product page or repository it may link to?
5. **Projects left out.** PRODUCT.md still names MoveCleanMafia.cz; `constants.ts` also has Centrum Vyber, Discussions and Cool Credit. Are they off the new site for good?
6. **Credits on client sites.** Willing to ask clients for a name credit linking to the case study? It is the strongest link available, and a visible sign of side work on those sites.
7. **AI crawlers.** Keep blocking training crawlers? Move the policy from Cloudflare's managed robots.txt into `robots.ts` (recommended) or keep Cloudflare's?
8. **Writing.** Any appetite for occasional technical notes later? Without them, technical-topic reach is limited to the case studies.
9. **Reviewers.** Who reviews the Czech copy (native speaker), and the Russian and Ukrainian copy?
10. **Cyrillic fonts.** The display face (Archivo) and body face (Hanken Grotesk) have no basic Cyrillic. Pick Cyrillic-capable faces for ru/uk, or accept a different look on those pages.
11. **Facts for markup.** Real dates per project, who else worked on the client projects, and any real metrics the owner can source and is allowed to publish.
12. **Employer in markup.** Is `worksFor: Prusa Research` in the Person JSON-LD fine, and are Prusa project texts and screenshots cleared?

---

## 16. Owner answers

Recorded 2026-12-04. Verification notes come from `design/seo-audit.md`.

- **Name spellings (Q2).** Latin: "Vyacheslav Voloshyn". Russian: "Вячеслав Волошин". Ukrainian: still to be confirmed; the draft "В'ячеслав Волошин" in section 6 stays a draft until then.
- **Credits on client sites (Q6).** The owner states the credit links already exist on be-fit-prg.cz, pulmonology.cz and movecleanmafia.cz. Checked on 2026-12-04: pulmonology.cz and movecleanmafia.cz have a followed footer link "by V.Voloshyn" to `https://www.vvoloshyn.dev/` (the host that currently answers 307). No credit link was found on be-fit-prg.cz. Q6 becomes "correct the existing links and add the missing one", see audit section 5.1.
- **MoveCleanMafia.cz (Q5).** It is the owner's own project and belongs in the project list. It needs a slug, title and description rows, and an entity mapping with the owner as creator; see audit section 5.3.
