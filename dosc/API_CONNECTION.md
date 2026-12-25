# BANQUORA — Server API Connection Report

Frontend (`apps/web`) theke Express server (`banquora_server`) connect
korar jonno ki ki file/logic add kora hoise, ar server-e ki ki endpoint
banate hobe — sob ekhane sajano. **Server file-e kono kaj kora hoy nai**,
eta shudhu frontend-er prostuti.

## 1. Kon file kothay, ki kaj

| File | Kaj |
|---|---|
| `apps/web/lib/api.ts` | Server-er address (`NEXT_PUBLIC_API_URL`, na thakle `http://localhost:5000`) ar `apiFetch()` helper — sob API call ekhan diye jay. JSON header, login cookie (`credentials: "include"`), error hole server-er message diye `Error` throw kore. Server bondho thakle clear message: "Server is not reachable..." |
| `apps/web/lib/api-types.ts` | Data-r shape/type: `CateringPackage`, `Booking`, `Payment`, `UserProfile`, `BookingStatus`, `PaymentStatus`, `UserRole`, `ApiResponse<T>`. Vul field naam likhle TypeScript dhore dibe. |
| `apps/web/lib/services/packages-api.ts` | Package-er call: list (search/filter), details, create, update, delete. |
| `apps/web/lib/services/bookings-api.ts` | Booking-er call: create, amar booking, manager-er booking, status change, cancel. |
| `apps/web/lib/services/payments-api.ts` | Payment-er call: checkout shuru, verify, amar payment list. |
| `apps/web/lib/services/profile-api.ts` | Profile load + update. |
| `apps/web/.env.example` | Kon kon env naam lagbe tar list (value nai). Copy kore `.env.local` baniye nijer value bosate hobe. |

Page theke direct `fetch()` na kore service function call korte hobe.
Example:

```ts
import { getPackages } from "@/lib/services/packages-api"

const packages = await getPackages({ category: "Wedding", maxPrice: 50 })
```

Error ashle `try/catch` diye dhore toast-e `error.message` dekhate hobe.

## 2. Kon page-e kon function use hobe

| Page | Function |
|---|---|
| `/packages` + customer explore | `getPackages({ search, category, minPrice, maxPrice })` |
| `/packages/[id]` details | `getPackageById(id)`, Book form-e `createBooking()` |
| Customer My Bookings | `getMyBookings()`, Cancel button-e `cancelBooking(id)` |
| Customer Payments | `getMyPayments()` |
| Customer booking details | Pay Now-te `createPaymentCheckout(bookingId)` |
| Payment success page | `verifyPayment(sessionId)` |
| Manager My Packages | `getPackages()`, create/edit/delete form-e `createPackage` / `updatePackage` / `deletePackage` |
| Manager Booking Requests | `getManagerBookings()`, Accept/Complete button-e `updateBookingStatus(id, status)` |
| Profile page (sob role) | `getProfile()`, Save-e `updateProfile()` |

Ekhon page gula empty state dekhay — server ready hole uporer function
call bosalei real data ashbe. Page-er UI bodlano lagbe na.

## 3. Server-e je endpoint gula banate hobe

Sob response ei shape-e pathate hobe:
`{ success: true, data: ... }` ba `{ success: false, message: "..." }`

| Method | Path | Kaj | Ke parbe |
|---|---|---|---|
| GET | `/api/packages?search=&category=&minPrice=&maxPrice=` | Package list + search/filter | Sobai |
| GET | `/api/packages/:id` | Ekta package-er details | Sobai |
| POST | `/api/packages` | Notun package banano | Manager |
| PATCH | `/api/packages/:id` | Package edit | Manager (nijer-ta) |
| DELETE | `/api/packages/:id` | Package delete | Manager (nijer-ta) |
| POST | `/api/bookings` | Booking kora (status `Pending` theke shuru) | Customer |
| GET | `/api/bookings/my` | Amar booking list | Customer |
| GET | `/api/bookings/manager` | Amar package-e asha booking | Manager |
| PATCH | `/api/bookings/:id/status` | Status change (Confirmed → Preparation → In Progress → Completed) | Manager |
| PATCH | `/api/bookings/:id/cancel` | Booking cancel (shudhu `Pending` hole) | Customer |
| POST | `/api/payments/checkout` | Card payment page-er URL banano (`{ checkoutUrl }` return) | Customer |
| POST | `/api/payments/verify` | Payment sotti hoise kina check kore `Paid` kora | Customer |
| GET | `/api/payments/my` | Amar payment list | Customer |
| GET | `/api/users/profile` | Nijer profile | Login kora user |
| PATCH | `/api/users/profile` | Profile update (naam/photo) | Login kora user |

Admin endpoint (managers/customers/all bookings/transactions) pore
add hobe, ek-i pattern-e `lib/services/`-e notun file baniye.

## 4. Niyom gula (server-eo mante hobe)

- **Pay after completion:** booking `Completed` na hole payment checkout
  banano jabe na. Advance/partial/quotation nai. Manual "Mark as Paid" nai.
- **Total hisab:** `totalPrice = pricePerPerson × guests` — server hisab
  korbe, frontend theke pathano total biswas kora jabe na.
- **Price tier:** per person USD $12 / $20 / $32 / $45. Filter $10–$50.
- **Booking ID:** `BK-` diye shuru (jemon `BK-1001`).
- **Role check server-e:** frontend button lukalei hobe na, server-e
  prottek route-e role verify korte hobe (customer/manager/admin).

## 5. Login / JWT kivabe kaj korbe

- Frontend login BetterAuth diye hoy, session cookie browser-e thake.
- `apiFetch` prottek call-e `credentials: "include"` diye cookie pathay.
- Server cookie/session verify kore user + role ber korbe.
  (Assignment-er JWT RBAC: BetterAuth session token/JWT verify kore
  role check — server bananor somoy ei onujayi middleware banate hobe.)
- Login chara protected endpoint call korle server
  `{ success: false, message: "Unauthorized" }` + 401 dibe,
  frontend seta toast-e dekhabe.

## 6. CORS (server-e set korte hobe)

Frontend alada port/domain theke call kore, tai server-e CORS allow
korte hobe ei origin gula, credentials shoho:

- `http://localhost:3000` (local frontend)
- Live frontend domain (Vercel URL)

`credentials: true` na dile login cookie jabe na.

## 7. Kivabe test korba

1. Server chalao: `banquora_server` folder-e `npm run dev`
   (server `http://localhost:5000`-e cholbe).
2. Frontend `apps/web/.env.local`-e bosao:
   `NEXT_PUBLIC_API_URL=http://localhost:5000`
3. Frontend restart: `npm run dev` (env bodlale restart must).
4. Browser-e `http://localhost:5000/api/packages` khule dekho
   `{ success: true, data: [...] }` ashe kina.
5. Tarpor page-e service function call bosiye data dekho.

Server bondho thakle frontend clear error dekhabe:
"Server is not reachable. Is banquora_server running on port 5000?"

## 8. Ekhon baki ki

- Server-e uporer endpoint gula banano (server file-e ekhono kaj hoy nai).
- Page gula-te service function call bosano (server ready hole).
- GitHub push: Muse GitHub App-e `banquora` repo select na korle
  frontend file gula push hobe na — file gula ready ache.
