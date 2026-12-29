// BANQUORA Proxy (Next.js 16)
//
// Next.js 16 docs: age eta "middleware.ts" chilo, ekhon naam "proxy.ts".
// File-ta app folder-er pashe thakbe (ekhane apps/web/proxy.ts).
// Function-er naam hobe "proxy".
//
// Better Auth docs: proxy-te shudhu session cookie ache kina check koro
// (getSessionCookie). Eta optimistic check — mane cookie thaklei dhukte
// dao, cookie na thakle login page-e pathao. Asol auth + role check
// dashboard page ar server API-tei hoy, proxy-te na. Tai ekhane
// database/API call nai, page slow hobe na.

import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

export function proxy(request: NextRequest) {
  // Login kora thakle Better Auth session cookie thakbe.
  const sessionCookie = getSessionCookie(request);

  // Cookie nai mane login kora nai -> login page-e pathao.
  if (!sessionCookie) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Cookie ache -> dashboard-e jete dao.
  // Role thik ache kina seta dashboard nijei check korbe (403 page).
  return NextResponse.next();
}

// Proxy shudhu dashboard route-e cholbe.
// Public page (home, packages), /api/auth, static file — kichui block hobe na.
export const config = {
  matcher: ["/dashboard/:path*"],
};
