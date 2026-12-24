# BANQUORA — System Architecture

Assignment 10 (CAT_0015 CaterPro) branded BANQUORA, worldwide catering platform.
Final decisions in root `AGENTS.md` override older docs.

## Stack
- Client: Next.js (App Router) + React + TypeScript + Tailwind CSS, Framer Motion where useful
- Server: Express.js + TypeScript (simple readable code, explicit types, no any)
- Database: MongoDB (Mongoose or native driver — pick one, stay consistent)
- Auth: BetterAuth (email/password + Google), JWT for API, role middleware verifyToken / verifyCustomer / verifyManager / verifyAdmin
- AI: Gemini API catering assistant (mandatory)
- Payment: pay AFTER event Completed only. No advance/quotation/negotiation/partial/manual Mark as Paid. UI generic "Card Payment / Secure Checkout", never gateway name in UI. Backend gateway: Stripe (test mode disclose in README/viva) and/or SSLCommerz for assignment BDT version — document which is active in README.
- Image upload: ImgBB upload fields everywhere, never photo URL inputs
- Deploy: Vercel client + Vercel server, production CORS exact client origin + localhost:3000, reload private route stays logged in, no CORS/404/504

## Roles
- Customer: register (default role), browse/search/filter packages, book, cancel Pending only, pay Completed unpaid, review Completed paid, profile
- Manager (catering business): own packages CRUD, booking requests Accept/Reject with reason, confirmed events stage update, payments/revenue own only, business profile
- Admin: managers/customers/packages/categories/all bookings/transactions monitor, role/status control, read-only payment status (no manual paid)

## Booking lifecycle
Pending -> Confirmed -> Preparation -> In Progress -> Completed -> (customer pays) -> Paid -> Review
Rejected / Cancelled are terminal. Cancel only while Pending (customer). Reject needs reason (manager).

## Data model (MongoDB collections)
- users: name, email, photo, role(customer|manager|admin), phone, address, businessName(manager), status, timestamps
- categories: name, slug, image, description, status
- packages: managerId, title, category, description, menuItems[], images[], pricePerGuest (12/20/32/45 tiers), minGuests, maxGuests, cuisine, serviceType, status(active|paused|pending), rating, reviewCount
- bookings: BK-xxxx id, customerId, managerId, packageId, eventType, eventDate, venue/address, guests, pricePerGuest snapshot, total = price x guests, status, paymentStatus(unpaid|awaiting|paid|failed|refunded), rejectReason, notes
- payments/transactions: bookingId, customerId, managerId, amount, currency, method(card), gatewayRef, status(pending|paid|failed|refunded), paidAt
- reviews: bookingId (unique, completed+paid only), customerId, packageId, rating, comment
- favorites (optional), contactMessages, aiChats (optional log)

Rules: server recalculates total, never trust client price/total/role/userId. One consistent seed dataset across all screens.

## API (Express, /api)
Auth handled by BetterAuth on client + JWT verify on server.
- GET /packages?search&category&minPrice&maxPrice&guests&sort&page (server-side filter/sort/pagination)
- GET /packages/:id, GET /categories
- Customer: POST /bookings, GET /bookings/my, PATCH /bookings/:id/cancel, POST /payments/checkout/:bookingId, POST /payments/verify, POST /reviews, GET/PATCH /profile
- Manager: CRUD /manager/packages, GET /manager/bookings, PATCH /manager/bookings/:id/accept|reject|stage, GET /manager/payments, GET/PATCH /manager/profile
- Admin: GET /admin/overview|managers|customers|packages|categories|bookings|transactions, PATCH role/status endpoints
- POST /ai/assistant (Gemini, package-aware suggestions), POST /contact, POST /upload (ImgBB proxy, key server-side)
Errors: { success:false, message } with correct HTTP codes. Success toast client-side on every mutation.

## Frontend routes (34 Stitch screens)
Public: / , /packages (Catering Services), /packages/[id], /about, /contact, /login, /register, /ai-assistant, not-found (404), unauthorized (403)
Customer: /dashboard, /dashboard/explore, /dashboard/bookings, /dashboard/bookings/[id], /dashboard/payments, /dashboard/profile
Manager: /manager, /manager/packages, /manager/packages/create, /manager/packages/[id]/edit, /manager/packages/[id], /manager/requests, /manager/requests/[id], /manager/events, /manager/payments, /manager/profile
Admin: /admin, /admin/managers, /admin/customers, /admin/packages, /admin/categories, /admin/bookings, /admin/transactions, /admin/profile

## Design system
Burgundy / warm cream / champagne gold, serif headings, dark mode toggle (public navbar + dashboard headers, persisted), package cards PC3/tablet2/phone1, small cards 4/3/2, tables inside card wrap no truncation, max 2 action buttons + dropdown, hero PC full background people+open food clear.
Stitch: https://stitch.google.com/projects/10493662473272816899
Audit/fix list: docs/design/DESIGN_AUDIT_2026-12-23.md

## Env (owner fills .env himself, never chat/commit)
Client: NEXT_PUBLIC_API_URL, BETTER_AUTH_URL, BETTER_AUTH_SECRET, GOOGLE_CLIENT_ID/SECRET, MONGODB_URI (auth adapter)
Server: PORT, MONGODB_URI, JWT_SECRET, CLIENT_URL, GEMINI_API_KEY, IMGBB_API_KEY, STRIPE_SECRET_KEY / SSLCOMMERZ_STORE_ID+PASSWORD
Provide .env.example with names only.

## Commits & quality
Client 20 meaningful commits, server 12. Typecheck/lint/build pass, live verify each flow, fast UI optimistic updates, loading/empty/error states, responsive mobile/tablet/PC.
