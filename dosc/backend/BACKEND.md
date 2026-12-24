# BANQUORA — Backend / Server Docs

Server code lives in its own repo/folder (e.g. banquora-server), NOT in docs. This file is instructions for building it.
Stack: Express.js + TypeScript + MongoDB. Auth: BetterAuth on client + JWT verify on server.
dosc/AGENTS.md overrides older FEASTORA/BDT text. Architecture: dosc/architecture/ARCHITECTURE.md

## Code rules
- Simple readable TypeScript, explicit types (Request/Response/next, interfaces for documents), no any, no @ts-ignore.
- Structure: src/index.ts, src/config/db.ts, src/middleware/verifyToken.ts verifyCustomer.ts verifyManager.ts verifyAdmin.ts errorHandler.ts, src/routes/*.routes.ts, src/controllers/*.ts (or route handlers if simpler — stay consistent), src/utils/ (money, BK id, asyncHandler)
- Reuse one MongoDB connection (cache client, reconnect if topology closed), never new connection per request. Fast responses, indexes on email, package managerId/category/status, booking customerId/managerId/status, transaction bookingId.
- Response shape: { success:true, data, message? } / { success:false, message } with correct HTTP status. Validate all input server-side; never trust client price, total, role, userId, managerId, payment status.

## Auth / RBAC
- Roles customer | manager | admin. Register default customer only. Manager/admin created/promoted by admin (or seed) only.
- verifyToken: valid JWT/session, attach user {id,email,role} from DB/token claims verified server-side. verifyCustomer/Manager/Admin check role, else 403.
- Ownership: customer sees only own bookings/payments; manager only own packages/bookings/revenue; admin all. Check ownership on every :id route.
- Passwords hashed by BetterAuth, never return password/secret fields. Rate-limit auth/AI/contact/upload. CORS: exact client production origin + http://localhost:3000 only, credentials true.

## Collections
users, categories, packages, bookings (BK-xxxx), payments/transactions, reviews, contactMessages. Field lists in ARCHITECTURE.md.
Seed one consistent dataset: same names/counts/prices/min-guests/menu counts everywhere. Prices $12/$20/$32/$45 per guest. No FEASTORA/FST- anywhere.

## API routes (/api)
Public: GET /packages (search, category, minPrice, maxPrice, guests, sort price-asc/desc/rating/newest, page/limit — all server-side), GET /packages/:id, GET /categories, POST /contact, POST /ai/assistant
Customer: POST /bookings, GET /bookings/my, GET /bookings/:id, PATCH /bookings/:id/cancel (Pending only), POST /payments/checkout/:bookingId (Completed+unpaid only), POST /payments/verify, GET /payments/my, POST /reviews (Completed+paid, once per booking), GET/PATCH /profile
Manager: POST/GET /manager/packages, GET/PATCH/DELETE /manager/packages/:id (own only), GET /manager/bookings, PATCH /manager/bookings/:id/accept, /reject {reason required}, /stage {Preparation|In Progress|Completed in order}, GET /manager/payments, GET /manager/overview (own revenue paid only, counts), GET/PATCH /manager/profile
Admin: GET /admin/overview, /admin/managers, /admin/customers, /admin/packages, /admin/categories, /admin/bookings, /admin/transactions; PATCH /admin/users/:id/role|status; POST/PATCH/DELETE /admin/categories; PATCH package status. Admin payment view read-only.
Upload: POST /upload (auth required, image file -> ImgBB server-side key, return url). No photo URL fields accepted as upload substitute in UI; stored value is returned URL.

## Booking + payment rules (hard)
- Create booking: package must be active, guests >= minGuests (and <= max if set), event date future, total = package.pricePerGuest x guests calculated server-side, snapshot pricePerGuest + package title, status Pending, paymentStatus unpaid.
- Flow: Pending -> Confirmed -> Preparation -> In Progress -> Completed. Reject from Pending with reason. Cancel customer Pending only. No stage skipping/backwards.
- Payment ONLY after Completed: no advance, partial, quotation, negotiation, manual Mark as Paid endpoint. Checkout session amount = booking.total server-side. Verify payment with gateway server-side + webhook if available, idempotent (same booking paid once, duplicate verify returns existing). Transaction record: pending/paid/failed/refunded. UI never shows gateway name; README/viva disclose gateway + test mode.
- Review only Completed + paid, one per booking, updates package rating/reviewCount.

## AI assistant (Gemini, mandatory)
POST /ai/assistant { message, guests?, budget?, eventType? } -> Gemini with system prompt BANQUORA catering assistant + real package list from DB (title, price, min guests, category) so suggestions use real packages/prices. Return friendly answer + suggested package ids. Handle missing key / API error with clean 503 message, never crash. Key GEMINI_API_KEY server env only.

## Env (owner fills .env himself, never chat/commit; ship .env.example names only)
PORT, MONGODB_URI, JWT_SECRET, CLIENT_URL, BETTER_AUTH_URL/SECRET (if shared), GEMINI_API_KEY, IMGBB_API_KEY, STRIPE_SECRET_KEY (or SSLCOMMERZ_STORE_ID/PASSWORD if assignment version), ADMIN_EMAIL seed.
Deploy Vercel server, production no CORS/404/504, health GET / returns ok. 12 meaningful server commits. Typecheck/build pass, test every role flow live after deploy.

## Install rule
Antigravity creates apps/server/ if missing and installs all server packages itself (express, cors, dotenv, mongodb/mongoose one only, jsonwebtoken, zod, stripe, Gemini SDK, multer, rate-limit + TypeScript dev types — full list in dosc/guides/ANTIGRAVITY_START.md), verifies build/health route, reports list. Owner only fills .env secrets himself.


## Monorepo paths (updated 2026-12-24)
Project: `C:\projects\banquora` Turborepo. Client `apps/web` (Next.js, app/ + components/ + lib/ at app root, no src/). Express server to create `apps/server`. Docs `dosc/` (user spelling). Images go `apps/web/public/images/`, code names `apps/web/lib/images.ts` (`@/lib/images`). Screens `dosc/BANQUORA-UI.fig`. Requirements: `dosc/requirements/CLIENT_REQUIREMENTS.md`. Do not use old ass-10/FEASTORA/client/server paths.
