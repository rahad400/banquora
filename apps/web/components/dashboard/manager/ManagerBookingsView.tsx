"use client"

import * as React from "react"
import Link from "next/link"
import {
  Check,
  ClipboardList,
  Clock,
  Eye,
  Mail,
  MapPin,
  MoreHorizontal,
  Phone,
  Search,
  Users,
  X,
  XCircle,
} from "lucide-react"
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
import { useSession } from "@/lib/auth-client"
import type { Booking, BookingStatus } from "@/lib/api-types"
import { useQueryFilters } from "@/lib/use-query-filters"
import {
  getManagerBookings,
  updateBookingStatus,
} from "@/lib/services/bookings-api"
import { getProfile } from "@/lib/services/profile-api"

const PAGE_SIZE = 6

// Manager stage flow: Confirmed -> Preparation -> In Progress -> Completed.
// Completed dile customer-er Pay button khulbe (pay-after-completion).
const NEXT_STAGE: Partial<Record<BookingStatus, BookingStatus>> = {
  Confirmed: "Preparation",
  Preparation: "In Progress",
  "In Progress": "Completed",
}
type BookingTab = "pending" | "confirmed" | "rejected" | "all"

const STATUS_BADGE_STYLES: Record<BookingStatus, string> = {
  Pending:
    "bg-amber-100/80 text-amber-900 dark:bg-amber-950/60 dark:text-amber-300",
  Confirmed:
    "bg-[#C9A24B]/15 text-[#7A5D1A] dark:bg-[#C9A24B]/20 dark:text-[#E5C77B]",
  Preparation:
    "bg-blue-100/80 text-blue-900 dark:bg-blue-950/60 dark:text-blue-300",
  "In Progress":
    "bg-purple-100/80 text-purple-900 dark:bg-purple-950/60 dark:text-purple-300",
  Completed:
    "bg-emerald-100/80 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300",
  Rejected: "bg-red-100/80 text-red-800 dark:bg-red-950/60 dark:text-red-300",
  Cancelled: "bg-muted text-muted-foreground",
}

function formatUsd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount)
}

function formatEventDate(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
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

function isConfirmedGroup(status: BookingStatus): boolean {
  return (
    status === "Confirmed" ||
    status === "Preparation" ||
    status === "In Progress" ||
    status === "Completed"
  )
}

export function ManagerBookingsView() {
  const { data: session } = useSession()
  const toast = useToast()

  const [bookings, setBookings] = React.useState<Booking[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [loadError, setLoadError] = React.useState<string | null>(null)

  // Search URL query-te thake: ?search=customer-name
  const { values: filters, setValue: setFilter } = useQueryFilters({
    search: "",
    status: "all",
    page: "1",
  })
  const search = filters.search
  const activeTab: BookingTab =
    filters.status === "pending" ||
    filters.status === "confirmed" ||
    filters.status === "rejected"
      ? filters.status
      : "all"
  const [businessName, setBusinessName] = React.useState("")
  const setSearch = (value: string) => {
    setFilter("search", value)
    setFilter("page", "1")
  }
  const setTab = (tab: BookingTab) => {
    setFilter("status", tab)
    setFilter("page", "1")
  }
  const [actionBookingId, setActionBookingId] = React.useState<string | null>(null)
  const [updatingId, setUpdatingId] = React.useState<string | null>(null)
  const [selectedBooking, setSelectedBooking] = React.useState<Booking | null>(
    null
  )
  // Accept/Reject AlertDialog confirm
  const [confirmAction, setConfirmAction] = React.useState<{
    booking: Booking
    nextStatus: BookingStatus
  } | null>(null)

  const partnerLabel =
    businessName || session?.user?.name || "Partner Portal"

  React.useEffect(() => {
    getProfile()
      .then((profile) => setBusinessName(profile.businessName ?? ""))
      .catch(() => setBusinessName(""))
  }, [])

  const loadBookings = React.useCallback(async () => {
    setIsLoading(true)
    setLoadError(null)
    try {
      const data = await getManagerBookings()
      setBookings(data)
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Could not load booking requests."
      setLoadError(message)
      setBookings([])
    } finally {
      setIsLoading(false)
    }
  }, [])

  React.useEffect(() => {
    void loadBookings()
  }, [loadBookings])

  // Action center dialog / details Escape diye bondho hoy
  React.useEffect(() => {
    if (!actionBookingId && !selectedBooking) return
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setActionBookingId(null)
        setSelectedBooking(null)
      }
    }
    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [actionBookingId, selectedBooking])

  async function handleStatusChange(
    booking: Booking,
    nextStatus: BookingStatus
  ) {
    setActionBookingId(null)
    if (updatingId === booking._id) return

    const previous = bookings
    setUpdatingId(booking._id)
    setBookings((prev) =>
      prev.map((item) =>
        item._id === booking._id
          ? {
              ...item,
              status: nextStatus,
              bookingStatus: nextStatus,
              paymentStatus:
                nextStatus === "Completed" && item.paymentStatus !== "Paid"
                  ? "Awaiting Payment"
                  : item.paymentStatus,
            }
          : item
      )
    )
    if (selectedBooking?._id === booking._id) {
      setSelectedBooking({ ...booking, status: nextStatus })
    }

    try {
      const updated = await updateBookingStatus(booking._id, nextStatus)
      // Server theke asha real status diye list update (dynamic, reload charai)
      setBookings((prev) =>
        prev.map((item) => (item._id === booking._id ? updated : item))
      )
      toast.success(
        nextStatus === "Confirmed"
          ? `Booking ${booking.bookingId} accepted.`
          : nextStatus === "Rejected"
            ? `Booking ${booking.bookingId} rejected.`
            : nextStatus === "Completed"
              ? `Booking ${booking.bookingId} completed. Customer can now pay.`
              : `Booking ${booking.bookingId} updated to ${nextStatus}.`
      )
    } catch (error) {
      setBookings(previous)
      if (selectedBooking?._id === booking._id) {
        setSelectedBooking(booking)
      }
      const message =
        error instanceof Error
          ? error.message
          : "Could not update booking status."
      toast.error(message)
    } finally {
      setUpdatingId(null)
    }
  }

  const counts = React.useMemo(() => {
    const pending = bookings.filter((b) => b.status === "Pending").length
    const confirmed = bookings.filter((b) => isConfirmedGroup(b.status)).length
    const rejected = bookings.filter(
      (b) => b.status === "Rejected" || b.status === "Cancelled"
    ).length
    return {
      total: bookings.length,
      pending,
      confirmed,
      rejected,
    }
  }, [bookings])

  const filteredBookings = React.useMemo(() => {
    const query = search.trim().toLowerCase()
    return bookings.filter((booking) => {
      const tabMatch =
        activeTab === "all" ||
        (activeTab === "pending" && booking.status === "Pending") ||
        (activeTab === "confirmed" && isConfirmedGroup(booking.status)) ||
        (activeTab === "rejected" &&
          (booking.status === "Rejected" || booking.status === "Cancelled"))
      if (!tabMatch) return false
      if (!query) return true
      return (
        booking.customerName.toLowerCase().includes(query) ||
        booking.bookingId.toLowerCase().includes(query) ||
        booking.packageName.toLowerCase().includes(query) ||
        (booking.venue ?? "").toLowerCase().includes(query)
      )
    })
  }, [bookings, search, activeTab])

  const totalPages = Math.max(1, Math.ceil(filteredBookings.length / PAGE_SIZE))
  const currentPage = Math.min(
    totalPages,
    Math.max(1, Number.parseInt(filters.page, 10) || 1)
  )
  const pageBookings = filteredBookings.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  )

  const hasActiveSearch = search.trim().length > 0
  const actionBooking =
    bookings.find((booking) => booking._id === actionBookingId) ?? null

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 pb-8">
      {/* Header Row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-widest text-[#C9A24B] uppercase">
            {partnerLabel}
          </p>
          <h1 className="mt-1 font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Booking Requests
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Review incoming package bookings, confirm event availability, or
            decline requests with a reason. Package prices are fixed per guest.
          </p>
        </div>

        <div className="inline-flex shrink-0 items-center gap-2.5 self-start rounded-xl border border-border bg-card px-4 py-2.5 shadow-xs">
          <Clock
            aria-hidden="true"
            className="size-4 shrink-0 text-[#C9A24B]"
          />
          <div className="text-xs leading-tight">
            <p className="font-semibold text-foreground">
              {counts.pending} Pending Review
            </p>
          </div>
        </div>
      </div>

      {/* 4 KPI Cards (2x2 on phone/tablet, 4-across on desktop — no orphan card) */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-5">
          <p className="text-xs font-medium text-muted-foreground">
            Total Requests
          </p>
          <p className="mt-2 font-serif text-2xl font-bold text-foreground sm:text-3xl">
            {counts.total}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-5">
          <p className="text-xs font-medium text-muted-foreground">
            Pending Action
          </p>
          <p className="mt-2 font-serif text-2xl font-bold text-[#B38728] sm:text-3xl dark:text-[#D4B05E]">
            {counts.pending}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-5">
          <p className="text-xs font-medium text-muted-foreground">Confirmed</p>
          <p className="mt-2 font-serif text-2xl font-bold text-[#541C2C] sm:text-3xl dark:text-[#FAF5ED]">
            {counts.confirmed}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-5">
          <p className="text-xs font-medium text-muted-foreground">Rejected</p>
          <p className="mt-2 font-serif text-2xl font-bold text-red-600 sm:text-3xl dark:text-red-400">
            {counts.rejected}
          </p>
        </div>
      </div>

      {/* Tabs + Search (Figma layout) */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-3 shadow-xs sm:p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { key: "pending", label: `Pending (${counts.pending})` },
              { key: "confirmed", label: `Confirmed (${counts.confirmed})` },
              { key: "rejected", label: `Rejected (${counts.rejected})` },
              { key: "all", label: `All (${counts.total})` },
            ] as { key: BookingTab; label: string }[]
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setTab(tab.key)}
              className={cn(
                "inline-flex h-9 items-center rounded-lg border px-3.5 text-xs font-semibold transition-colors",
                activeTab === tab.key
                  ? "border-[#541C2C] bg-[#541C2C] text-white dark:border-[#7D2940] dark:bg-[#7D2940]"
                  : "border-border bg-background text-foreground hover:border-[#C9A24B]"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="relative w-full lg:max-w-sm">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customer, package, or venue..."
            aria-label="Search customer, package, or venue"
            className="h-10 w-full rounded-lg border border-input bg-background pr-3.5 pl-10 text-sm text-foreground placeholder:text-muted-foreground focus:border-[#C9A24B] focus:outline-none focus:ring-2 focus:ring-[#C9A24B]/20"
          />
        </div>
      </div>

      {/* 7-Column Bookings Table inside Card (scrolls inside itself on mobile) */}
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="border-b border-border bg-muted/40 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
              <tr>
                <th className="px-4 py-3.5 whitespace-nowrap">Customer</th>
                <th className="px-4 py-3.5 whitespace-nowrap">
                  Date &amp; Location
                </th>
                <th className="px-4 py-3.5 whitespace-nowrap">Guests</th>
                <th className="px-4 py-3.5 whitespace-nowrap">Package</th>
                <th className="px-4 py-3.5 whitespace-nowrap">Total</th>
                <th className="px-4 py-3.5 whitespace-nowrap">Status</th>
                <th className="px-4 py-3.5 text-right whitespace-nowrap">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-border">
              {/* Loading Skeleton Rows */}
              {isLoading &&
                [1, 2, 3].map((row) => (
                  <tr key={row}>
                    <td colSpan={7} className="px-4 py-4">
                      <div className="h-10 w-full animate-pulse rounded-lg bg-muted" />
                    </td>
                  </tr>
                ))}

              {/* Empty / Offline State */}
              {!isLoading && filteredBookings.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center">
                    <div className="mx-auto flex max-w-md flex-col items-center">
                      <span className="inline-flex size-12 items-center justify-center rounded-full bg-[#541C2C]/10 text-[#541C2C] dark:bg-[#C9A24B]/15 dark:text-[#D4B05E]">
                        <ClipboardList aria-hidden="true" className="size-5" />
                      </span>
                      <h2 className="mt-4 font-serif text-lg font-semibold text-foreground">
                        {hasActiveSearch
                          ? "No booking requests match your search"
                          : "No booking requests yet"}
                      </h2>
                      <p className="mt-1.5 text-sm text-muted-foreground">
                        {hasActiveSearch
                          ? "Try a different customer name, package, or venue."
                          : loadError
                            ? loadError
                            : "When a customer requests one of your catering packages, it will appear here for you to accept or decline."}
                      </p>
                      <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                        {hasActiveSearch ? (
                          <button
                            type="button"
                            onClick={() => { setSearch(""); setTab("all") }}
                            className="inline-flex h-9 items-center rounded-lg border border-border bg-background px-4 text-xs font-semibold text-foreground transition-colors hover:border-[#C9A24B]"
                          >
                            Clear Search
                          </button>
                        ) : (
                          loadError && (
                            <button
                              type="button"
                              onClick={() => void loadBookings()}
                              className="inline-flex h-9 items-center rounded-lg border border-border bg-background px-4 text-xs font-semibold text-foreground transition-colors hover:border-[#C9A24B]"
                            >
                              Retry
                            </button>
                          )
                        )}
                      </div>
                    </div>
                  </td>
                </tr>
              )}

              {/* Real Booking Rows */}
              {!isLoading &&
                pageBookings.map((booking) => {
                  const isPending = booking.status === "Pending"
                  const isBusy = updatingId === booking._id
                  const computedTotal =
                    booking.totalPrice ||
                    booking.pricePerPerson * booking.guests

                  return (
                    <tr
                      key={booking._id}
                      className="align-top transition-colors hover:bg-muted/25"
                    >
                      {/* Customer */}
                      <td className="px-4 py-4">
                        <div className="flex items-start gap-2.5">
                          {booking.customerImage ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={booking.customerImage} alt={booking.customerName} className="size-8 shrink-0 rounded-full object-cover" />
                          ) : (
                            <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-[#541C2C]/10 text-xs font-semibold text-[#541C2C] dark:bg-[#C9A24B]/15 dark:text-[#D4B05E]">
                              {getInitials(booking.customerName)}
                            </span>
                          )}
                          <div className="min-w-0">
                            <p className="font-semibold leading-snug text-foreground">
                              {booking.customerName}
                            </p>
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              {booking.bookingId}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Date & Location */}
                      <td className="max-w-[200px] px-4 py-4">
                        <p className="font-medium text-foreground">
                          {formatEventDate(booking.eventDate)}
                        </p>
                        {booking.venue && (
                          <p className="mt-0.5 text-xs leading-snug text-muted-foreground">
                            {booking.venue}
                          </p>
                        )}
                      </td>

                      {/* Guests */}
                      <td className="px-4 py-4 font-medium text-foreground whitespace-nowrap">
                        {booking.guests}
                      </td>

                      {/* Package + Event Type merged underneath */}
                      <td className="max-w-[200px] px-4 py-4">
                        <p className="font-semibold leading-snug text-foreground">
                          {booking.packageName}
                        </p>
                        {booking.eventType && (
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {booking.eventType}
                          </p>
                        )}
                      </td>

                      {/* Total + per-person rate */}
                      <td className="px-4 py-4 whitespace-nowrap">
                        <p className="font-bold text-foreground">
                          {formatUsd(computedTotal)}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          ${booking.pricePerPerson} / person
                        </p>
                      </td>

                      {/* Status */}
                      <td className="px-4 py-4 whitespace-nowrap">
                        <span
                          className={cn(
                            "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold",
                            STATUS_BADGE_STYLES[booking.status]
                          )}
                        >
                          {booking.status}
                        </span>
                      </td>

                      {/* Actions: shudhu ⋯ icon, click-e center dialog */}
                      <td className="px-4 py-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          aria-label={`Actions for ${booking.bookingId}`}
                          disabled={isBusy}
                          onClick={() => setActionBookingId(booking._id)}
                          className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-foreground transition-colors hover:border-[#C9A24B] disabled:opacity-50"
                        >
                          <MoreHorizontal aria-hidden="true" className="size-4" />
                        </button>
                      </td>
                    </tr>
                  )
                })}
            </tbody>
          </table>
        </div>
      </div>

      {filteredBookings.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            Showing {(currentPage - 1) * PAGE_SIZE + 1}–
            {Math.min(currentPage * PAGE_SIZE, filteredBookings.length)} of{" "}
            {filteredBookings.length} requests
          </p>
          <div className="flex items-center gap-2">
            <button type="button" disabled={currentPage <= 1} onClick={() => setFilter("page", String(currentPage - 1))} className="inline-flex h-9 items-center rounded-lg border border-border bg-card px-3.5 text-xs font-semibold disabled:opacity-50">Previous</button>
            <span className="text-xs font-medium">Page {currentPage} of {totalPages}</span>
            <button type="button" disabled={currentPage >= totalPages} onClick={() => setFilter("page", String(currentPage + 1))} className="inline-flex h-9 items-center rounded-lg border border-border bg-card px-3.5 text-xs font-semibold disabled:opacity-50">Next</button>
          </div>
        </div>
      )}


      {/* Action ⋯ center dialog: customer + package header, info, map, actions */}
      {actionBooking && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Actions for ${actionBooking.bookingId}`}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4"
          onClick={() => setActionBookingId(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-border bg-card shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3 border-b border-border p-5">
              {actionBooking.customerImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={actionBooking.customerImage} alt={actionBooking.customerName} className="size-11 shrink-0 rounded-full object-cover" />
              ) : (
                <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-[#541C2C]/10 text-sm font-semibold text-[#541C2C] dark:bg-[#C9A24B]/15 dark:text-[#D4B05E]">
                  {getInitials(actionBooking.customerName)}
                </span>
              )}
              <div className="min-w-0 flex-1">
                <h2 className="font-serif text-lg leading-snug font-bold break-words text-foreground">
                  {actionBooking.customerName}
                </h2>
                <p className="mt-0.5 text-sm leading-snug break-words text-muted-foreground">
                  {actionBooking.packageName}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {actionBooking.bookingId} · {actionBooking.status}
                </p>
              </div>
              <button type="button" aria-label="Close actions" onClick={() => setActionBookingId(null)} className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-border text-muted-foreground hover:text-foreground">
                <X aria-hidden="true" className="size-4" />
              </button>
            </div>

            <div className="space-y-2.5 p-5 text-sm">
              <p className="flex items-center gap-2 break-all"><Mail className="size-4 shrink-0 text-[#C9A24B]" />{actionBooking.customerEmail || "Email not provided"}</p>
              <p className="flex items-center gap-2"><Phone className="size-4 shrink-0 text-[#C9A24B]" />{actionBooking.phone || "Phone not provided yet"}</p>
              <p className="flex items-center gap-2"><Users className="size-4 shrink-0 text-[#C9A24B]" />{actionBooking.guests} guests · {formatEventDate(actionBooking.eventDate)} · {formatUsd(actionBooking.totalPrice || actionBooking.pricePerPerson * actionBooking.guests)}</p>
              {actionBooking.venue && (
                <p className="flex items-start gap-2"><MapPin className="mt-0.5 size-4 shrink-0 text-[#C9A24B]" /><span className="break-words">{actionBooking.venue}</span></p>
              )}
              {actionBooking.eventLat != null && actionBooking.eventLng != null ? (
                <div className="overflow-hidden rounded-xl border border-border">
                  <iframe title="Event location map" loading="lazy" className="h-44 w-full"
                    src={`https://www.openstreetmap.org/export/embed.html?bbox=${actionBooking.eventLng - 0.01}%2C${actionBooking.eventLat - 0.01}%2C${actionBooking.eventLng + 0.01}%2C${actionBooking.eventLat + 0.01}&layer=mapnik&marker=${actionBooking.eventLat}%2C${actionBooking.eventLng}`} />
                  <a href={`https://www.openstreetmap.org/?mlat=${actionBooking.eventLat}&mlon=${actionBooking.eventLng}#map=15/${actionBooking.eventLat}/${actionBooking.eventLng}`} target="_blank" rel="noreferrer" className="block px-3 py-2 text-xs font-semibold text-[#541C2C] hover:underline dark:text-[#D4B05E]">
                    Open this location in OpenStreetMap
                  </a>
                </div>
              ) : actionBooking.venue ? (
                <a href={`https://www.openstreetmap.org/search?query=${encodeURIComponent(actionBooking.venue)}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#541C2C] hover:underline dark:text-[#D4B05E]">
                  <MapPin className="size-3.5" /> View venue on Map
                </a>
              ) : null}
            </div>

            <div className="space-y-1 border-t border-border p-3">
              <Link href={`/dashboard/manager/bookings/${actionBooking._id}`} onClick={() => setActionBookingId(null)} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted">
                <Eye className="size-4 text-[#C9A24B]" /> View Details
              </Link>
              {NEXT_STAGE[actionBooking.status] && (
                <button type="button" disabled={updatingId === actionBooking._id} onClick={() => setConfirmAction({ booking: actionBooking, nextStatus: NEXT_STAGE[actionBooking.status] as BookingStatus })} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-[#541C2C] transition-colors hover:bg-muted disabled:opacity-50 dark:text-[#D4B05E]">
                  <Check className="size-4" /> Update Stage to {NEXT_STAGE[actionBooking.status]}
                </button>
              )}
              {actionBooking.status === "Pending" && (
                <>
                  <button type="button" disabled={updatingId === actionBooking._id} onClick={() => setConfirmAction({ booking: actionBooking, nextStatus: "Confirmed" })} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-[#541C2C] transition-colors hover:bg-muted disabled:opacity-50 dark:text-[#D4B05E]">
                    <Check className="size-4" /> Accept Booking
                  </button>
                  <button type="button" disabled={updatingId === actionBooking._id} onClick={() => setConfirmAction({ booking: actionBooking, nextStatus: "Rejected" })} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50 dark:hover:bg-red-950/40">
                    <XCircle className="size-4" /> Reject Request
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Lightweight Booking Details Modal */}
      {selectedBooking && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-detail-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelectedBooking(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-border bg-card p-5 shadow-xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold tracking-wider text-[#C9A24B] uppercase">
                  Booking {selectedBooking.bookingId}
                </p>
                <h2
                  id="booking-detail-title"
                  className="mt-1 font-serif text-xl font-bold text-foreground"
                >
                  {selectedBooking.packageName}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close booking details"
                onClick={() => setSelectedBooking(null)}
                className="inline-flex size-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:text-foreground"
              >
                <X aria-hidden="true" className="size-4" />
              </button>
            </div>

            <dl className="mt-5 grid grid-cols-1 gap-3 rounded-xl border border-border bg-background/60 p-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-muted-foreground">Customer</dt>
                <dd className="mt-0.5 font-semibold text-foreground">
                  {selectedBooking.customerName}
                </dd>
                <dd className="text-xs text-muted-foreground">
                  {selectedBooking.customerEmail}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Status</dt>
                <dd className="mt-1">
                  <span
                    className={cn(
                      "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
                      STATUS_BADGE_STYLES[selectedBooking.status]
                    )}
                  >
                    {selectedBooking.status}
                  </span>
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Event Date</dt>
                <dd className="mt-0.5 font-medium text-foreground">
                  {formatEventDate(selectedBooking.eventDate)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Guests</dt>
                <dd className="mt-0.5 font-medium text-foreground">
                  {selectedBooking.guests} guests
                </dd>
              </div>
              {selectedBooking.venue && (
                <div className="sm:col-span-2">
                  <dt className="text-xs text-muted-foreground">Location</dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {selectedBooking.venue}
                  </dd>
                </div>
              )}
              <div className="border-t border-border pt-3 sm:col-span-2">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs text-muted-foreground">
                    Total (${selectedBooking.pricePerPerson} ×{" "}
                    {selectedBooking.guests} guests)
                  </span>
                  <span className="font-serif text-lg font-bold text-foreground">
                    {formatUsd(
                      selectedBooking.totalPrice ||
                        selectedBooking.pricePerPerson * selectedBooking.guests
                    )}
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  Payment is settled via Secure Checkout only after the event is
                  completed.
                </p>
              </div>
            </dl>

            <div className="mt-5 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                className="inline-flex h-10 items-center justify-center rounded-lg border border-border bg-background px-4 text-xs font-semibold text-foreground hover:bg-muted"
              >
                Close
              </button>
              {selectedBooking.status === "Pending" && (
                <>
                  <button
                    type="button"
                    disabled={updatingId === selectedBooking._id}
                    onClick={() =>
                      setConfirmAction({
                        booking: selectedBooking,
                        nextStatus: "Rejected",
                      })
                    }
                    className="inline-flex h-10 items-center justify-center rounded-lg border border-red-300 bg-red-50 px-4 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300"
                  >
                    Reject Request
                  </button>
                  <button
                    type="button"
                    disabled={updatingId === selectedBooking._id}
                    onClick={() =>
                      setConfirmAction({
                        booking: selectedBooking,
                        nextStatus: "Confirmed",
                      })
                    }
                    className="inline-flex h-10 items-center justify-center rounded-lg bg-[#541C2C] px-4 text-xs font-semibold text-white hover:bg-[#6A2438] disabled:opacity-50 dark:bg-[#7D2940] dark:hover:bg-[#93324D]"
                  >
                    Accept Booking
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Accept / Reject — AlertDialog confirm */}
      <AlertDialog
        open={confirmAction !== null}
        onOpenChange={(open) => {
          if (!open) setConfirmAction(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirmAction?.nextStatus === "Confirmed"
                ? "Accept this booking?"
                : confirmAction?.nextStatus === "Rejected"
                  ? "Reject this booking?"
                  : `Update stage to ${confirmAction?.nextStatus}?`}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirmAction
                ? confirmAction.nextStatus === "Completed"
                  ? `${confirmAction.booking.packageName} (${confirmAction.booking.bookingId}) will be marked Completed. The customer can then pay the full amount.`
                  : `${confirmAction.booking.packageName} (${confirmAction.booking.bookingId}) from ${confirmAction.booking.customerName} will move to ${confirmAction.nextStatus}.`
                : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              {confirmAction?.booking.status === "Pending"
                ? "Keep Pending"
                : "Keep Current Stage"}
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={
                confirmAction !== null &&
                updatingId === confirmAction.booking._id
              }
              onClick={() => {
                if (!confirmAction) return
                const { booking, nextStatus } = confirmAction
                setConfirmAction(null)
                void handleStatusChange(booking, nextStatus)
              }}
              className={
                confirmAction?.nextStatus === "Rejected"
                  ? "bg-red-600 text-white hover:bg-red-700"
                  : "bg-[#541C2C] text-white hover:bg-[#6A2438]"
              }
            >
              {confirmAction?.nextStatus === "Confirmed"
                ? "Accept Booking"
                : confirmAction?.nextStatus === "Rejected"
                  ? "Reject Request"
                  : `Update to ${confirmAction?.nextStatus}`}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

