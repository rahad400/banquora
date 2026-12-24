# BANQUORA — Frontend Docs

Client: Next.js App Router + React + TypeScript + Tailwind CSS.
`dosc/AGENTS.md` final decisions override older docs. Design source: Stitch https://stitch.google.com/projects/10493662473272816899 (34 screens). Audit: `dosc/design/DESIGN_AUDIT_2026-12-23.md`. Assets: `apps/web/public/images/` + `dosc/design/IMAGE_NAMES.md`.

## Brand / design tokens
- BANQUORA — Where Every Event Becomes a Banquet. Never FEASTORA/CaterPro in UI.
- Colors: deep burgundy (primary/sidebar/CTA dark), warm cream (page bg), champagne/brass gold (accent, price, icons), charcoal-brown text, soft blush borders. Charcoal-black theme was exploration only, do not use.
- Serif display headings, clean sans body. Rounded cards, soft shadow, generous spacing, premium not crowded.
- Dark mode toggle: public navbar + every dashboard header, persisted (localStorage + class), no flash. Dark = deep burgundy-charcoal bg, cream text, gold accent stays.
- Logo: cloche icon + BANQUORA text (see images-logos/logo-banquora-dark.png / light.png). No white box behind logo.

## Routes (34 screens)
Public: `/` Home, `/packages` Catering Services (navbar exact label), `/packages/[id]`, `/about`, `/contact`, `/login`, `/register`, `/ai-assistant`, `not-found.tsx` 404, `/unauthorized` 403
Customer: `/dashboard`, `/dashboard/explore`, `/dashboard/bookings`, `/dashboard/bookings/[id]`, `/dashboard/payments`, `/dashboard/profile`
Manager: `/manager`, `/manager/packages`, `/manager/packages/create`, `/manager/packages/[id]`, `/manager/packages/[id]/edit`, `/manager/requests`, `/manager/requests/[id]`, `/manager/events`, `/manager/payments`, `/manager/profile`
Admin: `/admin`, `/admin/managers`, `/admin/customers`, `/admin/packages`, `/admin/categories`, `/admin/bookings`, `/admin/transactions`, `/admin/profile`
Protected routes: role guard server-side + proxy cookie guard; reload private route must stay logged in; wrong role -> /unauthorized; signed-out -> /login?callbackUrl=

## Layout rules
- Public navbar: logo, Home, Catering Services, About, Contact, AI Assistant, dark toggle, Login/Register or Dashboard/Logout, gold Book Now. Mobile drawer menu.
- Hero (PC): full background image, people + open food clear in focus, not covered/blurred, dark burgundy overlay left, serif headline gold italic word, Explore Catering Services + Talk to AI Assistant, trust line, search bar (location/event/guests/date). Mobile: same image cropped, headline smaller, buttons full-width stacked, text readable.
- Package cards: PC 3 / tablet 2 / phone 1. Card: image, category pill, title, rating, min guests, dishes, price/guest gold, View Details. No advance payment badge where relevant.
- Small cards (category/KPI/steps): PC 4 / tablet 3 / phone 2. KPI row never orphan card (5 KPI = redesign to 4 or 3+2 intentional).
- Dashboard: burgundy sidebar (logo, nav, bottom brand card), topbar search + bell + dark toggle + avatar menu. Page title in page, description under title.
- Tables: inside card, never overflow page; wrap names/packages/locations 2 lines, no "..." truncation; status pills full text; max 2 visible action buttons + "..." dropdown (rest inside, closed by default, must not cover rows badly); mobile table scrolls inside itself; pagination clean.
- Different relevant image per page, same burgundy/cream/gold light family, no repeated/similar images, no floating card covering hero food.

## Data / pricing display
- World prices $12/$20/$32/$45 per guest, filter Min $10 Max $50, sort actually sorts, counts/pagination text must match results.
- Total = pricePerGuest x guests, show per-person rate under total. Server recalculates; client display only.
- One consistent demo/seed dataset: counts, revenue, names, min-guests, menu counts, same-ID amounts identical on every screen. Booking IDs BK-xxxx (never FST-).
- Real data from API only in final app; no fake stats/testimonials left as final; placeholder contact/address must be replaced.
- Payment UI: "Card Payment / Secure Checkout" only, never Stripe/SSLCommerz name. Pay button only on Completed + unpaid. No advance/partial/quotation UI, no Mark as Paid button anywhere.
- Booking status flow UI: Pending -> Confirmed -> Preparation -> In Progress -> Completed -> Paid. Cancel button only Pending. Review form only Completed+Paid.

## Forms / interaction
- Upload fields for all photos (package, profile, category) with preview — never photo URL input.
- Register: name/email/photo/password, role fixed Customer (no role selector). Login: email/password + Google. Password rules + show/hide, autocomplete attributes.
- Toast success+error on every create/update/delete/approve/reject/cancel/pay/review/profile/auth action. No toast on passive navigation/search/filter/theme.
- Fast feel: optimistic updates for toggles/actions, pending spinner on button, no full page refresh / extra refetch after click, debounced search, lazy images, skeleton loading, empty states with action, error states with retry.
- No dev controls in UI: no state toggles, Test Error, Preview Stage/Validation buttons.
- Confirm dialog before delete/reject/cancel. Accessible labels, focus states, contrast in light+dark.

## Code structure (simple, learner-readable)
```
apps/web/
  app/            routes above + api/auth
  components/     shared/ (Navbar, Footer, Logo, ThemeToggle), home/, packages/, dashboard/, ui/
  lib/            api client, auth client, format money/date, constants (price tiers, categories)
  types/          Package, Booking, User, Payment, Review (explicit types, no any)
```
- Explicit TypeScript types everywhere, no any/@ts-ignore. Small components, clear names, no overengineering.
- API base from NEXT_PUBLIC_API_URL, fallback production server URL. Send JWT/BetterAuth session as architecture doc says; never trust role from client for authorization display beyond UI hiding.
- 20 meaningful client commits. Typecheck + lint + build pass before deploy. Verify live mobile/tablet/PC after deploy.

## Assets update 2026-12-23
Next.js client installed at `apps/web` (TypeScript/Tailwind/App Router/src-dir). Images/logos copied to `apps/web/public/images/` with meaningful names — full list in `dosc/design/IMAGE_NAMES.md`. Use `/images/hero-banquora-buffet.jpg` hero, `/images/logo-banquora-light.png` navbar, `/images/logo-banquora-dark.png` sidebar/footer, `/images/auth-banquora-bg.png` auth pages. Do not use Stitch screen.png screenshots as site images.
Image short name + code name + konta kothay use hobe: `dosc/design/IMAGE_NAMES.md` table. Code-e `import { IMAGES } from "@/lib/images"` kore `IMAGES.hero`, `IMAGES.logoLight`, `IMAGES.weddingBiryani` evabe use koro, hardcode path na.
Install rule: Antigravity installs client packages itself (better-auth, framer-motion, lucide-react, sonner, recharts, zod/react-hook-form as needed — full list in ANTIGRAVITY_START.md), verifies build, reports. Owner does not run install commands.


## Monorepo paths (updated 2026-12-24)
Project: `C:\projects\banquora` Turborepo. Client `apps/web` (Next.js, app/ + components/ + lib/ at app root, no src/). Express server to create `apps/server`. Docs `dosc/` (user spelling). Images go `apps/web/public/images/`, code names `apps/web/lib/images.ts` (`@/lib/images`). Screens `dosc/BANQUORA-UI.fig`. Requirements: `dosc/requirements/CLIENT_REQUIREMENTS.md`. Do not use old ass-10/FEASTORA/client/server paths.
