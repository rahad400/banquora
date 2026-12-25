# BANQUORA — Agent Instructions (Antigravity / any AI agent)

Read this file first, then `dosc/guides/ANTIGRAVITY_START.md`, then requirements.

## Final identity (supersedes FEASTORA everywhere)
- Brand: **BANQUORA** — "Where Every Event Becomes a Banquet"
- FEASTORA / CaterPro are old names. Never use them in UI, code, seed data, IDs (use BK- not FST-), emails, or docs. Project folder is now C:\projects\banquora (Turborepo).
- Audience: worldwide. Assignment 10 (CAT_0015) rules still apply.
- Final colors: burgundy / cream / gold (Stitch design). Charcoal-black/gold was exploration only — do NOT use it.
- Navbar label: **Catering Services** (exact, assignment). Dark mode toggle on public navbar + dashboard headers.
- Prices: world pricing $12 / $20 / $32 / $45 per guest. Filter Min $10 Max $50. Every total = price x guests, show per-person rate under totals. Decide $25/$28 packages: reprice to nearest tier ($20/$32) unless owner says keep.
- Payment: NO advance, NO quotation/negotiation/partial, NO manual Mark as Paid. Pay only after event Completed. UI text: generic "Card Payment / Secure Checkout" — never show Stripe/SSLCommerz name in UI. Assignment version: BDT + SSLCommerz in code/readme; worldwide later Stripe/multi-currency. Stripe test mode must be disclosed in viva/readme if used.
- Package cards: PC 3 / tablet 2 / phone 1. Small cards: PC 4 / tablet 3 / phone 2. KPI rows must not leave orphan card.
- Tables: inside card, no truncated names/packages/locations (wrap 2 lines), max 2 visible action buttons + "..." dropdown for rest, dropdowns closed by default, mobile table scrolls inside itself.
- Upload fields for photos (never photo URL inputs). Real/meaningful data only, one consistent demo dataset across all screens (counts, revenue, names, min-guests, menu counts, same-ID amounts identical).
- Remove all dev controls from UI: state toggles, Test Error, Preview Stage/Validation buttons.
- Hero: PC full background image, people + open food clear (not blur, not covered), headline readable. Different relevant image per page, same burgundy/cream/gold family. No repeated/similar images.
- Code simple/readable for a learner, explicit TypeScript types, no any/@ts-ignore, fast UI (optimistic, no extra refetch), toast on every create/update/delete/approve/reject/payment/auth action.
- Never ask owner to send passwords/OTP/API keys in chat. Keys go in .env by owner himself. Never touch/commit .env.
- Commits: client 20 meaningful + server 12 meaningful.
- Design source: Google Stitch project https://stitch.google.com/projects/10493662473272816899 (34 screens + 404 screen 09). Images/logos collected in `dosc/design/images-logos/` in this repo.
- Before coding a page, match its Stitch screen. Fix list: `dosc/design/DESIGN_AUDIT_2026-12-23.md`.

## Update 2026-12-23 night
- Next.js client: `apps/web/` (Turborepo monorepo, app/ + lib/ at app root, no src/) (TypeScript, Tailwind, App Router, src-dir). Express server to create: `apps/server/`.
- Images/logos: `apps/web/public/images/` meaningful names, list in `dosc/design/IMAGE_NAMES.md`. Hero hero-banquora-buffet.jpg, logo light/dark, auth bg. Screens: `dosc/BANQUORA-UI.fig` (34 frames, 8.1MB) + Stitch project online.
- Figma file "BANQUORA UI" created https://www.figma.com/design/ohDy86KymtVkd1zpA9s3H0/BANQUORA-UI but 0 frames: Stitch daily Figma export limit hit 2026-12-23, code.to.design free key 10 calls unused. Retry Stitch Figma copy batches of 8 after limit reset, paste in Rahad's own browser.
- INSTALL RULE: Antigravity installs all needed packages/tools itself (client + server), verifies build, reports list. Do not make Rahad run install commands. Only secrets/.env, OAuth console, payment account, submission are his. Package list: dosc/guides/ANTIGRAVITY_START.md.


## Monorepo paths (updated 2026-12-24)
Project: `C:\projects\banquora` Turborepo. Client `apps/web` (Next.js, app/ + components/ + lib/ at app root, no src/). Express server to create `apps/server`. Docs `dosc/` (user spelling). Images go `apps/web/public/images/`, code names `apps/web/lib/images.ts` (`@/lib/images`). Screens `dosc/BANQUORA-UI.fig`. Requirements: `dosc/requirements/CLIENT_REQUIREMENTS.md`. Do not use old ass-10/FEASTORA/client/server paths.
