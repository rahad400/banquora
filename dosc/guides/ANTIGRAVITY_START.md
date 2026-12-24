# BANQUORA — Antigravity Start Guide

Owner Rahad will build with Antigravity in `C:\projects\banquora` (Turborepo monorepo: apps/web client, apps/server to create).

## Read order
1. `dosc/AGENTS.md` — final decisions, overrides old FEASTORA docs
2. This file
3. `dosc/design/DESIGN_AUDIT_2026-12-23.md` — 34-screen audit, score, fix-before-code list
4. `dosc/requirements/CLIENT_REQUIREMENTS.md` — detailed requirements (replace FEASTORA->BANQUORA, old prices-> $12-$45, old colors->burgundy/cream/gold wherever they conflict with AGENTS.md)
5. `dosc/google-stitch/STITCH_UI_PROMPTS.md` — screen prompts reference only; screens already generated in Stitch

## Screens (34 + 404)
Public 01-10 (Home, All Packages, Package Details, About, Contact, Login, Register, AI Assistant, 404 Not Found, 403), Customer 11-16, Manager 17-26, Admin 27-34.
Stitch: https://stitch.google.com/projects/10493662473272816899

## Build order
Setup (Next.js client + Express server + MongoDB) -> Auth BetterAuth + JWT RBAC (Customer/Manager/Admin, register = Customer only) -> Public pages -> Customer dashboard -> Manager dashboard -> Admin dashboard -> Booking flow (Pending->Confirmed->Preparation->In Progress->Completed->Pay) -> Payment after completion only -> Gemini AI Assistant -> Reviews -> Deploy Vercel client+server, verify live, no CORS/404/504, reload private route stays logged in.

## Owner must do himself
- Put keys in .env (MongoDB, BetterAuth secret, Gemini, payment, ImgBB) — never in chat
- Google OAuth console redirect URI for live domain
- Final submission info + admin password himself

## Assets
`dosc/design/images-logos/` — overview images, logo dark/light/SVG, screen screenshots. Stitch export is per-screen only (no bulk export); 404 zip was downloaded by Muse.

## INSTALL RULE — Antigravity installs everything itself (owner instruction 2026-12-23)
Owner Rahad said: "ja ja lagbe ami chai Antigravity je install kore dey" — whatever packages/tools are needed, Antigravity must install them itself. Do NOT tell Rahad to run install commands manually, do not stop and ask permission for normal package installs. Install, then verify (typecheck/lint/build or run dev check), then report what was installed.
Only owner does himself: secret keys in .env, Google OAuth console, payment account, final submission/admin password. Never ask him to paste keys/passwords in chat.

### Client packages to install in apps/web/ (npm)
Already installed by create-next-app: next, react, react-dom, typescript, tailwindcss, eslint (check package.json first, do not reinstall blindly).
Install as needed for the build, typical set:
- better-auth (auth client/server), mongodb (BetterAuth adapter + DB if client-side)
- framer-motion (animation), lucide-react (icons), sonner or react-hot-toast (toasts — pick ONE, sonner preferred)
- clsx + tailwind-merge (class helper), class-variance-authority if using shadcn-style ui
- zod + react-hook-form + @hookform/resolvers (forms/validation) if forms need it
- recharts (dashboard charts)
- date-fns (date formatting) if needed
Fonts via next/font Google: Playfair Display + Inter (no package needed). Images: next/image with apps/web/public/images (see IMAGE_NAMES.md, src/lib/images.ts).
Do not install heavy UI kits that fight the burgundy/cream/gold design; Tailwind + own components preferred. If shadcn is used, theme it to brand colors.

### Server packages to install in apps/server/ (create apps/server/ if missing, npm init + TypeScript)
- express, cors, dotenv, mongodb (or mongoose — pick ONE, stay consistent), jsonwebtoken, bcryptjs only if not using BetterAuth hashing
- zod (validation), morgan (logs, optional), express-rate-limit (auth/AI/contact)
- stripe (payment backend; UI never shows gateway name) — or SSLCommerz lib if assignment version chosen, document in README
- @google/genai or @google/generative-ai (Gemini AI assistant — use current official SDK)
- multer (image upload receive) + form-data/axios or native fetch for ImgBB upload
Dev: typescript, tsx or ts-node, nodemon, @types/node, @types/express, @types/cors, @types/jsonwebtoken, @types/multer
Scripts: dev (tsx watch / nodemon), build (tsc), start (node dist/index.js). tsconfig strict, explicit types, no any.

### Verify after install
Client: npm run build + lint/typecheck pass. Server: npm run build pass, health route responds. Report installed package names to owner in simple words. Update package.json/package-lock via npm only, never hand-edit lockfile. Keep .env out of git, ship .env.example with names only.


## Monorepo paths (updated 2026-12-24)
Project: `C:\projects\banquora` Turborepo. Client `apps/web` (Next.js, app/ + components/ + lib/ at app root, no src/). Express server to create `apps/server`. Docs `dosc/` (user spelling). Images go `apps/web/public/images/`, code names `apps/web/lib/images.ts` (`@/lib/images`). Screens `dosc/BANQUORA-UI.fig`. Requirements: `dosc/requirements/CLIENT_REQUIREMENTS.md`. Do not use old ass-10/FEASTORA/client/server paths.
