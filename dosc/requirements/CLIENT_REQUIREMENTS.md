# BANQUORA — Client Requirements (Assignment 10, CAT_0015 CaterPro)

> Recreated 2026-12-24 from Assignment 10 (CAT_0015 CaterPro catering platform) + Rahad's final decisions. The original file was lost when the old ass-10 folder was cleared; this is not the original verbatim. Where assignment examples and Rahad's final decisions conflict, the **Final override** notes win. `dosc/AGENTS.md` overrides this file if they ever conflict.

## 1. Brand and audience
- Brand: **BANQUORA** — tagline "Where Every Event Becomes a Banquet".
- Assignment mapping: BANQUORA = CaterPro, Assignment 10, category CAT_0015. State this in the submission README.
- FEASTORA and CaterPro are old names. Never use them in UI, code, seed data, IDs, or emails. Booking IDs use **BK-**, never FST-.
- Audience: worldwide (Rahad: "ami puro world ar jono banabo"), premium positioning, English UI.

## 2. Tech stack
- Client: Next.js (App Router, TypeScript, Tailwind) in `apps/web` of the Turborepo monorepo at `C:\projects\banquora` (app/ + components/ + lib/ at app root, no src/).
- Server: Express + TypeScript in `apps/server` (to create), separate from the client.
- Database: MongoDB.
- Auth: BetterAuth + JWT role-based access control (RBAC). Roles: **Customer, Manager, Admin**. Register creates Customer only — no role selector on the register page. Manager/Admin accounts are created/promoted by Admin.
- AI: **Gemini AI catering assistant is mandatory** (assignment requirement), chat UI on the AI Assistant page, server-side Gemini call, key in server .env only.
- Images: **upload fields everywhere, no photo URL inputs**. Upload implementation: ImgBB (key in .env by Rahad). Seed/package images use `IMAGES` code names from `apps/web/lib/images.ts`; list in `dosc/design/IMAGE_NAMES.md`.
- Code style: simple, readable, learner-maintainable; explicit TypeScript types; no unnecessary abstractions.

## 3. Pages / screens (34)
Design source: Google Stitch project (34 screens) + `dosc/BANQUORA-UI.fig` (34 image frames). Match the screen, fix audit issues in code (section 11).

Public (01–10): 01 Home, 02 All Catering Packages (`/packages`), 03 Package Details, 04 About Us, 05 Contact Us, 06 Login, 07 Register, 08 AI Catering Assistant, 09 404 Not Found, 10 403 Unauthorized.
Customer (11–16): 11 Dashboard Overview, 12 Explore Packages, 13 My Bookings, 14 Booking Details, 15 Payments, 16 Profile.
Manager (17–26): 17 Dashboard Overview, 18 My Packages, 19 Create Package, 20 Edit Package, 21 Package Details, 22 Booking Requests, 23 Booking Details, 24 Confirmed Events, 25 Revenue & Payments, 26 Business Profile.
Admin (27–34): 27 Dashboard Overview, 28 Managers, 29 Customers & Roles, 30 All Packages, 31 Categories, 32 All Bookings, 33 Transactions & Revenue, 34 Profile.

Navbar label is exactly **Catering Services** (not "Services"); hero button "Explore Catering Services" goes to `/packages`. Dark-mode toggle in public navbar AND dashboard headers, real working dark mode in code.

## 4. Booking lifecycle (core rule)
`Pending → Confirmed → Preparation → In Progress → Completed → Pay`
- Customer books a package (date, guests, venue/location, contact, notes). Booking starts **Pending**.
- Manager accepts (Confirmed) or rejects; then Preparation, In Progress, Completed.
- **Cancel only while Pending.** No cancel after Confirmed.
- **Pay Now only when Completed and unpaid.** Payment is strictly **pay-after-completion**.
- **Review only when Completed and paid.**
- Forbidden, never build or write in UI copy: quotation, negotiation, advance payment, partial payment, milestone payments, manual "Mark as Paid". Any "milestone payments" text in old screens must be removed in code.

## 5. Pricing
- **Final override (worldwide): USD per-person tiers $12 / $20 / $32 / $45.** Price filter Min $10 – Max $50.
- Every total = tier price × guests, everywhere, with the per-person rate shown under totals. A total that does not divide into a tier is a data bug.
- Undecided: old screens show $25 Boardroom and $28 Garden packages (inside filter range, outside tiers). Rahad has not decided. Docs default until he says otherwise: reprice Boardroom $20, Garden $32. Do not present $25/$28 as approved.
- Assignment examples used BDT; the worldwide USD decision supersedes them. Note the override in the submission README.

## 6. Payment
- Backend gateway: **Stripe** (test mode for assignment). **No visible gateway name in UI** — only generic "Secure Checkout" / "Card Payment".
- Assignment examples used SSLCommerz/BDT; worldwide decision supersedes. Submission README must disclose: BANQUORA = CaterPro Assignment 10, Stripe used, UI hides gateway name on purpose.
- Transaction states: Pending / Paid / Failed / Refunded. Manager/Admin revenue counts Paid only.
- No manual Mark as Paid anywhere (section 4).

## 7. Roles and permissions
- Customer: browse/search/filter/sort packages, book, cancel Pending booking, pay Completed booking, review Completed+paid, view own bookings/payments, edit profile.
- Manager: CRUD own packages (image upload), accept/reject booking requests, advance booking status, view confirmed events, revenue/payments, business profile.
- Admin: manage managers, customers and roles, all packages, categories, all bookings, transactions/revenue, profile. Admin analytics from real DB data.
- Private routes stay logged in on reload; unauthorized role access goes to 403 page; unknown route 404 page.

## 8. Data rules
- Real, meaningful, **one consistent dataset** across every page: same package names, prices, min-guests, menu counts, booking IDs, totals, counts (managers/packages/bookings/revenue) in seed data and UI. The Stitch screens had inconsistent demo numbers (audit data score 6/10) — do not copy those numbers into code.
- No fake stats/trends/testimonials/team, no dead buttons/controls, no placeholder contacts presented as final. Sample data must be named as seed/placeholder in code.
- Toasts after every create/update/delete/approve/reject/role/payment/auth/profile action, success and error. No toast for passive navigation/search/filter/theme.
- Fast UI: instant feedback, optimistic updates where safe, pending states, no full refresh after clicks, lazy images.

## 9. Design system
- Colors: **Deep Burgundy `#541C2C`**, dark wine `#35121E`, **Warm Cream `#FAF5ED`**, **Champagne Gold `#C8A46A`**. No charcoal/navy/amber exploration colors.
- Fonts: Playfair Display headings, Inter body.
- Hero: full background wide luxury buffet, people and uncovered food clearly in focus, warm burgundy-gold, headline readable, responsive crop. No floating Featured Menu card.
- Different relevant image per page, same color/light family, never similar/repeated. Use `IMAGES` code names, never hardcode paths.
- Cards: package cards PC 3 / tablet 2 / phone 1; small cards PC 4 / tablet 3 / phone 2. KPI rows must not leave an orphan card.
- Tables inside their layout/card, scroll inside themselves on mobile; names/packages/locations wrap to two lines, **never truncated with ellipsis**; maximum **2 visible action buttons + ⋯ dropdown**; dropdowns closed by default; search placeholders fully visible.
- No dev controls in UI: no Test Error button, no Preview Stage/Validation buttons, no Results/Loading/Empty toggles, no open dropdowns in default state.

## 10. Engineering / submission rules
- **Commits: 20 meaningful client commits + 12 meaningful server commits** (assignment requirement). Plan commit split before coding; do not squash everything into one commit.
- Antigravity installs all needed packages itself (client + server), runs typecheck/build check, reports what was installed/kept/deleted. Rahad does not run install commands.
- Secrets: env variable **names** in docs/.env.example only. Rahad puts values in `.env` himself; never ask for keys/passwords/OTP in chat; never touch his `.env`. Needed: MongoDB URI, BetterAuth secret, Google OAuth (if used), Gemini API key, Stripe keys, ImgBB key, client/server URLs.
- Deploy: Vercel client + server, production with no CORS errors, no 404/504 on main flows, reload on private route stays logged in, live login verified before calling it done.
- Submission README: live link, client repo, server repo, BANQUORA = CaterPro Assignment 10 note, Stripe note, USD override note, admin credentials section **Rahad fills himself** (never invent or commit a real admin password in docs/chat).

## 11. Known audit issues to fix in code (2026-12-23 audit: design 7.5/10, data 6/10)
- Inconsistent counts/totals across dashboard, payments, revenue, admin pages — one dataset (section 8).
- Dev controls on screens 02/08/12/14/19/23 — remove.
- Open dropdowns overlapping rows on 18/28/30 — closed by default.
- "Milestone payments" copy on Home — remove (section 4).
- FST- IDs on 13/14 — BK- only.
- Sort/count/pagination mismatches on 02/12; KPI orphans on 11/27; 3 visible actions on 21; truncated table text (fixed on 22/32 in Stitch, keep fixed in code); past-dated events shown In Progress.
- Dhaka-only locations/phone in old screens vs worldwide audience — use consistent worldwide-ready sample data.
Full detail: `dosc/design/DESIGN_AUDIT_2026-12-23.md`.

## 12. Build order
Setup (apps/web + apps/server + MongoDB) → BetterAuth + JWT RBAC → Public pages → Customer dashboard → Manager dashboard → Admin dashboard → Booking flow → Payment after completion → Gemini AI assistant → Reviews → Deploy + verify live.
