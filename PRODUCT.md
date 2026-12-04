# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Full rewrite on a fresh Next.js 16 project (Tailwind 4; motion, GSAP and Lenis for animation), deployed on Vercel. Chosen by the owner over Astro and TanStack Start.

## Users

Two audiences reach the site, and it must serve both without naming either:

- Prospective clients, mostly small and mid-size Czech businesses, judging whether this person can build their website or web app.
- Prospective employers and recruiters, often international, judging engineering level and craft.

A third reader is the current employer. Nothing on the site may read as "looking for a job" or "taking side work".

## Product Purpose

Personal site of Vyacheslav Voloshyn, a Prague-based fullstack developer. It shows what he builds and how well, so that a client wants to hire him for a project and an employer wants to hire him for a role. Success means a visitor remembers him and writes to him.

## Positioning

One person who carries the whole chain: from data and idea through interface to production. Backed by a real path: data analyst (Jumpshot), PHP/React on fintech (Cool Credit), React/TypeScript in a media house (Economia: election infographics, live sports stats, comments), fullstack at Prusa Research; plus Pujdu.cz (an Economia product, now closed) and client products shipped end to end (be-fit-prg.cz booking with Telegram reminders, Pulmonology.cz, MoveCleanMafia.cz).

## Capabilities and Constraints

- Pages: home, selected work, experience, contact form (sends email server-side).
- Languages: English, Czech and Russian, all three at launch.
- No "open to work", "available for freelance", "hire me", services or pricing pages.
- Contact is a neutral invitation to write, equally fitting a client, a recruiter or a colleague.

## Brand Commitments

- Tone: bold, chosen by the owner over a restrained minimal look.
- The site itself is the main proof of craft; design and motion quality carry more weight than sales copy.

## Evidence on Hand

- Project screenshots in `public/projects/` (9 projects) and live demo links in `src/components/projects/constants.ts`.
- Work history in `src/components/sections/constants.ts`.
- Profile photo `public/profile.jpg`.
- No testimonials, client logos, metrics or press exist. Do not invent them.

## Product Principles

- Show, do not claim: every statement is backed by a shipped project or a live demo.
- Implicit dual audience: framing serves clients and employers at once and names neither.
- Craft is the argument: the site's own interaction quality is the strongest proof.
- Respect the visitor: fast, accessible, and calm under `prefers-reduced-motion`.

## Accessibility & Inclusion

WCAG 2.2 AA. All motion has a reduced-motion fallback. Three-language content must not break layout.
