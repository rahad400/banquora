"use client"

// Manager Booking Details (Figma layout, real data)
// Customer avatar photo thakle photo, na thakle initials letter.

import * as React from "react"
import Link from "next/link"
import { ArrowLeft, ExternalLink, MapPin } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@workspace/ui/components/alert-dialog"
import { useToast } from "@/components/shared/toast"
import type { Booking, BookingStatus, CateringService } from "@/lib/api-types"
import {
  getBookingById,
  updateBookingStatus,
} from "@/lib/services/bookings-api"
import { getServiceById } from "@/lib/services/services-api"

const STAGES: BookingStatus[] = [
  "Pending",
  "Confirmed",
  "Preparation",
  "In Progress",
  "Completed",
]

const NEXT_STAGE: Partial<Record<BookingStatus, BookingStatus>> = {
  Confirmed: "Preparation",
  Preparation: "In Progress",
  "In Progress": "Completed",
}

function formatUsd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount)
}

function formatDate(value?: string): string {
  if (!value) return ""
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date)
}

function formatMonthYear(value?: string): string {
  if (!value) return ""
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ""
  return new Intl.DateTimeFormat("en-GB", {
    month: "short",
    year: "numeric",
  }).format(date)
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  const first = parts[0]
  if (!first) return "CU"
  const last = parts[parts.length - 1]
  if (parts.length === 1 || !last) return first.slice(0, 2).toUpperCase()
  return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase()
}

// Avatar: photo thakle photo, na thakle / load fail hole initials
function CustomerAvatar({
  name,
  imageUrl,
}: {
  name: string
  imageUrl?: string
}) {
  const [imageFailed, setImageFailed] = React.useState(false)
  if (imageUrl && !imageFailed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={imageUrl}
        alt={name}
        onError={() => setImageFailed(true)}
        className="size-14 shrink-0 rounded-full border border-border object-cover"
      />
    )
  }
  return (
    <span className="inline-flex size-14 shrink-0 items-center justify-center rounded-full bg-[#F3E2E4] font-serif text-lg font-semibold text-[#541C2C] dark:bg-[#541C2C]/40 dark:text-[#FAF5ED]">
      {getInitials(name)}
    </span>
  )
}

export function ManagerBookingDetails({ bookingId }: { bookingId: string }) {
  const toast = useToast()
  const [booking, setBooking] = React.useState<Booking | null>(null)
  const [service, setService] = React.useState<CateringService | null>(null)
  const [isLoading, setIsLoading] = React.useState(true)
  const [loadError, setLoadError] = React.useState<string | null>(null)
  const [isUpdating, setIsUpdating] = React.useState(false)
  // Accept / Reject / Update Stage — AlertDialog confirm-er jonno
  const [confirmStatus, setConfirmStatus] =
    React.useState<BookingStatus | null>(null)

  React.useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const data = await getBookingById(bookingId)
        if (cancelled) return
        setBooking(data)
        // Package menu/image details-er jonno service-ta ano (fail hole booking-i thakbe)
        try {
          const serviceData = await getServiceById(data.serviceId)
          if (!cancelled) setService(serviceData)
        } catch {
          if (!cancelled) setService(null)
        }
      } catch (error) {
        if (!cancelled) {
          setLoadError(
            error instanceof Error ? error.message : "Could not load booking."
          )
        }
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [bookingId])

  async function handleStatusChange(nextStatus: BookingStatus) {
    if (!booking || isUpdating) return
    if (nextStatus === booking.status) {
      toast.info("No changes to save. Booking already at this stage.")
      return
    }
    const previous = booking
    setIsUpdating(true)
    setBooking({ ...booking, status: nextStatus, bookingStatus: nextStatus })
    try {
      const updated = await updateBookingStatus(booking._id, nextStatus)
      setBooking(updated)
      toast.success(`Booking ${booking.bookingId} updated to ${nextStatus}.`)
    } catch (error) {
      setBooking(previous)
      toast.error(
        error instanceof Error ? error.message : "Could not update booking."
      )
    } finally {
      setIsUpdating(false)
    }
  }

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-6xl space-y-4 pb-8">
        <div className="h-10 w-64 animate-pulse rounded-lg bg-muted" />
        <div className="h-40 animate-pulse rounded-2xl bg-muted" />
        <div className="h-64 animate-pulse rounded-2xl bg-muted" />
      </div>
    )
  }

  if (!booking) {
    return (
      <div className="mx-auto w-full max-w-6xl pb-8">
        <Link
          href="/dashboard/manager/bookings"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#541C2C] dark:text-[#E5C77B]"
        >
          <ArrowLeft aria-hidden="true" className="size-4" /> Back to Booking
          Requests
        </Link>
        <div className="mt-6 rounded-2xl border border-border bg-card p-10 text-center">
          <h1 className="font-serif text-xl font-bold">Booking not found</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {loadError ?? "This booking could not be loaded."}
          </p>
        </div>
      </div>
    )
  }

  const customerName = booking.customerName || booking.customerEmail
  const total = booking.totalPrice || booking.pricePerPerson * booking.guests
  const nextStage = NEXT_STAGE[booking.status]
  const menuItems = service?.menuItems ?? []
  const menuGroups = menuItems.reduce<Record<string, typeof menuItems>>(
    (groups, item) => {
      const course = item.category || "Menu"
      groups[course] = [...(groups[course] ?? []), item]
      return groups
    },
    {}
  )
  const isPaid = booking.paymentStatus === "Paid"

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 pb-8">
      <div>
        <Link
          href="/dashboard/manager/bookings"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#541C2C] hover:underline dark:text-[#E5C77B]"
        >
          <ArrowLeft aria-hidden="true" className="size-4" /> Back to Booking
          Requests
        </Link>
        <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-widest text-[#C9A24B] uppercase">
              Booking #{booking.bookingId}{" "}
              <span className="ml-1 rounded-full bg-[#C9A24B]/15 px-2 py-0.5 text-[11px] text-[#7A5D1A] normal-case dark:text-[#E5C77B]">
                {booking.status}
              </span>
            </p>
            <h1 className="mt-1 font-serif text-2xl font-bold tracking-tight sm:text-3xl">
              {booking.eventType ? `${booking.eventType} — ` : ""}
              {customerName}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Submitted {formatDate(booking.createdAt)} · Event on{" "}
              {formatDate(booking.eventDate)} · {booking.guests} Guests
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2.5">
            <span className="mr-1 text-xs text-muted-foreground">Stage:</span>
            {STAGES.map((stage) => (
              <span
                key={stage}
                className={cn(
                  "rounded-full px-2.5 py-1 text-[11px] font-semibold",
                  booking.status === stage
                    ? "bg-[#541C2C] text-white dark:bg-[#7D2940]"
                    : "bg-muted text-muted-foreground"
                )}
              >
                {stage}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0 space-y-6">
          {/* Customer Information */}
          <section className="rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-3">
              <h2 className="font-serif text-lg font-bold">
                Customer Information
              </h2>
              {booking.customerSince && (
                <p className="text-xs text-muted-foreground">
                  Member since {formatMonthYear(booking.customerSince)}
                </p>
              )}
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex min-w-0 items-center gap-4">
                <CustomerAvatar
                  name={customerName}
                  imageUrl={booking.customerImage}
                />
                <div className="min-w-0">
                  <p className="font-semibold">{customerName}</p>
                  <p className="truncate text-sm text-muted-foreground">
                    {booking.customerEmail}
                  </p>
                </div>
              </div>
              {booking.phone && (
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">Contact Phone</p>
                  <p className="font-semibold">{booking.phone}</p>
                </div>
              )}
            </div>
          </section>

          {/* Event Details */}
          <section className="rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6">
            <h2 className="border-b border-border pb-3 font-serif text-lg font-bold">
              Event Details
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-[#FAF5ED] p-4 dark:bg-muted/40">
                <p className="text-xs text-muted-foreground">Event Date</p>
                <p className="mt-1 font-semibold">
                  {formatDate(booking.eventDate)}
                </p>
              </div>
              <div className="rounded-xl bg-[#FAF5ED] p-4 dark:bg-muted/40">
                <p className="text-xs text-muted-foreground">
                  Confirmed Guest Count
                </p>
                <p className="mt-1 font-semibold">{booking.guests} Guests</p>
              </div>
              {booking.venue && (
                <div className="rounded-xl bg-[#FAF5ED] p-4 sm:col-span-2 dark:bg-muted/40">
                  <p className="text-xs text-muted-foreground">
                    Event Venue Location
                  </p>
                  <p className="mt-1 font-semibold">{booking.venue}</p>
                </div>
              )}
            </div>
            {booking.notes && (
              <div className="mt-4">
                <p className="text-sm font-semibold">Special Requirements</p>
                <p className="mt-2 rounded-xl bg-[#FAF5ED] p-4 text-sm text-muted-foreground dark:bg-muted/40">
                  {booking.notes}
                </p>
              </div>
            )}
          </section>

          {/* Selected Package & Menu */}
          <section className="rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-3">
              <h2 className="font-serif text-lg font-bold">
                Selected Package &amp; Included Menu
              </h2>
              <span className="rounded-full border border-border px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
                Fixed Package Rate
              </span>
            </div>
            <div className="mt-4 flex flex-col gap-4 rounded-xl bg-[#FAF5ED] p-4 sm:flex-row dark:bg-muted/40">
              {service?.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={service.imageUrl}
                  alt={booking.packageName}
                  className="h-32 w-full shrink-0 rounded-xl object-cover sm:w-44"
                />
              ) : (
                <div className="flex h-32 w-full shrink-0 items-center justify-center rounded-xl bg-muted text-xs text-muted-foreground sm:w-44">
                  No photo
                </div>
              )}
              <div className="min-w-0">
                {booking.eventType && (
                  <p className="text-[11px] font-semibold tracking-widest text-[#C9A24B] uppercase">
                    {booking.eventType}
                  </p>
                )}
                <p className="mt-1 font-serif text-lg font-bold">
                  {booking.packageName}
                </p>
                {service && (
                  <p className="mt-1 text-sm text-muted-foreground">
                    Minimum {service.minGuests} guests
                  </p>
                )}
                <div className="mt-2 flex flex-wrap items-center gap-4">
                  <p className="font-bold text-[#541C2C] dark:text-[#E5C77B]">
                    ${booking.pricePerPerson} / person
                  </p>
                  <Link
                    href={`/dashboard/manager/services/${booking.serviceId}`}
                    className="text-sm font-semibold text-[#541C2C] underline underline-offset-2 dark:text-[#E5C77B]"
                  >
                    View Package Spec
                  </Link>
                </div>
              </div>
            </div>

            {menuItems.length > 0 ? (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {Object.entries(menuGroups).map(([course, items]) => (
                  <div
                    key={course}
                    className="rounded-xl border border-border p-4"
                  >
                    <p className="text-[11px] font-semibold tracking-widest text-[#C9A24B] uppercase">
                      {course}
                    </p>
                    <ul className="mt-2 space-y-2.5">
                      {items.map((item, index) => (
                        <li
                          key={`${item.name}-${index}`}
                          className="flex items-center gap-3"
                        >
                          {item.imageUrl && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={item.imageUrl}
                              alt={item.name}
                              className="size-10 shrink-0 rounded-lg object-cover"
                            />
                          )}
                          <div className="min-w-0">
                            <p className="text-sm font-medium">{item.name}</p>
                            {item.description && (
                              <p className="text-xs text-muted-foreground">
                                {item.description}
                              </p>
                            )}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-sm text-muted-foreground">
                Menu details are not available for this package yet.
              </p>
            )}
          </section>
        </div>

        <div className="space-y-6">
          {/* Manager Actions */}
          <section className="rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6">
            <h2 className="border-b border-border pb-3 font-serif text-lg font-bold">
              Manager Actions
            </h2>
            {booking.status === "Pending" && (
              <>
                <p className="mt-4 text-sm text-muted-foreground">
                  Confirm availability for {formatDate(booking.eventDate)} to
                  accept this booking, or decline the request.
                </p>
                <button
                  type="button"
                  disabled={isUpdating}
                  onClick={() => setConfirmStatus("Confirmed")}
                  className="mt-4 h-11 w-full rounded-lg bg-[#541C2C] text-sm font-semibold text-white transition-colors hover:bg-[#6A2438] disabled:opacity-50 dark:bg-[#7D2940]"
                >
                  Accept Booking Request
                </button>
                <button
                  type="button"
                  disabled={isUpdating}
                  onClick={() => setConfirmStatus("Rejected")}
                  className="mt-2.5 h-11 w-full rounded-lg border border-red-300 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50 disabled:opacity-50 dark:border-red-900 dark:text-red-300 dark:hover:bg-red-950/40"
                >
                  Reject Request
                </button>
              </>
            )}
            {nextStage && (
              <>
                <p className="mt-4 text-sm text-muted-foreground">
                  Current stage: <strong>{booking.status}</strong>. Move the
                  event to the next stage when ready.
                </p>
                <button
                  type="button"
                  disabled={isUpdating}
                  onClick={() => setConfirmStatus(nextStage)}
                  className="mt-4 h-11 w-full rounded-lg bg-[#541C2C] text-sm font-semibold text-white transition-colors hover:bg-[#6A2438] disabled:opacity-50 dark:bg-[#7D2940]"
                >
                  Update Stage to {nextStage}
                </button>
              </>
            )}
            {booking.status === "Completed" && (
              <p className="mt-4 text-sm text-muted-foreground">
                Event completed.{" "}
                {isPaid
                  ? "Payment has been received."
                  : "Waiting for the customer to pay via Secure Checkout."}
              </p>
            )}
            {(booking.status === "Rejected" ||
              booking.status === "Cancelled") && (
              <p className="mt-4 text-sm text-muted-foreground">
                This booking is {booking.status.toLowerCase()}. No further
                action is available.
              </p>
            )}
          </section>

          {/* Pricing & Payment */}
          <section className="rounded-2xl bg-[#35121E] p-5 text-[#FAF5ED] shadow-xs sm:p-6">
            <div className="flex items-baseline justify-between border-b border-white/15 pb-3">
              <h2 className="font-serif text-lg font-bold">
                Pricing &amp; Payment
              </h2>
              <span className="text-[11px] font-semibold tracking-wider text-[#C8A46A] uppercase">
                Read-Only
              </span>
            </div>
            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-white/70">Package Rate</dt>
                <dd className="font-medium">
                  ${booking.pricePerPerson} / person
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-white/70">Guest Count</dt>
                <dd className="font-medium">{booking.guests} guests</dd>
              </div>
              <div className="flex items-baseline justify-between border-t border-white/15 pt-3">
                <dt className="font-semibold">Total Amount</dt>
                <dd className="font-serif text-2xl font-bold text-[#C8A46A]">
                  {formatUsd(total)}
                </dd>
              </div>
            </dl>
            <div className="mt-4 rounded-xl bg-white/5 p-4 text-sm">
              <p className="text-xs text-white/60">Payment Status</p>
              <p className="mt-1 font-semibold">
                {isPaid
                  ? "Paid"
                  : booking.status === "Completed"
                    ? "Awaiting Payment — Event Completed"
                    : "Unpaid — Pending Event Completion"}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-white/70">
                Full payment is settled online by the customer via Secure
                Checkout after the event is completed.
              </p>
            </div>
          </section>

          {/* Customer Location Map */}
          <section className="rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6">
            <div className="flex items-center gap-2">
              <MapPin className="size-5 text-[#541C2C] dark:text-[#C8A46A]" />
              <h2 className="font-serif text-lg font-bold">Customer Location</h2>
            </div>
            <p className="mt-2 text-sm font-medium">
              {booking.venue || booking.eventLocation || "Location not provided yet"}
            </p>
            {typeof booking.eventLat === "number" &&
            typeof booking.eventLng === "number" ? (
              <>
                <iframe
                  title="Customer event location map"
                  src={`https://www.openstreetmap.org/export/embed.html?bbox=${booking.eventLng - 0.01}%2C${booking.eventLat - 0.01}%2C${booking.eventLng + 0.01}%2C${booking.eventLat + 0.01}&layer=mapnik&marker=${booking.eventLat}%2C${booking.eventLng}`}
                  className="mt-4 h-56 w-full rounded-xl border border-border"
                  loading="lazy"
                />
                <a
                  href={`https://www.openstreetmap.org/?mlat=${booking.eventLat}&mlon=${booking.eventLng}#map=15/${booking.eventLat}/${booking.eventLng}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[#541C2C] underline underline-offset-4 dark:text-[#C8A46A]"
                >
                  Open in OpenStreetMap
                  <ExternalLink className="size-4" />
                </a>
              </>
            ) : booking.venue || booking.eventLocation ? (
              <a
                href={`https://www.openstreetmap.org/search?query=${encodeURIComponent(booking.venue || booking.eventLocation || "")}`}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[#541C2C] underline underline-offset-4 dark:text-[#C8A46A]"
              >
                View venue on Map
                <ExternalLink className="size-4" />
              </a>
            ) : null}
          </section>
        </div>
      </div>

      {/* Accept / Reject / Update Stage — AlertDialog confirm */}
      <AlertDialog
        open={confirmStatus !== null}
        onOpenChange={(open) => {
          if (!open) setConfirmStatus(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirmStatus === "Confirmed"
                ? "Accept this booking?"
                : confirmStatus === "Rejected"
                  ? "Reject this booking?"
                  : confirmStatus === "Completed"
                    ? "Mark event as Completed?"
                    : `Update stage to ${confirmStatus}?`}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirmStatus === "Completed"
                ? `${booking.packageName} (${booking.bookingId}) will be marked Completed. The customer can then pay the full amount of ${formatUsd(total)}.`
                : confirmStatus
                  ? `${booking.packageName} (${booking.bookingId}) from ${customerName} will move from ${booking.status} to ${confirmStatus}.`
                  : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              {booking.status === "Pending"
                ? "Keep Pending"
                : "Keep Current Stage"}
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={isUpdating}
              className={
                confirmStatus === "Rejected"
                  ? "bg-red-600 text-white hover:bg-red-700"
                  : undefined
              }
              onClick={() => {
                if (!confirmStatus) return
                const nextStatus = confirmStatus
                setConfirmStatus(null)
                void handleStatusChange(nextStatus)
              }}
            >
              {confirmStatus === "Confirmed"
                ? "Accept Booking"
                : confirmStatus === "Rejected"
                  ? "Reject Request"
                  : confirmStatus === "Completed"
                    ? "Yes, Mark Completed"
                    : `Update to ${confirmStatus}`}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
