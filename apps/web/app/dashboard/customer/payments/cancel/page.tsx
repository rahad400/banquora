import type { Metadata } from "next"
import Link from "next/link"
import { XCircle } from "lucide-react"
import { DashboardPageHeading } from "@/components/dashboard/DashboardPageHeading"

export const metadata: Metadata = {
  title: "Payment Cancelled | BANQUORA",
}

// Secure Checkout cancel_url ekhane pathay.
// Payment neya hoy nai, booking Unpaid-i thakbe, abar pay kora jabe.
export default function PaymentCancelPage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeading
        eyebrow="Customer Portal"
        title="Payment Cancelled"
        description="Your payment was not completed. No money was taken."
      />
      <div className="mx-auto flex max-w-xl flex-col items-center rounded-3xl border border-border bg-card px-6 py-14 text-center">
        <XCircle aria-hidden="true" className="size-12 text-[#C8A46A]" />
        <h2 className="mt-4 font-serif text-2xl font-bold">Payment cancelled</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          You closed Secure Checkout before paying. Your booking is still
          Unpaid, and you can pay the full amount any time from Payments.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/dashboard/customer/payments"
            className="inline-flex h-10 items-center rounded-lg bg-[#541C2C] px-5 text-sm font-semibold text-white transition hover:bg-[#6A2438] active:scale-[0.97]"
          >
            Back to Payments
          </Link>
          <Link
            href="/dashboard/customer/bookings"
            className="inline-flex h-10 items-center rounded-lg border border-border px-5 text-sm font-semibold transition hover:bg-muted active:scale-[0.97]"
          >
            My Bookings
          </Link>
        </div>
      </div>
    </div>
  )
}
