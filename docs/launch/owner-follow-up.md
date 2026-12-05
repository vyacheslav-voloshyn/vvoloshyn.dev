# Owner follow-up

What the autonomous run could not do or left for the owner. Tick items off as you finish them.

## 1. Dropped during the run

- [ ] Nothing was dropped. No fallback was used, the contact form is on and SMTP works: two real preview messages were sent.

To turn the form back on after it was switched off, renew the Gmail app password, update `GMAIL_APP_PASSWORD` in Vercel, then set `CONTACT_FORM_ENABLED` to `true` in `src/content/site.ts`.

## 2. Cloudflare dashboard

- [ ] Turn off Email Address Obfuscation (Scrape Shield).
- [ ] Turn off the managed robots.txt, so the site's own `robots.ts` is served.

Check both after the change:

```bash
curl -s https://vvoloshyn.dev/robots.txt | grep -c Content-Signal   # prints 0
curl -s https://vvoloshyn.dev/contact | grep -c email-protection    # prints 0
```

## 3. `www` to apex

- [ ] Confirm `www.vvoloshyn.dev` answers 308 to `vvoloshyn.dev`. If it does not: Vercel, Domains, `www.vvoloshyn.dev`, redirect status 308.

## 4. Czech and Russian copy

- [ ] Read the Czech and Russian copy on the live site. The 22 URLs are the cs and ru pages: home, contact and nine sheets in each locale.

```text
https://vvoloshyn.dev/cs
https://vvoloshyn.dev/cs/contact
https://vvoloshyn.dev/cs/work/be-fit-prg
https://vvoloshyn.dev/cs/work/pulmonology
https://vvoloshyn.dev/cs/work/movecleanmafia
https://vvoloshyn.dev/cs/work/prusa-connect
https://vvoloshyn.dev/cs/work/connect-farm
https://vvoloshyn.dev/cs/work/connect-local
https://vvoloshyn.dev/cs/work/pujdu
https://vvoloshyn.dev/cs/work/elections
https://vvoloshyn.dev/cs/work/live-sports
https://vvoloshyn.dev/ru
https://vvoloshyn.dev/ru/contact
https://vvoloshyn.dev/ru/work/be-fit-prg
https://vvoloshyn.dev/ru/work/pulmonology
https://vvoloshyn.dev/ru/work/movecleanmafia
https://vvoloshyn.dev/ru/work/prusa-connect
https://vvoloshyn.dev/ru/work/connect-farm
https://vvoloshyn.dev/ru/work/connect-local
https://vvoloshyn.dev/ru/work/pujdu
https://vvoloshyn.dev/ru/work/elections
https://vvoloshyn.dev/ru/work/live-sports
```

- [ ] English wireframe labels (NAV, HEADLINE, CTA and others) appear on the cs and ru pages as drafting jargon. Translate them if you want.
- [ ] The English home tagline stays "built & shipped" while cs and ru say "designed and launched". Align them if you want.

## 5. Facts to confirm

Each line gives the current default.

- [ ] Project dates: none are claimed beyond the repository history and spec 5.3.
- [ ] Pujdu stamp date: 2026-12, the day the redirect was checked.
- [ ] Elections sheet: it says nothing about when you worked on it. The linked page is from 2021 and spec 5.3 starts Economia in 2022-03.
- [ ] Connect Farm link chosen in Task 7: `connect.prusa3d.com`. `connect-farm.prusa3d.com` has no page title, and the `prusa3d.com` farm page is titled "Turnkey 3D Printing Farm". The farm screens show BETA while the sheet status says production, as in spec 5.2.
- [ ] `knowsLanguage` lists en, cs and ru. `uk` and a Ukrainian spelling are left out.
- [ ] A photo with the face visible for JSON-LD and Open Graph (spec 5.5).

### Decisions to confirm

- [ ] `connect-printers.webp` in the cleared set shows organisation and location values unblurred. Recheck it against spec 5.10.
- [ ] The title "Connect Local" (spec 5.2) is not a name the public repository uses.
- [ ] be-fit-prg: stack, layers and the period (2026-03 to now) come from the repository that serves the live site, not the one named in spec Appendix A. The credit pull request (spec 5.12) may belong in that repository.
- [ ] Elections: the meta title "Elections 2021: live results on election night" (`design/seo-plan.md`) and the Path line "Election night" sit next to your Economia start in 2022-03. The copy states no dates.
- [ ] GitHub profile: the `sameAs` URL in `design/seo-plan.md`, `github.com/slava-voloshyn`, returns 404. The site uses `github.com/vyacheslav-voloshyn`. `CODEOWNERS` names `@vyacheslav-voloshyn`.
- [ ] `befit-mob.webp`, `farm-orders.webp` and `local-printers.webp` are published under `public/work`, but no sheet shows them (`befit-mob` appears only in a test fixture). Add them to a sheet or remove them.
- [ ] The content validator does not block a bare "available", "k dispozici" or "доступен", because the match is too broad. Task 25 checked those words by hand.
- [ ] `design/board/img/*.webp` (6 thumbnails of public client sites) were committed before the run and sit outside the cleared `design/prototype/img` set. Confirm they may stay public, or remove them.
- [ ] A contact-page Open Graph card exists beyond the plan (A-03).
- [ ] Decorative images (register preview, exploded plate, the portrait beside the name) use `alt=""`.

## 6. Search and profiles

Sources: `design/seo-plan.md` sections 13 and 14.

- [ ] Google Search Console: add the domain property, verify it with a DNS TXT record in Cloudflare, submit the sitemap, inspect home and one sheet per locale.
- [ ] Bing Webmaster Tools: import from Search Console.
- [ ] Seznam Webmaster: add the site.
- [ ] Set the website field on GitHub and LinkedIn to the site.
- [ ] Name search check T1: search each spelling in a private window, in Google and Seznam, and note who else holds the results.
- [ ] Optional: IndexNow, one submission after launch and after each content change.

## 7. Contact

- [ ] The launch test message (subject starts with `[vvoloshyn.dev]`, name "Launch check") is in the `ADMIN_EMAIL` inbox.
- [ ] Rate limit: 3 messages per 10 minutes per address and 30 per hour per server instance. It is in memory and resets on a cold start. Optional later: a Vercel Firewall rate-limit rule.
- [ ] A Vercel Firewall rate-limit rule, or blocking direct `*.vercel.app` access to the form action, would close the forged `cf-connecting-ip` hole: one client posting to the `*.vercel.app` host can use up the global 30 per hour and block the form for an hour.
- [ ] The honeypot field is named `company_website`. Browser autofill could fill it and drop a real message without a sign. Watch for missing mail.
- [ ] The form needs JavaScript. Without it a noscript line points to the address.

## 8. Vercel

- [ ] Confirm Web Analytics and Speed Insights receive data. The project API showed both with a `disabledAt` date while the scripts still answer.
- [ ] `vercel curl` may have created a Protection Bypass for Automation secret. Revoke it in Deployment Protection if you do not want it.

## 9. Merge

- [ ] The merge used the admin bypass of the review rule on `main`.

## 10. Not done, by design

- Client credit pull requests (spec 5.12).
- The process sheet A-01.10 (design, owner approval, build).
- Cleanup of the SEO audit tools (spec 7).

## Also open

- Open Graph cards are generated on the first request after each deploy. Next 16.5 does not prerender them here. The card fonts are vendored in `src/seo/og/fonts` with their OFL licences.
- Beads `vv-e0t` (exploded view fit check: measure before paint, recheck on rotation and window height) and `vv-1y1` (pin elevation image sizes in the validator, move Arrow to the shell).
- Lighthouse on a local production build, 15 runs: Accessibility, Best Practices and SEO 100; Performance 97 to 100 on mobile and 100 on desktop; median mobile LCP about 1.7 to 1.8 s; CLS at most 0.042.
