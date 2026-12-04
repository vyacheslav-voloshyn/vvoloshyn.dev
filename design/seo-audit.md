# SEO audit: vvoloshyn.dev (live site, before the rewrite)

Checked on 2026-12-04 against the production site. Method: the claude-seo `seo-audit` skill (render, sitemap discovery, bounded crawl, `page_checks.py`, `transport_check.py`) plus plain `curl` requests and two local Lighthouse runs. No keyed or paid APIs were used, and the owner's name was not sent to any search or autocomplete service.

This audit is a companion to `design/seo-plan.md`. It does not repeat the plan. It lists what the current site does wrong, marks which of those the plan already covers, and records what the plan missed or has to change.

---

## 1. Verdict

The current site is technically clean (HTTPS, valid sitemap, real 404s, fast on a lab run) but has almost nothing for a search engine to work with: four pages share one title and description, there is no canonical, no structured data and no preview image, the home page has 31 words, and three of the eight project links no longer reach the project. The name query is the only realistic search target, and today the site gives Google no entity signal for it beyond the H1.

**SEO Health Score: 46 / 100** (business type: personal developer portfolio, no local business).

Single biggest lever for the rewrite: per-page metadata, server-rendered case-study text and Person JSON-LD, all already specified in the plan. The audit adds that the existing backlinks need fixing before new ones are sought.

Top blockers:

1. Duplicate title and description on every page, no canonical, no JSON-LD (plan sections 3, 5, 6, 8).
2. The only backlinks the site has point at `https://www.vvoloshyn.dev/`, which answers with a temporary 307 (plan lists the 307, not that the backlinks depend on it).
3. be-fit-prg.cz carries no credit link, contrary to what the owner expected.
4. pujdu.cz and vyber.centrum.cz redirect to the centrum.cz portal and cool-credit.cz times out; the plan still treats pujdu.cz as a live product.
5. Cloudflare email obfuscation rewrites every email link into `/cdn-cgi/l/email-protection`, which crawls as a 404 and shows `[email protected]` as the visible text on the Contact page.

---

## 2. Coverage and data limitations

| Item                                                         | Value                                                                                                                                                                                                                                                  |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Pages crawled                                                | 5 (4 HTML pages plus `/cdn-cgi/l/email-protection`, 404). Crawl complete, not truncated, 0 errors.                                                                                                                                                     |
| Sitemap URLs                                                 | 4, all 200 and all in the crawl                                                                                                                                                                                                                        |
| Robots                                                       | Reachable, crawling allowed for `*` and Googlebot                                                                                                                                                                                                      |
| Rendering                                                    | Raw HTML. The skill's renderer found no SPA gap: text is in the server HTML.                                                                                                                                                                           |
| Lighthouse                                                   | Local Lighthouse 12.6, mobile preset, one run each on `/` and `/projects`. Lab data only.                                                                                                                                                              |
| PageSpeed Insights                                           | Not run: the keyless public endpoint returned "Quota exceeded" for the shared project.                                                                                                                                                                 |
| CrUX field data, GSC, GA4, Bing                              | Not available (keyed or account-bound, excluded by the brief)                                                                                                                                                                                          |
| Keyword volumes, difficulty, ranks                           | Not measured. No numbers appear in this report.                                                                                                                                                                                                        |
| Competitor snapshot, name SERP, assistant grounding check    | Not run. They would send the owner's name or site-derived keywords to search services. The plan's owner task T1 (manual name check in a private window) covers the name SERP.                                                                          |
| DataForSEO, Moz, backlink indexes, Common Crawl link metrics | Not used. Backlinks were verified only on the three client sites named in the brief.                                                                                                                                                                   |
| Skill outputs not produced                                   | `audit-data.json` and its validation, the fix kit, `ACTION-PLAN.md`, screenshots and the visual pass, the agentic check. The brief asked for one report file, and the plan already holds the ready-to-paste code (metadata, JSON-LD, sitemap, robots). |

---

## 3. Weighted score

Scores are judgement on observed evidence, not tool output, except where a Lighthouse number is cited.

| Category            | Weight | Score | Points                  | Main reason                                                                                                                                                   |
| ------------------- | ------ | ----- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Technical SEO       | 22     | 62    | 13.6                    | HTTPS, sitemap, 404s fine. No canonical, temporary www redirect, email-protection 404 links, build-time `lastmod`, no security headers beyond HSTS.           |
| Content quality     | 23     | 35    | 8.1                     | Home has 31 words of generic copy. Project entries are two-line blurbs. Three projects point to dead sites. Contact copy contradicts the planned positioning. |
| On-page SEO         | 20     | 40    | 8.0                     | One title and one 55-character description on every page. All project links read "Visit". `/projects` jumps from H1 to H3.                                    |
| Schema              | 10     | 0     | 0                       | No JSON-LD on any page.                                                                                                                                       |
| Performance (lab)   | 10     | 85    | 8.5                     | Lighthouse performance 99 on `/`, 94 on `/projects`; LCP 2.2 s and 3.1 s. The `/projects` LCP image is lazy-loaded.                                           |
| AI search readiness | 10     | 45    | 4.5                     | Search and AI-search crawlers are allowed and the text is server-rendered, but there is no entity data and very little text to cite.                          |
| Images              | 5      | 60    | 3.0                     | Alt text present everywhere. No `og:image`. LCP image lazy on `/projects`; Lighthouse estimates 145 KiB of image savings there.                               |
| **Total**           | 100    |       | **45.7, rounded to 46** |                                                                                                                                                               |

---

## 4. What the current site does wrong, and whether the plan covers it

"Plan" points to the section of `design/seo-plan.md` that already fixes it. Items marked **missed** are explained in section 5.

### Technical

| Finding                                                                                           | Evidence                                                                                                                                                                                                                | Plan                                                                          |
| ------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| No canonical on any page                                                                          | `page_checks.py`: `canonical_status: missing`; `/?utm=1` also returns 200 with no canonical                                                                                                                             | Covered, section 5                                                            |
| `www` returns 307 to the apex                                                                     | `curl -sI https://www.vvoloshyn.dev/` → `HTTP/2 307`                                                                                                                                                                    | Covered as a P0 item, but its weight is higher than the plan assumes: see 5.1 |
| Sitemap `lastmod` is the build time, with `changefreq` and `priority`                             | All four URLs: `2026-09-20T08:25:34.909Z`, `monthly`, `1`/`0.8`                                                                                                                                                         | Covered, section 9                                                            |
| robots.txt is Cloudflare's managed block plus a second `User-agent: *` group                      | Fetched file, 30 disallowed training bots, then `User-agent: * / Allow: /`                                                                                                                                              | Covered, section 9 and Q7                                                     |
| Lighthouse marks robots.txt invalid                                                               | "Unknown directive" on line 31, `Content-Signal: search=yes,ai-train=no,use=reference`. Google ignores unknown lines, so this is cosmetic. It is one more reason for option A in Q7.                                    | Partly: see 5.6                                                               |
| Cloudflare email obfuscation                                                                      | Every page links to `/cdn-cgi/l/email-protection#...` (crawled as 404), loads `/cdn-cgi/scripts/.../email-decode.min.js`, and the Contact page's visible email text in the HTML is `[email protected]`                  | **Missed**, 5.4                                                               |
| Security headers                                                                                  | Only `strict-transport-security: max-age=63072000` (no `includeSubDomains`). No CSP, `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`/`frame-ancestors`, `Permissions-Policy`. Not a ranking factor; Low. | **Missed**, 5.7                                                               |
| No web manifest; invalid `<link rel="android-chrome-192x192">` and `rel="android-chrome-512x512"` | `/site.webmanifest` and `/manifest.webmanifest` are 404; those `rel` values are not link types                                                                                                                          | **Missed** (Low), 5.7                                                         |
| `/en`, `/cs` return 404                                                                           | `curl`                                                                                                                                                                                                                  | Covered, section 4                                                            |
| HTTP to HTTPS                                                                                     | 308, one hop, same host                                                                                                                                                                                                 | Fine, keep                                                                    |
| 404 page                                                                                          | Real 404 status with `noindex`, but it carries the shared site title                                                                                                                                                    | Fine; plan section 4 handles `not-found`                                      |
| TLS                                                                                               | TLS 1.3, Google Trust Services cert, SAN covers apex and `*.vvoloshyn.dev`, 52 days to expiry (auto-renewed by Cloudflare)                                                                                              | Fine                                                                          |

### Content and on-page

| Finding                                                           | Evidence                                                                                                                                                                                                              | Plan                                                                                                                |
| ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Same title and description on all four pages                      | "Vyacheslav Voloshyn \| Web Developer" / "Personal website of Vyacheslav Voloshyn - Web Developer" (55 characters)                                                                                                    | Covered, sections 3 and 6                                                                                           |
| Home page is thin and generic                                     | 31 words: "I build exceptional digital experiences that combine creativity with technical expertise..." No mention of Prague, the work, or any project                                                                | Covered by the home content in section 7                                                                            |
| Project entries are blurbs on one page, with no page of their own | `/projects`: nine H3 cards, one or two sentences each, 244 words in total                                                                                                                                             | Covered, sections 4 and 7                                                                                           |
| All outbound project links have the anchor text "Visit"           | `/projects` HTML, eight links                                                                                                                                                                                         | Covered for internal links (section 12). The project pages' links to the live product should also name the product. |
| Three of eight project links no longer reach the project          | `pujdu.cz` → 302 to `https://www.centrum.cz`; `vyber.centrum.cz` → 302 to `https://www.centrum.cz/`; `cool-credit.cz` resolves but the HTTPS connection times out (20 s)                                              | **Missed** for pujdu.cz, 5.2                                                                                        |
| Contact copy conflicts with the plan                              | Contact H1 "Get in Touch", body "Have a project in mind or want to discuss a potential collaboration?", location "Remote, Worldwide". The plan's titles say "in Prague" and its P0 copy check forbids offer language. | **Missed** as an explicit item, 5.5                                                                                 |
| `/projects` heading order                                         | H1 "Projects" then H3 cards, no H2 (Lighthouse `heading-order` fails)                                                                                                                                                 | Not mentioned; small, 5.7                                                                                           |
| Experience page heading "Data Analytic"                           | Typo for "Data Analyst" in the visible job title                                                                                                                                                                      | Content fix for the Path section                                                                                    |

### Schema, social and images

| Finding                                                                                             | Evidence                                                                                        | Plan                                                                    |
| --------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| No JSON-LD                                                                                          | 0 `application/ld+json` blocks on all pages                                                     | Covered, section 8                                                      |
| No `og:image`, `twitter:card` is `summary`, no `og:url`                                             | Home `<head>`                                                                                   | Covered, sections 6 and 10                                              |
| `/projects` LCP image is lazy-loaded                                                                | Lighthouse `lcp-lazy-loaded` fails; LCP 3.1 s on the be-fit-prg screenshot (`loading="lazy"`)   | Covered: section 11 preloads the first screenshot                       |
| Screenshots oversized for their slot                                                                | Lighthouse `uses-responsive-images` 45 KiB, `image-delivery-insight` 145 KiB on `/projects`     | Covered by `next/image` with correct `sizes` (section 11)               |
| Profile photo served via `fill` with `sizes="(max-width: 768px) 100vw, 50vw"` and no intrinsic size | `page_checks.py`: `images-missing-dimensions`. CLS was 0.003 in the lab, so no real harm today. | The prototype has no profile photo; check whether the rewrite keeps one |

### Performance (lab, mobile, one run)

| Page        | Perf | SEO | A11y | LCP                     | TBT   | CLS   | Weight  |
| ----------- | ---- | --- | ---- | ----------------------- | ----- | ----- | ------- |
| `/`         | 99   | 92  | 100  | 2.2 s (hero paragraph)  | 40 ms | 0.003 | 369 KiB |
| `/projects` | 94   | 92  | 98   | 3.1 s (lazy screenshot) | 0 ms  | 0     | 521 KiB |

The SEO score of 92 is the robots.txt `Content-Signal` line on both pages. About 90 KiB of unused JavaScript and 14 KiB of legacy polyfills on each page. The current site is light; the rewrite's motion work (GSAP, Lenis, display fonts) will be heavier, so the plan's section 11 budget matters more than anything on today's site.

---

## 5. What the plan missed or has to change

### 5.1 The existing backlinks run through the temporary www redirect

Verified on 2026-12-04:

| Site              | Credit link                                                                                                       | Followed?                                                                                                             | Where                                                                                                                                                                                                                          |
| ----------------- | ----------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| pulmonology.cz    | `<a href="https://www.vvoloshyn.dev/" rel="noopener noreferrer" aria-label="Developer website">by V.Voloshyn</a>` | Yes. No `nofollow`, `sponsored` or `ugc`; pages are `index, follow`; no `X-Robots-Tag` header; link is in server HTML | Footer of every sampled page (`/cs`, `/cs/clinic`, `/cs/services`, `/cs/our-team`, `/cs/news`, `/en`). Sitemap lists 41 URLs.                                                                                                  |
| movecleanmafia.cz | `<a href="https://www.vvoloshyn.dev/" rel="noopener noreferrer">by V.Voloshyn</a>`                                | Yes, same checks                                                                                                      | Footer of every sampled page (`/cs`, `/cs/services`, `/cs/contact`, `/cs/reservation`, `/cs/service/moving`, `/en`). Sitemap lists 22 URLs.                                                                                    |
| be-fit-prg.cz     | **None found**                                                                                                    | n/a                                                                                                                   | No occurrence of "voloshyn" in the server HTML of all four sitemap URLs (`/ru`, `/cs`, `/ru/privacy`, `/cs/privacy`) or in the browser-rendered `/ru`. The footer ends with "Iana Stepanova · IČO ..." and the theme switcher. |

Consequences for the plan:

- Both working credits point to `https://www.vvoloshyn.dev/`, the host that returns 307. A temporary redirect still passes signals in Google's current handling, but it leaves the canonical choice to Google and is the wrong signal for a permanent move. The 308 switch in Vercel moves from "tidy-up" to "protect the only links the site has". Better still, change the `href` on both sites to the apex, and later to the matching case study.
- The plan's Q6 and P2 item ("Client-site credits, with consent") is partly done already. Replace it with: fix the two existing links (apex or case-study URL, full name as anchor text instead of "by V.Voloshyn", drop the `aria-label` on pulmonology.cz so the accessible name matches the visible text), and add the missing one on be-fit-prg.cz.
- The anchor "by V.Voloshyn" in a site-wide footer is a name anchor, which matches the plan's rule (no keyword anchors). Fine to keep the footer placement.
- Sitewide footer links from two small sites are a weak signal on their own. They help the name query mostly by tying the domain to the name; the Person JSON-LD and GitHub/LinkedIn website fields do more.

### 5.2 pujdu.cz is gone

`https://pujdu.cz` answers 302 to `https://www.centrum.cz`. The plan uses pujdu.cz as a live product in three places: strategy point 4 (section 2), the entity mapping (`url: https://pujdu.cz`, section 8) and the credit list (section 12). Decide with the owner:

- If the product is retired: keep the case study as a record, drop `url` from its JSON-LD entity (or point it to an archived copy), link to nothing live, and remove it from the credit list.
- pujdu.cz redirects to the same portal as vyber.centrum.cz (centrum.cz), which suggests it belonged to the portal's publisher rather than the owner's own. The plan's entity mapping lists the owner as `creator`; confirm who owns it.
- Centrum Vyber and Cool Credit (both in `constants.ts`, neither reachable) need no case study unless the owner wants them as history.

### 5.3 MoveCleanMafia.cz is the owner's own project and belongs in the list

The owner confirmed this (see "Owner answers" in the plan). The plan needs:

- A slug (`movecleanmafia` fits the others) added to section 4's slug list, the section 6 title table, and the section 8 entity mapping.
- Entity mapping: the owner is `creator`, not a contributor for a client. It is a moving and cleaning service in Prague, so the project page describes what was built (booking flow, multilingual site), not the service, to keep it clear of offer language.
- URL counts: section 13 assumes "about forty URLs"; with nine projects it is nine plus home, times the launched locales.
- It already links back to the site (5.1), so it is the easiest credit to point at its own case study.
- Side note on that site, outside this audit's scope: `/cs` sends `<html lang="en">` and repeats the hreflang block twice, and Ukrainian lives under `/ua` (the hreflang value is correctly `uk`). Worth fixing in that repo since it is the owner's.

### 5.4 Cloudflare email obfuscation

Cloudflare Scrape Shield rewrites any email address in the HTML. Today that produces a `/cdn-cgi/l/email-protection#...` link on every page (a 404 for crawlers and an extra crawl path), an extra render-time script, and the literal text `[email protected]` in the Contact page HTML. The rewrite plans a contact form, but if it shows an address anywhere (footer text or a `mailto:` link), the same rewrite applies. Whether it also touches an `email` value inside Person JSON-LD is unverified; check on a preview behind Cloudflare. Pick one:

- Turn off Email Address Obfuscation in Cloudflare (Scrape Shield) and accept the address being public, or
- Show no plain address at all and rely on the form.

Add the decision to the P0 list and to Q7's Cloudflare settings review.

### 5.5 Contact copy and location

The live Contact page says "Remote, Worldwide" and invites projects and collaboration. The plan's metadata says "fullstack developer in Prague", and its P0 check forbids "hire", "freelance", "services", "available". The rewrite should not carry over any of today's Contact or home copy; that is implied by the plan but not stated. Also keep the location consistent across the site, the Person JSON-LD (`homeLocation`/`address` Prague), LinkedIn and GitHub, because a name query is checked against those profiles.

### 5.6 robots.txt validity

Option B in Q7 (keep Cloudflare's block) leaves the `Content-Signal` line, which Lighthouse reports as invalid and which is the only failed audit behind its SEO score of 92. Harmless for Google, but anyone auditing the new site will see it. This tips Q7 further towards option A. Cloudflare's block also leaves `ai-input` unset (neither granted nor refused) and does not block OAI-SearchBot, PerplexityBot or Claude-SearchBot, which matches the plan's intent.

### 5.7 Smaller items not in the plan

- Security headers: set `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `frame-ancestors 'none'` (or `X-Frame-Options: DENY`) and a basic CSP in `next.config` `headers()`. Add `includeSubDomains` to HSTS once every subdomain is HTTPS. Not ranking factors; they show up in every third-party audit of a developer's site.
- Replace the invalid `rel="android-chrome-*"` links with `app/manifest.ts`; Next generates the `<link rel="manifest">`.
- Heading levels on project and list pages: no H1 to H3 jumps.
- `og:url` is absent today. The plan sets it through `openGraph.url`; check it appears.
- Vercel Analytics and Speed Insights scripts are loaded today (`/_vercel/insights/script.js`, `/_vercel/speed-insights/script.js`). Keep Speed Insights as the plan says; check the rewrite still loads it after the move.

---

## 6. Things checked that need no action

- Search crawlers (Googlebot, Bingbot, SeznamBot) are allowed; nothing indexable is disallowed.
- The text is in the server HTML; no JavaScript is needed to read any page.
- Real 404 status for unknown paths, with `noindex`.
- One H1 per page; all images have alt text.
- GitHub and LinkedIn URLs on the site match the `sameAs` values in the plan.

---

## 7. Recheck after launch

Target date: four weeks after the rewrite ships. These checks verify the fixes above; the plan's section 14 covers the rest.

- `curl -sI https://www.vvoloshyn.dev/` returns 308 or 301.
- `curl -s https://pulmonology.cz/cs | grep -o 'href="[^"]*vvoloshyn[^"]*"'` and the same for movecleanmafia.cz and be-fit-prg.cz show the apex or case-study URL.
- `curl -s https://vvoloshyn.dev/ | grep -c cdn-cgi` returns 0.
- `curl -s https://vvoloshyn.dev/robots.txt` has one `User-agent: *` group and no `Content-Signal` line (if option A).
- `curl -sI https://vvoloshyn.dev/ | grep -i 'content-security\|nosniff\|referrer-policy'` shows the three headers.
- Lighthouse SEO 100 on home and one project page per locale.
- No project page links to pujdu.cz, vyber.centrum.cz or cool-credit.cz as a live product.
