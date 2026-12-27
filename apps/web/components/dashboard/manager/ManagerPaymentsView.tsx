"use client"

// Manager Revenue & Payments — dynamic, server data.
// Customer Completed event-er taka dilei ekhane revenue dekhabe.

import * as React from "react"
import Link from "next/link"
import { Wallet } from "lucide-react"
import { EmptyState } from "@/components/dashboard/EmptyState"
import type { Booking, Payment } from "@/lib/api-types"
import { getManagerBookings } from "@/lib/services/bookings-api"
import { getManagerPayments } from "@/lib/services/payments-api"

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

export function ManagerPaymentsView() {
  const [bookings, setBookings] = React.useState<Booking[]>([])
  const [payments, setPayments] = React.useState<Payment[]>([])
  const [totalReceived, setTotalReceived] = React.useState(0)
  const [isLoading, setIsLoading] = React.useState(true)
  const [loadError, setLoadError] = React.useState<string | null>(null)

  React.useEffect(() => {
    let cancelled = false
    Promise.all([
      getManagerBookings(),
      getManagerPayments().catch(() => ({
        payments: [] as Payment[],
        totalReceived: 0,
      })),
    ])
      .then(([bookingData, paymentData]) => {
        if (cancelled) return
        setBookings(bookingData)
        setPayments(paymentData.payments)
        setTotalReceived(paymentData.totalReceived)
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setLoadError(
            error instanceof Error ? error.message : "Could not load payments."
          )
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  if (isLoading) {
    return <div className="h-64 animate-pulse rounded-2xl bg-muted" />
  }

  if (loadError) {
    return (
      <EmptyState
        icon={Wallet}
        title="Could not load payments"
        description={loadError}
      />
    )
  }

  const completedBookings = bookings.filter(
    (booking) => booking.status === "Completed"
  )
  const awaitingBookings = completedBookings.filter(
    (booking) => booking.paymentStatus !== "Paid"
  )
  const awaitingTotal = awaitingBookings.reduce(
    (sum, booking) => sum + booking.totalPrice,
    0
  )
  const paidBookings = bookings.filter(
    (booking) => booking.paymentStatus === "Paid"
  )
  const paidPayments = payments.filter((payment) => payment.status === "Paid")

  const stats = [
    { label: "Total Revenue", value: formatUsd(totalReceived) },
    { label: "Pending Payment", value: formatUsd(awaitingTotal) },
    { label: "Completed Events", value: String(completedBookings.length) },
    { label: "Paid Bookings", value: String(paidBookings.length) },
  ]

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-border bg-card p-5"
          >
            <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              {stat.label}
            </p>
            <p className="mt-2 font-serif text-3xl font-bold text-foreground">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {awaitingBookings.length > 0 && (
        <section className="overflow-hidden rounded-2xl border border-border bg-card">
          <h2 className="border-b border-border px-5 py-4 font-serif text-lg font-bold">
            Awaiting Customer Payment
          </h2>
          <div className="divide-y divide-border">
            {awaitingBookings.map((booking) => (
              <div
                key={booking._id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
              >
                <div className="min-w-0">
                  <p className="font-semibold break-words">
                    {booking.packageName}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {booking.bookingId} · {booking.customerName} ·{" "}
                    {formatDate(booking.eventDate)}
                  </p>
                </div>
                <span className="font-serif text-lg font-bold">
                  {formatUsd(booking.totalPrice)}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {paidPayments.length > 0 ? (
        <section className="overflow-hidden rounded-2xl border border-border bg-card">
          <h2 className="border-b border-border px-5 py-4 font-serif text-lg font-bold">
            Received Payments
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
                    href={`/dashboard/manager/bookings/${payment.bookingId}`}
                    className="text-xs font-semibold text-[#541C2C] hover:underline dark:text-[#E5C77B]"
                  >
                    View Booking
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : (
        awaitingBookings.length === 0 && (
          <EmptyState
            icon={Wallet}
            title="No payments yet"
            description="Complete an event and the customer payment will appear here."
          />
        )
      )}
    </div>
  )
}
