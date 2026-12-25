# BANQUORA

**Where Every Event Becomes a Banquet**

BANQUORA is a premium catering platform for weddings, corporate events, and private celebrations, built for a worldwide audience with transparent USD per-person pricing and pay-after-completion booking.

> This project is the implementation of **Assignment 10 (CAT_0015) — CaterPro Catering Platform**, branded as BANQUORA. The assignment examples use BDT; BANQUORA uses worldwide USD pricing ($12 / $20 / $32 / $45 per person).

**Live site:** https://banquora-phi.vercel.app

## Features

### Built

- Premium home page with burgundy / cream / gold identity, dark mode, and motion animations
- Catering Packages page with search, category filter, USD price filter, and sorting
- Package details pages with menu highlights, inclusions, and example totals (per-person price x guests)
- About and Contact pages
- Customer registration and login (Better Auth email/password + Google), role defaults to `customer`
- Profile photo upload field (ImgBB) on registration
- Toast notifications for auth actions
- Responsive design: package cards PC 3 / tablet 2 / phone 1

### In progress

- Express server (`apps/server`) with JWT role-based access (Customer / Manager / Admin)
- Customer, Manager, and Admin dashboards
- Booking flow: Pending -> Confirmed -> Preparation -> In Progress -> Completed -> Pay
- Card payment after event completion only (Stripe planned; no advance, no partial payment, no manual "Mark as Paid")
- Gemini AI catering assistant
- Reviews after completed and paid bookings

## Tech Stack

- **Client:** Next.js (App Router), React, TypeScript, Tailwind CSS, shadcn/ui, Motion
- **Auth:** Better Auth (email/password + Google) with MongoDB adapter
- **Database:** MongoDB Atlas
- **Server (planned):** Express.js + MongoDB + JWT RBAC
- **Payments (planned):** Stripe, pay after completion. The UI shows generic "Secure Checkout / Card Payment" only; test mode will be disclosed here and in the viva if used.
- **Image uploads:** ImgBB
- **Monorepo:** Turborepo + npm workspaces
- **Design:** Google Stitch screens (34 screens), exported frames in `dosc/BANQUORA-UI.fig`

## Project Structure

```text
banquora/
  apps/
    web/          Next.js client (app/, components/, lib/)
    server/       Express API (planned)
  packages/
    ui/           Shared shadcn/ui components and global styles
    eslint-config/
    typescript-config/
  dosc/           Project docs, design audit, requirements, BANQUORA-UI.fig
  AGENTS.md       Coding and product rules for AI agents / contributors
```

Coding guidelines live in [`AGENTS.md`](AGENTS.md), not in this README.

## Local Setup

Install dependencies from the project root:

```powershell
npm install
```

Create `apps/web/.env.local` with these variable names (values are never committed):

```text
MONGODB_URI=
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:3000
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
IMGBB_API_KEY=
```

- `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` are optional; without them email sign-up still works and only the Google button is unavailable.
- `IMGBB_API_KEY` is required only for profile photo upload.
- MongoDB Atlas Network Access must allow your IP (or `0.0.0.0/0` for assignment deployment).

Run the client:

```powershell
npm run dev
```

Then open http://localhost:3000

## Scripts

From the project root (Turborepo):

```powershell
npm run dev         # start development
npm run build       # production build
npm run typecheck   # TypeScript check
npm run lint        # lint
```

## Payment Rule

BANQUORA never takes advance or partial payment. A customer pays in full through Secure Checkout only after the event is marked Completed. Reviews unlock after a completed and paid booking.

## Design

- Colors: Deep Burgundy, Warm Cream, Champagne Gold
- Headings: Playfair Display, Body: Inter
- Design source: Google Stitch project with 34 screens; frames exported in `dosc/BANQUORA-UI.fig`
- Navbar label is **Catering Services**; dark mode toggle on public pages
