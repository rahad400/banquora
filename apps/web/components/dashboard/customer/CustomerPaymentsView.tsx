"use client"

// Customer Payments — dynamic, server data.
// Manager booking Completed korlei ekhane Pay Now asbe.
// Secure Checkout seshe ?session_id= niye fire ashle server verify
// kore tobei booking Paid hobe (haate Paid bosano jay na).

import * as React from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { CreditCard, Lock } from "lucide-react"
import { EmptyState } from "@/components/dashboard/EmptyState"
import { useToast } from "@/components/shared/toast"
import type { Booking, Payment } from "@/lib/api-types"
import { getMyBookings } from "@/lib/services/bookings-api"
import {
  createPaymentCheckout,
  getMyPayments,
  verifyPayment,
} from "@/lib/services/payments-api"

function formatUsd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount)
}

function formatDate(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date)
}

export function CustomerPaymentsView() {
  const toast = useToast()
  const searchParams = useSearchParams()
  const sessionId = searchParams.get("session_id")

  const [bookings, setBookings] = React.useState<Booking[]>([])
  const [payments, setPayments] = React.useState<Payment[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [loadError, setLoadError] = React.useState<string | null>(null)
  const [payingId, setPayingId] = React.useState<string | null>(null)

  const loadData = React.useCallback(async () => {
    try {
      const [bookingData, paymentData] = await Promise.all([
        getMyBookings(),
        getMyPayments().catch(() => [] as Payment[]),
      ])
      setBookings(bookingData)
      setPayments(paymentData)
      setLoadError(null)
    } catch (error) {
      setLoadError(
        error instanceof Error ? error.message : "Could not load payments."
      )
    } finally {
      setIsLoading(false)
    }
  }, [])

  React.useEffect(() => {
    void loadData()
  }, [loadData])

  // Checkout theke fire ashle age verify, tarpor list refresh.
  React.useEffect(() => {
    if (!sessionId) return
    let cancelled = false
    verifyPayment(sessionId)
      .then(() => {
        if (cancelled) return
        toast.success("Payment completed. Thank you!")
        window.history.replaceState(null, "", "/dashboard/customer/payments")
        void loadData()
      })
      .catch((error: unknown) => {
        if (cancelled) return
        toast.error(
          error instanceof Error
            ? error.message
            : "Payment could not be verified yet."
        )
      })
    return () => {
      cancelled = true
    }
    // toast prottek render-e bodlay, tai dependency-te rakha hoy nai
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId, loadData])

  // Manager Completed korle page khola thakleo Pay button asbe:
  // window-te fire ashle / 30 second por por fresh data ano.
  React.useEffect(() => {
    const refresh = () => void loadData()
    window.addEventListener("focus", refresh)
    const timer = window.setInterval(refresh, 30000)
    return () => {
      window.removeEventListener("focus", refresh)
      window.clearInterval(timer)
    }
  }, [loadData])

  async function handlePay(booking: Booking) {
    setPayingId(booking._id)
    try {
      const result = await createPaymentCheckout(booking._id)
      window.location.href = result.checkoutUrl
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not start checkout."
      )
      setPayingId(null)
    }
  }

  if (isLoading) {
    return <div className="h-64 animate-pulse rounded-2xl bg-muted" />
  }

  if (loadError) {
    return (
      <EmptyState
        icon={CreditCard}
        title="Could not load payments"
        description={loadError}
      />
    )
  }

  // Pay shudhu Completed + Paid na hole. Baki booking ekhane asbe na.
  const payableBookings = bookings.filter(
    (booking) =>
      booking.status === "Completed" && booking.paymentStatus !== "Paid"
  )
  const paidPayments = payments.filter((payment) => payment.status === "Paid")

  if (payableBookings.length === 0 && paidPayments.length === 0) {
    return (
      <EmptyState
        icon={CreditCard}
        title="No payments yet"
        description="After a completed event, its Secure Checkout payment and receipt will appear here."
      />
    )
  }

  return (
    <div className="space-y-6">
      {payableBookings.length > 0 && (
        <section className="overflow-hidden rounded-2xl border border-border bg-card">
          <h2 className="border-b border-border px-5 py-4 font-serif text-lg font-bold">
            Ready to Pay
          </h2>
          <div className="divide-y divide-border">
            {payableBookings.map((booking) => (
              <div
                key={booking._id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
              >
                <div className="min-w-0">
                  <p className="font-semibold break-words">
                    {booking.packageName}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {booking.bookingId} · {formatDate(booking.eventDate)} ·{" "}
                    {booking.guests} guests
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-serif text-lg font-bold">
                    {formatUsd(booking.totalPrice)}
                  </span>
                  <button
                    type="button"
                    disabled={payingId === booking._id}
                    onClick={() => void handlePay(booking)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#541C2C] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#6A2438] disabled:opacity-50"
                  >
                    <Lock aria-hidden="true" className="size-3.5" />
                    {payingId === booking._id
                      ? "Opening Secure Checkout…"
                      : "Pay Now"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {paidPayments.length > 0 && (
        <section className="overflow-hidden rounded-2xl border border-border bg-card">
          <h2 className="border-b border-border px-5 py-4 font-serif text-lg font-bold">
            Payment History
          </h2>
          <div className="divide-y divide-border">
            {paidPayments.map((payment) => (
              <div
                key={payment._id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
              >
                <div className="min-w-0">
                  <p className="font-semibold break-words">
                    {payment.serviceName || "BANQUORA Catering"}
                  </p>
                  <p className="mt-0.5 text-xs break-all text-muted-foreground">
                    {payment.bookingCode || payment.bookingId} ·{" "}
                    {formatDate(payment.paidAt || payment.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                    Paid
                  </span>
                  <span className="font-serif text-lg font-bold">
                    {formatUsd(payment.amount)}
                  </span>
                  <Link
                    href={`/dashboard/customer/bookings/${payment.bookingId}`}
                    className="text-xs font-semibold text-[#541C2C] hover:underline dark:text-[#E5C77B]"
                  >
                    View Booking
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
