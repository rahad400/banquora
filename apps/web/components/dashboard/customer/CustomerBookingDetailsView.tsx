"use client"

import * as React from "react"
import Link from "next/link"
import {
  ArrowLeft,
  CalendarDays,
  Check,
  CheckCircle2,
  CreditCard,
  Lock,
  Mail,
  MapPin,
  Phone,
  Store,
  Users,
} from "lucide-react"
import { useToast } from "@/components/shared/toast"
import type { Booking, CateringService } from "@/lib/api-types"
import { getBookingById } from "@/lib/services/bookings-api"
import { getServiceById } from "@/lib/services/services-api"
import { createPaymentCheckout } from "@/lib/services/payments-api"

// Customer Booking Details — Figma layout, real data.
// Stage pill ek line-e compact. Coordinator = real manager info.
// Pay button shudhu Completed + Unpaid hole dekhabe.

const STAGES = ["Pending", "Confirmed", "Preparation", "In Progress", "Completed"]

const PROGRESS = [
  { label: "Confirmed", note: "Booking approved" },
  { label: "Preparation", note: "Menu & chef prep" },
  { label: "In Progress", note: "On-site service" },
  { label: "Completed", note: "Service concluded" },
]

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

export function CustomerBookingDetailsView({ bookingId }: { bookingId: string }) {
  const toast = useToast()
  const [booking, setBooking] = React.useState<Booking | null>(null)
  const [service, setService] = React.useState<CateringService | null>(null)
  const [isLoading, setIsLoading] = React.useState(true)
  const [loadError, setLoadError] = React.useState<string | null>(null)
  const [isPaying, setIsPaying] = React.useState(false)

  React.useEffect(() => {
    let cancelled = false
    getBookingById(bookingId)
      .then(async (data) => {
        if (cancelled) return
        setBooking(data)
        // Package-er cover photo + menu dish gula alada call-e ashe.
        try {
          const pkg = await getServiceById(data.serviceId)
          if (!cancelled) setService(pkg)
        } catch {
          // Package na peleo booking details dekhabe.
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setLoadError(
            error instanceof Error ? error.message : "Could not load booking."
          )
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [bookingId])

  // Manager stage Completed korle page khola thakleo Pay button asbe:
  // window-te fire ashle / 30 second por por fresh booking ano.
  React.useEffect(() => {
    const refresh = () => {
      getBookingById(bookingId)
        .then((data) => setBooking(data))
        .catch(() => {})
    }
    window.addEventListener("focus", refresh)
    const timer = window.setInterval(refresh, 30000)
    return () => {
      window.removeEventListener("focus", refresh)
      window.clearInterval(timer)
    }
  }, [bookingId])

  async function handlePay() {
    // Ekbar-i pay: Paid hole ba checkout khulte thakle abar click hobe na.
    if (!booking || booking.paymentStatus === "Paid" || isPaying) return
    setIsPaying(true)
    try {
      const result = await createPaymentCheckout(booking._id)
      window.location.href = result.checkoutUrl
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not start checkout."
      )
      setIsPaying(false)
    }
  }

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-6xl space-y-5 pb-8">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-muted" />
        <div className="h-14 w-96 max-w-full animate-pulse rounded-lg bg-muted" />
        <div className="h-40 animate-pulse rounded-2xl bg-muted" />
        <div className="grid gap-5 lg:grid-cols-3">
          <div className="h-72 animate-pulse rounded-2xl bg-muted lg:col-span-2" />
          <div className="h-72 animate-pulse rounded-2xl bg-muted" />
        </div>
      </div>
    )
  }

  if (loadError || !booking) {
    return (
      <div className="mx-auto w-full max-w-6xl space-y-5 pb-8">
        <Link
          href="/dashboard/customer/bookings"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#541C2C] dark:text-[#E5C77B]"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back to My Bookings
        </Link>
        <div className="rounded-2xl border bg-card p-8 text-center">
          <p className="font-serif text-xl font-bold">Booking not found</p>
          <p className="mt-2 text-sm text-muted-foreground">
            {loadError ?? "This booking could not be loaded."}
          </p>
        </div>
      </div>
    )
  }

  const isPaid = booking.paymentStatus === "Paid"
  const canPay = booking.status === "Completed" && !isPaid
  const stageIndex = STAGES.indexOf(booking.status)
  const menuItems = service?.menuItems ?? []
  const managerName = booking.managerName ?? "Catering Manager"
  const businessName =
    booking.managerBusinessName ?? service?.managerBusinessName ?? "BANQUORA Catering Partner"
  const managerEmail = booking.managerBusinessEmail ?? booking.managerEmail
  const mapUrl =
    booking.eventLat != null && booking.eventLng != null
      ? `https://www.openstreetmap.org/?mlat=${booking.eventLat}&mlon=${booking.eventLng}#map=16/${booking.eventLat}/${booking.eventLng}`
      : booking.venue
        ? `https://www.openstreetmap.org/search?query=${encodeURIComponent(booking.venue)}`
        : null

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 pb-8">
      <Link
        href="/dashboard/customer/bookings"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#541C2C] hover:underline dark:text-[#E5C77B]"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Back to My Bookings
      </Link>

      {/* Header: booking id + status, stage pill ek line-e compact */}
      <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div>
          <p className="flex flex-wrap items-center gap-2 text-xs font-semibold tracking-widest text-[#C9A24B] uppercase">
            Booking #{booking.bookingId}
            <span className="rounded-full bg-[#541C2C] px-2.5 py-0.5 text-[11px] tracking-normal text-[#FAF5ED] normal-case">
              {booking.status}
            </span>
            <span
              className={
                isPaid
                  ? "rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] tracking-normal text-emerald-800 normal-case dark:bg-emerald-950 dark:text-emerald-300"
                  : "rounded-full bg-red-100 px-2.5 py-0.5 text-[11px] tracking-normal text-red-700 normal-case dark:bg-red-950 dark:text-red-300"
              }
            >
              {isPaid ? "Paid" : "Unpaid"}
            </span>
          </p>
          <h1 className="mt-2 font-serif text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {booking.packageName}
          </h1>
        </div>

        <div className="flex flex-nowrap items-center gap-1 overflow-x-auto rounded-2xl border bg-card p-1.5">
          {STAGES.map((stage, index) => {
            const isCurrent = stage === booking.status
            const label =
              stage === "Completed"
                ? isPaid
                  ? "Completed (Paid)"
                  : "Completed (Unpaid)"
                : stage
            return (
              <span
                key={stage}
                className={
                  isCurrent
                    ? "shrink-0 rounded-full bg-[#541C2C] px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-[#FAF5ED]"
                    : index < stageIndex
                      ? "shrink-0 rounded-full px-3 py-1.5 text-xs font-medium whitespace-nowrap text-[#541C2C] dark:text-[#E5C77B]"
                      : "shrink-0 rounded-full px-3 py-1.5 text-xs whitespace-nowrap text-muted-foreground"
                }
              >
                {label}
              </span>
            )
          })}
        </div>
      </div>

      {/* Event Progress */}
      <section className="rounded-2xl border bg-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-serif text-xl font-bold">Event Progress</h2>
          <p className="text-sm text-muted-foreground">
            {booking.status === "Completed"
              ? "All catering milestones completed"
              : booking.status === "Pending"
                ? "Waiting for manager approval"
                : booking.status === "Rejected" || booking.status === "Cancelled"
                  ? `This booking is ${booking.status.toLowerCase()}`
                  : "Your event is on track"}
          </p>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {PROGRESS.map((step) => {
            const stepIndex = STAGES.indexOf(step.label)
            const done = stageIndex >= stepIndex && stageIndex !== -1
            return (
              <div
                key={step.label}
                className="flex items-center gap-3 rounded-xl border bg-background/60 px-4 py-3"
              >
                <span
                  className={
                    done
                      ? "flex size-9 shrink-0 items-center justify-center rounded-full bg-[#541C2C] text-[#FAF5ED]"
                      : "flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground"
                  }
                >
                  <Check aria-hidden="true" className="size-4" />
                </span>
                <span>
                  <span className="block text-sm font-semibold">{step.label}</span>
                  <span className="block text-xs text-muted-foreground">
                    {step.note}
                  </span>
                </span>
              </div>
            )
          })}
        </div>
      </section>

      <div className="grid items-start gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          {/* Package + menu */}
          <section className="overflow-hidden rounded-2xl border bg-card">
            <div className="grid md:grid-cols-2">
              {service?.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={service.image}
                  alt={booking.packageName}
                  className="h-56 w-full object-cover md:h-full md:min-h-72"
                />
              ) : (
                <div className="flex h-56 items-center justify-center bg-[#FAF5ED] text-[#541C2C] md:h-full md:min-h-72 dark:bg-muted">
                  <Store aria-hidden="true" className="size-10" />
                </div>
              )}
              <div className="p-5">
                <p className="text-xs font-semibold tracking-widest text-[#C9A24B] uppercase">
                  {booking.category ?? booking.eventType ?? "Catering Package"}
                </p>
                <h2 className="mt-1 font-serif text-2xl font-bold">
                  {booking.packageName}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Curated by <span className="font-semibold text-foreground">{businessName}</span>
                </p>

                <p className="mt-5 text-xs font-semibold tracking-widest uppercase">
                  Included Menu Items
                </p>
                {menuItems.length > 0 ? (
                  <ul className="mt-3 grid gap-x-4 gap-y-2.5 sm:grid-cols-2">
                    {menuItems.map((item) => (
                      <li key={item.name} className="flex items-start gap-2 text-sm">
                        <CheckCircle2
                          aria-hidden="true"
                          className="mt-0.5 size-4 shrink-0 text-[#C9A24B]"
                        />
                        <span>
                          {item.name}
                          {item.category ? (
                            <span className="block text-xs text-muted-foreground">
                              {item.category}
                            </span>
                          ) : null}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 text-sm text-muted-foreground">
                    Menu details will appear here once the package menu is loaded.
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Event Details */}
          <section className="rounded-2xl border bg-card p-5">
            <h2 className="font-serif text-xl font-bold">Event Details</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-[#FAF5ED] p-4 dark:bg-muted/50">
                <p className="flex items-center gap-1.5 text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                  <CalendarDays aria-hidden="true" className="size-4 text-[#C9A24B]" />
                  Event Date
                </p>
                <p className="mt-1.5 font-semibold">{formatDate(booking.eventDate)}</p>
              </div>
              <div className="rounded-xl bg-[#FAF5ED] p-4 dark:bg-muted/50">
                <p className="flex items-center gap-1.5 text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                  <Users aria-hidden="true" className="size-4 text-[#C9A24B]" />
                  Guest Count
                </p>
                <p className="mt-1.5 font-semibold">{booking.guests} Guests</p>
              </div>
              <div className="rounded-xl bg-[#FAF5ED] p-4 sm:col-span-2 dark:bg-muted/50">
                <p className="flex items-center gap-1.5 text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                  <MapPin aria-hidden="true" className="size-4 text-[#C9A24B]" />
                  Event Location
                </p>
                <p className="mt-1.5 font-semibold">
                  {booking.venue ?? "Location not provided yet"}
                </p>
                {mapUrl ? (
                  <a
                    href={mapUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-block text-sm font-semibold text-[#541C2C] hover:underline dark:text-[#E5C77B]"
                  >
                    View on Map →
                  </a>
                ) : null}
              </div>
              {booking.notes ? (
                <div className="rounded-xl bg-[#FAF5ED] p-4 sm:col-span-2 dark:bg-muted/50">
                  <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                    Special Instructions
                  </p>
                  <p className="mt-1.5 text-sm">{booking.notes}</p>
                </div>
              ) : null}
            </div>
          </section>
        </div>

        <div className="space-y-5">
          {/* Payment Summary */}
          <section className="rounded-2xl border bg-card p-5">
            <h2 className="font-serif text-xl font-bold">Payment Summary</h2>
            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">Price per person</dt>
                <dd className="font-semibold">{formatUsd(booking.pricePerPerson)}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">Guests</dt>
                <dd className="font-semibold">× {booking.guests}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">Service &amp; Setup</dt>
                <dd className="font-semibold">Included</dd>
              </div>
            </dl>
            <div className="mt-4 flex items-center justify-between border-t pt-4">
              <span className="font-semibold">Total Amount</span>
              <span className="font-serif text-2xl font-bold text-[#541C2C] dark:text-[#E5C77B]">
                {formatUsd(booking.totalPrice)}
              </span>
            </div>

            <div className="mt-4 space-y-2 rounded-xl bg-[#FAF5ED] p-4 text-sm dark:bg-muted/50">
              <p className="flex items-center justify-between">
                <span className="text-muted-foreground">Payment Method</span>
                <span className="font-semibold">Card Payment</span>
              </p>
              <p className="flex items-center justify-between">
                <span className="text-muted-foreground">Payment Status</span>
                <span
                  className={
                    isPaid
                      ? "font-semibold text-emerald-700 dark:text-emerald-300"
                      : "font-semibold text-red-600 dark:text-red-300"
                  }
                >
                  {isPaid ? "Paid" : "Unpaid (Due)"}
                </span>
              </p>
              <p className="flex items-center justify-between">
                <span className="text-muted-foreground">Policy</span>
                <span className="font-semibold">Post-event full payment</span>
              </p>
            </div>

            {canPay ? (
              <>
                <button
                  type="button"
                  onClick={handlePay}
                  disabled={isPaying}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#541C2C] px-4 py-3 text-sm font-semibold text-[#FAF5ED] transition-colors hover:bg-[#35121E] disabled:opacity-60"
                >
                  <Lock aria-hidden="true" className="size-4" />
                  {isPaying ? "Opening Secure Checkout…" : "Pay Full Amount"}
                </button>
                <p className="mt-2 flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
                  <CreditCard aria-hidden="true" className="size-3.5" />
                  Secure Checkout · Visa, Mastercard &amp; Debit Cards
                </p>
              </>
            ) : isPaid ? (
              <>
                <button
                  type="button"
                  disabled
                  aria-disabled="true"
                  className="mt-4 flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white opacity-70"
                >
                  <Lock aria-hidden="true" className="size-4" />
                  Paid
                </button>
                <p className="mt-2 text-center text-xs text-muted-foreground">
                  Payment completed. Thank you!
                </p>
              </>
            ) : (
              <p className="mt-4 rounded-xl border border-dashed p-3 text-center text-xs text-muted-foreground">
                No advance payment required. Pay in full only after event
                completion.
              </p>
            )}
          </section>

          {/* Coordinator — real manager info, fake name nai */}
          <section className="rounded-2xl bg-[#35121E] p-5 text-[#FAF5ED]">
            <p className="text-xs font-semibold tracking-widest text-[#C9A24B] uppercase">
              Your Catering Manager
            </p>
            <h2 className="mt-2 font-serif text-xl font-bold">
              {managerName}
              <span className="block text-sm font-normal text-[#FAF5ED]/70">
                {businessName}
              </span>
            </h2>
            <p className="mt-3 text-sm text-[#FAF5ED]/80">
              Available for venue coordination, timing updates, or dietary
              confirmations.
            </p>
            <div className="mt-4 space-y-2 text-sm">
              {managerEmail ? (
                <a
                  href={`mailto:${managerEmail}`}
                  className="flex items-center gap-2 font-semibold text-[#E5C77B] hover:underline"
                >
                  <Mail aria-hidden="true" className="size-4" />
                  {managerEmail}
                </a>
              ) : (
                <p className="text-[#FAF5ED]/70">Manager email not provided yet.</p>
              )}
              {booking.managerPhone ? (
                <a
                  href={`tel:${booking.managerPhone}`}
                  className="flex items-center gap-2 font-semibold text-[#E5C77B] hover:underline"
                >
                  <Phone aria-hidden="true" className="size-4" />
                  {booking.managerPhone}
                </a>
              ) : (
                <p className="text-[#FAF5ED]/70">Manager phone not provided yet.</p>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
