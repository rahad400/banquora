"use client"

import Link from "next/link"
import { useSession } from "@/lib/auth-client"

// Booking rule: shudhu customer booking korte parbe.
// Manager/admin hole Book Now bondho, clear note dekhabe.
export function BookNowActions() {
  const { data: session, isPending } = useSession()
  const role = session?.user?.role
  const cannotBook = role === "manager" || role === "admin"

  if (cannotBook) {
    return (
      <div className="mt-5">
        <button
          type="button"
          disabled
          className="flex h-12 w-full cursor-not-allowed items-center justify-center rounded-lg bg-muted px-5 text-sm font-semibold text-muted-foreground"
        >
          Book Now
        </button>
        <p className="mt-3 rounded-lg border border-[#C8A46A]/40 bg-[#FAF5ED] px-4 py-3 text-center text-sm font-medium text-[#541C2C] dark:bg-[#C8A46A]/10 dark:text-[#E5C77B]">
          Managers and admins cannot place bookings. Only customers can book
          catering packages.
        </p>
      </div>
    )
  }

  // Customer hole booking page, guest hole login/register.
  const bookHref = session?.user ? "/dashboard/customer/bookings" : "/login"

  return (
    <div className="mt-5">
      <Link
        href={bookHref}
        aria-disabled={isPending}
        className="flex h-12 items-center justify-center rounded-lg bg-[#541C2C] px-5 text-sm font-semibold text-[#FAF5ED] transition hover:bg-[#6B2438]"
      >
        Book Now
      </Link>
      {!session?.user && !isPending ? (
        <Link
          href="/register"
          className="mt-3 flex h-12 items-center justify-center rounded-lg border border-border px-5 text-sm font-semibold text-foreground transition hover:bg-muted"
        >
          Create Account to Book
        </Link>
      ) : null}
    </div>
  )
}
