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

  // Purono link-e session_id niye ashle success page-e pathao,
  // sekhanei verify + receipt details dekhabe.
  React.useEffect(() => {
    if (!sessionId) return
    window.location.replace(
      `/dashboard/customer/payments/success?session_id=${encodeURIComponent(sessionId)}`
    )
  }, [sessionId])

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
    // Ekbar-i pay: Paid hole ba checkout khulte thakle abar click hobe na.
    if (booking.paymentStatus === "Paid" || payingId) return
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
  // Paid booking-e Pay button disable thakbe, label hobe "Paid".
  const paidBookings = bookings.filter(
    (booking) => booking.status === "Completed" && booking.paymentStatus === "Paid"
  )

  if (
    payableBookings.length === 0 &&
    paidPayments.length === 0 &&
    paidBookings.length === 0
  ) {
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

      {paidBookings.filter(
        (booking) =>
          !paidPayments.some((payment) => payment.bookingId === booking._id)
      ).length > 0 && (
        <section className="overflow-hidden rounded-2xl border border-border bg-card">
          <h2 className="border-b border-border px-5 py-4 font-serif text-lg font-bold">
            Paid Bookings
          </h2>
          <div className="divide-y divide-border">
            {paidBookings
              .filter(
                (booking) =>
                  !paidPayments.some(
                    (payment) => payment.bookingId === booking._id
                  )
              )
              .map((booking) => (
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
                      disabled
                      aria-disabled="true"
                      className="inline-flex h-9 cursor-not-allowed items-center gap-1.5 rounded-lg bg-emerald-600 px-4 text-xs font-semibold text-white opacity-70"
                    >
                      Paid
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
                  <button
                    type="button"
                    disabled
                    aria-disabled="true"
                    className="inline-flex h-9 cursor-not-allowed items-center rounded-lg bg-emerald-600 px-4 text-xs font-semibold text-white opacity-70"
                  >
                    Paid
                  </button>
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
