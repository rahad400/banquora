# BANQUORA — Code Start Plan (Rahad approve korlei shuru)

Design ready: 34 Stitch screen audit shesh, Deep Burgundy + Warm Cream + Champagne Gold.
Code ekhono shuru hoy nai — Rahad-er go-ahead baki.

## Kajer order (ei order-ei hobe)

1. **Setup** — Client (Next.js) + Server (Express + MongoDB) alada folder, local PC-teo sync thakbe. `.env` Rahad nije bosabe, chat-e kono key na.
2. **Auth + Role** — BetterAuth (Google login, default Customer), JWT diye Admin / Manager / Customer alada. Manager account shudhu Admin approve korle.
3. **Public page** — Home (full-bg hero, manush+khabar clear), Packages ($12–$45/person, filter Min $10 Max $50), Package Details, About, Contact, Login/Register (role selector nai), 403/404. Dark mode toggle navbar-e.
4. **Customer dashboard** — Explore Packages, My Bookings, Payments, Reviews, Profile. Card PC 3 / tablet 2 / phone 1.
5. **Manager dashboard** — Packages (photo UPLOAD, URL field na — ImgBB), Booking Requests, Confirmed Events, Payments, Profile. Table-e baire max 2 button + ⋯ dropdown.
6. **Admin dashboard** — Overview (KPI + popular packages chart), Managers, Customers, Packages, Categories, Bookings, Transactions, Profile.
7. **Payment** — Event Completed holei full payment (advance/partial/quotation nai, manual Mark as Paid nai). Backend-e Stripe, kintu UI-te shudhu "Secure Checkout / Card Payment" lekha — gateway-er naam na.
8. **AI Assistant** — Gemini diye, real package data theke recommend korbe (fake data na).
9. **Real data + polish** — Stitch-er sample Dhaka address, +880 number, purono booking ID sob bad; real DB data bosbe. Speed check + mobile check.
10. **Deploy + submission** — Live link, client + server GitHub repo, admin email/password (password Rahad nije bosabe), README-te lekha thakbe BANQUORA = CaterPro Assignment 10 ar payment gateway-er kotha.

## Commit plan (assignment: client 20+, server 12+)

- Client 20 commit: setup, design system, navbar/footer, home, packages, details, about/contact, auth page, customer dashboard (2), manager dashboard (2), admin dashboard (2), payment UI, AI assistant UI, dark mode, responsive fix, real data connect, polish, README.
- Server 12 commit: setup, DB connect, auth/JWT, role middleware, packages API, categories API, bookings API, payment API, reviews API, admin API, AI assistant API, deploy config.

## Shuru korte Rahad-er ja lagbe

- PC on rakha (local file sync-er jonno)
- `.env`-e key gula nije bosano (MongoDB, BetterAuth secret, Google login, ImgBB, Stripe, Gemini) — ami konta kothay bosbe bole dibo, key chat-e dite hobe na
- Ekta kotha: "code shuru koro"

## True kotha (risk)

- Stripe test mode-e thakbe, real taka katbe na — assignment-er jonno thik ache, kintu viva-te bolte hobe test mode.
- 34 page boro kaj; ekbare sob na kore phase onujayi live check kore egobo, jate sheshe giye boro error na ashe.
