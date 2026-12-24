# BANQUORA — Client Overview

> Recreated 2026-12-24 from Assignment 10 (CAT_0015 CaterPro) + Rahad's final decisions; original file was lost with the old ass-10 folder. Not the original verbatim. Full rules: `dosc/requirements/CLIENT_REQUIREMENTS.md`; final decisions: `dosc/AGENTS.md`.

## What it is
**BANQUORA — "Where Every Event Becomes a Banquet."** A premium catering platform for a worldwide audience (Assignment 10 CaterPro, rebranded BANQUORA). Customers discover catering packages for weddings, corporate events, birthdays, garden parties and family celebrations, book a package for their event, and pay only after the event is completed. Catering managers publish packages and run bookings; admins oversee managers, customers, packages, categories, bookings and revenue.

## Who it serves
- **Customer** — browses packages ($12/$20/$32/$45 per person), filters by price/category/guests, books, tracks status, pays after completion, leaves a review.
- **Manager** (catering business) — creates/edits packages with image upload, accepts/rejects requests, moves events through preparation to completion, sees revenue.
- **Admin** — manages managers, customers/roles, all packages, categories, all bookings, transactions.

## Experience summary
34 screens: Public 01–10 (Home, All Catering Packages, Package Details, About, Contact, Login, Register, AI Catering Assistant, 404, 403), Customer 11–16, Manager 17–26, Admin 27–34. Booking flow Pending → Confirmed → Preparation → In Progress → Completed → Pay; no advance/partial/milestone payment, no quotation or negotiation. Gemini AI assistant helps customers choose a package/menu. Stripe runs payment in the backend; UI only says Secure Checkout / Card Payment.

## Design identity
Deep Burgundy `#541C2C` + Warm Cream `#FAF5ED` + Champagne Gold `#C8A46A`, Playfair Display headings + Inter body, dark-mode toggle everywhere, "Catering Services" navbar, wide luxury-buffet hero with clear people and open food, a different relevant image per page. Premium, warm, banquet-like — never charcoal/navy, never copied reference colors.

## Stack in one line
Next.js client (`apps/web`) + Express server (`apps/server`, to create) + MongoDB, BetterAuth + JWT RBAC, Gemini AI, ImgBB image upload, Stripe backend, Vercel deploy. 20 client + 12 server meaningful commits.
