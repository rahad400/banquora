"use client"

import * as React from "react"
import Link from "next/link"
import { CalendarCheck, CreditCard, Eye, Mail, MapPin, MoreHorizontal, Pencil, Phone, Plus, Search, Star, X, XCircle } from "lucide-react"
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
import type { Booking, BookingStatus } from "@/lib/api-types"
import { useQueryFilters } from "@/lib/use-query-filters"
import { cancelBooking, editBooking, getMyBookings } from "@/lib/services/bookings-api"
import { createPaymentCheckout } from "@/lib/services/payments-api"
import { createReview } from "@/lib/services/reviews-api"

// Customer My Bookings — Figma layout.
// Rahad approved changes: package name full wrap (no truncate),
// action ⋯ center dialog, desktop + mobile (upore package name), pagination 6.
// Search / tab / sort / page URL query params-e thake.

const PAGE_SIZE = 6

const TABS: { value: string; label: string; status: BookingStatus | null }[] = [
  { value: "all", label: "All", status: null },
  { value: "pending", label: "Pending", status: "Pending" },
  { value: "confirmed", label: "Confirmed", status: "Confirmed" },
  { value: "preparation", label: "Preparation", status: "Preparation" },
  { value: "in-progress", label: "In Progress", status: "In Progress" },
  { value: "completed", label: "Completed", status: "Completed" },
  { value: "rejected", label: "Rejected", status: "Rejected" },
  { value: "cancelled", label: "Cancelled", status: "Cancelled" },
]

const STATUS_BADGE_STYLES: Record<BookingStatus, string> = {
  Pending:
    "bg-amber-100/80 text-amber-900 dark:bg-amber-950/60 dark:text-amber-300",
  Confirmed:
    "bg-[#C9A24B]/15 text-[#7A5D1A] dark:bg-[#C9A24B]/20 dark:text-[#E5C77B]",
  Preparation:
    "bg-blue-100/80 text-blue-900 dark:bg-blue-950/60 dark:text-blue-300",
  "In Progress":
    "bg-purple-100/80 text-purple-900 dark:bg-purple-950/60 dark:text-purple-300",
  Completed: "bg-[#541C2C] text-[#FAF5ED] dark:bg-[#C9A24B] dark:text-[#35121E]",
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

export function CustomerBookingsView() {
  const toast = useToast()
  const [bookings, setBookings] = React.useState<Booking[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [loadError, setLoadError] = React.useState<string | null>(null)
  const [busyId, setBusyId] = React.useState<string | null>(null)
  const [reviewBooking, setReviewBooking] = React.useState<Booking | null>(null)
  const [reviewRating, setReviewRating] = React.useState(5)
  const [reviewComment, setReviewComment] = React.useState("")
  // Action menu — kon booking-er menu khola, ar screen-e kothay bosbe.
  const [editBookingItem, setEditBookingItem] = React.useState<Booking | null>(null)
  const [editDate, setEditDate] = React.useState("")
  const [editGuests, setEditGuests] = React.useState(1)
  const [editLocation, setEditLocation] = React.useState("")
  const [editNotes, setEditNotes] = React.useState("")
  const [editLat, setEditLat] = React.useState<number | null>(null)
  const [editLng, setEditLng] = React.useState<number | null>(null)
  const [isSearchingMap, setIsSearchingMap] = React.useState(false)
  const [cancelBookingItem, setCancelBookingItem] =
    React.useState<Booking | null>(null)
  // Action dialog — desktop + mobile, screen-er majhkhane center dialog.
  const [openMenu, setOpenMenu] = React.useState<{ bookingId: string } | null>(
    null
  )

  const { values: filters, setValue: setFilter, resetFilters } =
    useQueryFilters({ search: "", status: "all", sort: "latest", page: "1" })

  const activeTab = TABS.some((tab) => tab.value === filters.status)
    ? filters.status
    : "all"
  const sort = filters.sort === "earliest" ? "earliest" : "latest"

  React.useEffect(() => {
    let cancelled = false
    getMyBookings()
      .then((data) => {
        if (!cancelled) setBookings(data)
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setLoadError(
            error instanceof Error ? error.message : "Could not load bookings."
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

  // Manager stage bodlale list-o fresh hobe (Completed hole Pay Now asbe):
  // window-te fire ashle / 30 second por por fresh data ano.
  React.useEffect(() => {
    const refresh = () => {
      getMyBookings()
        .then((data) => setBookings(data))
        .catch(() => {})
    }
    window.addEventListener("focus", refresh)
    const timer = window.setInterval(refresh, 30000)
    return () => {
      window.removeEventListener("focus", refresh)
      window.clearInterval(timer)
    }
  }, [])

  // Paid booking My Bookings-e thakbe na — oigula Payments Paid tab-e
  // receipt PDF + review shoho thakbe.
  const visibleBookings = bookings.filter(
    (booking) =>
      !(booking.status === "Completed" && booking.paymentStatus === "Paid")
  )

  function countFor(status: BookingStatus | null): number {
    if (!status) return visibleBookings.length
    return visibleBookings.filter((booking) => booking.status === status).length
  }

  const filteredBookings = React.useMemo(() => {
    const tab = TABS.find((item) => item.value === activeTab)
    const query = filters.search.trim().toLowerCase()
    const list = visibleBookings.filter((booking) => {
      if (tab?.status && booking.status !== tab.status) return false
      if (!query) return true
      return (
        booking.packageName.toLowerCase().includes(query) ||
        booking.bookingId.toLowerCase().includes(query) ||
        (booking.venue ?? "").toLowerCase().includes(query)
      )
    })
    return list.sort((a, b) => {
      const diff =
        new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime()
      return sort === "latest" ? -diff : diff
    })
  }, [visibleBookings, activeTab, filters.search, sort])

  const totalPages = Math.max(1, Math.ceil(filteredBookings.length / PAGE_SIZE))
  const currentPage = Math.min(
    totalPages,
    Math.max(1, Number.parseInt(filters.page, 10) || 1)
  )
  const pageBookings = filteredBookings.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  )
  const rangeStart =
    filteredBookings.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1
  const rangeEnd = Math.min(currentPage * PAGE_SIZE, filteredBookings.length)

  // Cancel shudhu Pending obosthay.
  async function handleCancel(booking: Booking) {
    const previous = bookings
    setBusyId(booking._id)
    setBookings((prev) =>
      prev.map((item) =>
        item._id === booking._id ? { ...item, status: "Cancelled" } : item
      )
    )
    try {
      await cancelBooking(booking._id)
      toast.success(`Booking ${booking.bookingId} cancelled.`)
    } catch (error) {
      setBookings(previous)
      toast.error(
        error instanceof Error ? error.message : "Could not cancel booking."
      )
    } finally {
      setBusyId(null)
    }
  }

  // Pay Now shudhu Completed + unpaid hole. Secure Checkout-e pathay.
  async function handlePayNow(booking: Booking) {
    // Ekbar-i pay: Paid hole ba checkout khulte thakle abar click hobe na.
    if (booking.paymentStatus === "Paid" || busyId) return
    setBusyId(booking._id)
    try {
      const result = await createPaymentCheckout(booking._id)
      window.location.href = result.checkoutUrl
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not start checkout."
      )
      setBusyId(null)
    }
  }

  // Review shudhu Completed + Paid hole.
  async function handleReviewSubmit() {
    if (!reviewBooking) return
    if (!reviewComment.trim()) {
      toast.error("Please write a short review comment.")
      return
    }
    setBusyId(reviewBooking._id)
    try {
      await createReview({
        bookingId: reviewBooking._id,
        rating: reviewRating,
        comment: reviewComment.trim(),
      })
      toast.success("Thank you! Your review was submitted.")
      setReviewBooking(null)
      setReviewComment("")
      setReviewRating(5)
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not submit review."
      )
    } finally {
      setBusyId(null)
    }
  }

  // Edit click: Pending hole free edit form, approved hole manager info.
  function openEdit(booking: Booking) {
    setEditBookingItem(booking)
    setEditDate(booking.eventDate.slice(0, 10))
    setEditGuests(booking.guests)
    setEditLocation(booking.venue ?? "")
    setEditNotes(booking.notes ?? "")
    setEditLat(booking.eventLat ?? null)
    setEditLng(booking.eventLng ?? null)
  }

  // Location text diye OpenStreetMap-e jayga khuje pin bosano hoy.
  async function searchMapLocation() {
    if (!editLocation.trim()) { toast.error("Please write the event location first."); return }
    setIsSearchingMap(true)
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(editLocation.trim())}`
      )
      const data = (await res.json()) as { lat: string; lon: string }[]
      if (!data[0]) { toast.error("Location not found on the map. Try a clearer address."); return }
      setEditLat(Number(data[0].lat)); setEditLng(Number(data[0].lon))
      toast.success("Location pinned on the map.")
    } catch { toast.error("Could not search the map. Please try again.") }
    finally { setIsSearchingMap(false) }
  }

  async function handleEditSubmit() {
    if (!editBookingItem) return
    const unchanged =
      editDate === editBookingItem.eventDate.slice(0, 10) &&
      editGuests === editBookingItem.guests &&
      editLocation.trim() === (editBookingItem.venue ?? "") &&
      editNotes.trim() === (editBookingItem.notes ?? "") &&
      editLat === (editBookingItem.eventLat ?? null) &&
      editLng === (editBookingItem.eventLng ?? null)
    if (unchanged) { toast.info("No changes to save. Booking already up to date."); return }
    setBusyId(editBookingItem._id)
    try {
      const updated = await editBooking(editBookingItem._id, {
        eventDate: editDate, totalGuests: editGuests,
        eventLocation: editLocation.trim(), notes: editNotes.trim(),
        eventLat: editLat, eventLng: editLng,
      })
      setBookings((prev) => prev.map((item) => (item._id === updated._id ? updated : item)))
      toast.success("Booking updated successfully.")
      setEditBookingItem(null)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update booking.")
    } finally { setBusyId(null) }
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 pb-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-widest text-[#C9A24B] uppercase">
            Event Reservations
          </p>
          <h1 className="mt-1 font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            My Bookings{" "}
            <span className="text-base font-normal text-muted-foreground">
              ({visibleBookings.length} bookings)
            </span>
          </h1>
        </div>
        <Link
          href="/dashboard/customer/explore"
          className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl bg-[#541C2C] px-4 py-2.5 text-sm font-semibold text-[#FAF5ED] transition-colors hover:bg-[#35121E]"
        >
          <Plus aria-hidden="true" className="size-4" />
          New Booking
        </Link>
      </div>

      {/* Status tabs with real counts */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => {
              setFilter("status", tab.value)
              setFilter("page", "1")
            }}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
              activeTab === tab.value
                ? "border-[#541C2C] bg-[#541C2C] text-[#FAF5ED]"
                : "border-border bg-card text-muted-foreground hover:text-foreground"
            )}
          >
            {tab.label} ({countFor(tab.status)})
          </button>
        ))}
      </div>

      {/* Search + sort */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-3 sm:flex-row">
        <label className="relative flex-1">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <input
            value={filters.search}
            onChange={(event) => {
              setFilter("search", event.target.value)
              setFilter("page", "1")
            }}
            placeholder="Search by package name, venue, or booking ID..."
            className="h-10 w-full rounded-xl border border-border bg-background pr-3 pl-9 text-sm outline-none focus:border-[#C9A24B]"
          />
        </label>
        <select
          value={sort}
          onChange={(event) => {
            setFilter("sort", event.target.value)
            setFilter("page", "1")
          }}
          aria-label="Sort bookings"
          className="h-10 rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-[#C9A24B]"
        >
          <option value="latest">Event Date: Latest First</option>
          <option value="earliest">Event Date: Earliest First</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead className="border-b border-border bg-muted/50 text-xs tracking-wide text-muted-foreground uppercase">
              <tr>
                <th className="px-4 py-3 font-semibold">Package</th>
                <th className="px-4 py-3 font-semibold">Event Date &amp; Location</th>
                <th className="px-4 py-3 font-semibold">Guests</th>
                <th className="px-4 py-3 font-semibold">Total</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Payment</th>
                <th className="px-4 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-14 text-center text-muted-foreground">
                    Loading your bookings...
                  </td>
                </tr>
              ) : loadError ? (
                <tr>
                  <td colSpan={7} className="px-4 py-14 text-center">
                    <p className="font-medium text-red-700 dark:text-red-300">{loadError}</p>
                    <button
                      type="button"
                      onClick={() => window.location.reload()}
                      className="mt-3 rounded-lg bg-[#541C2C] px-4 py-2 text-xs font-semibold text-[#FAF5ED]"
                    >
                      Try Again
                    </button>
                  </td>
                </tr>
              ) : pageBookings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-14 text-center">
                    <CalendarCheck aria-hidden="true" className="mx-auto size-8 text-[#C9A24B]" />
                    <p className="mt-3 font-serif text-lg font-semibold">No bookings found</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {visibleBookings.length === 0
                        ? "When you book a catering package, it will appear here."
                        : "No booking matches this tab or search."}
                    </p>
                    {visibleBookings.length === 0 ? (
                      <Link
                        href="/dashboard/customer/explore"
                        className="mt-4 inline-flex rounded-lg bg-[#541C2C] px-4 py-2 text-xs font-semibold text-[#FAF5ED]"
                      >
                        Explore Packages
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={resetFilters}
                        className="mt-4 rounded-lg bg-[#541C2C] px-4 py-2 text-xs font-semibold text-[#FAF5ED]"
                      >
                        Clear Filters
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                pageBookings.map((booking) => (
                  <tr key={booking._id} className="border-b border-border/60 align-top last:border-0">
                    <td className="max-w-[260px] px-4 py-4">
                      {/* Full name wrap — truncate na */}
                      <p className="font-serif leading-snug font-semibold break-words">
                        {booking.packageName}
                      </p>
                      <p className="mt-1 text-xs break-words text-muted-foreground">
                        {booking.bookingId}
                        {booking.category ? ` · ${booking.category}` : ""}
                      </p>
                    </td>
                    <td className="max-w-[200px] px-4 py-4">
                      <p className="font-medium whitespace-nowrap">
                        {formatEventDate(booking.eventDate)}
                      </p>
                      <p className="mt-1 text-xs break-words text-muted-foreground">
                        {booking.venue || "Venue to confirm"}
                      </p>
                    </td>
                    <td className="px-4 py-4">{booking.guests}</td>
                    <td className="px-4 py-4">
                      <p className="font-semibold whitespace-nowrap">
                        {formatUsd(booking.totalPrice)}
                      </p>
                      <p className="mt-1 text-xs whitespace-nowrap text-muted-foreground">
                        {formatUsd(booking.pricePerPerson)}/person
                      </p>
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={cn(
                          "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap",
                          STATUS_BADGE_STYLES[booking.status]
                        )}
                      >
                        {booking.status}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={cn(
                          "text-xs font-semibold whitespace-nowrap",
                          booking.paymentStatus === "Paid"
                            ? "text-emerald-700 dark:text-emerald-300"
                            : "text-red-700 dark:text-red-300"
                        )}
                      >
                        {booking.paymentStatus === "Paid" ? "Paid" : "Unpaid"}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <button
                        type="button"
                        aria-label={`Actions for ${booking.packageName}`}
                        aria-haspopup="menu"
                        aria-expanded={openMenu?.bookingId === booking._id}
                        onClick={() =>
                          setOpenMenu(
                            openMenu?.bookingId === booking._id
                              ? null
                              : { bookingId: booking._id }
                          )
                        }
                        className="inline-flex size-8 items-center justify-center rounded-lg border border-border bg-background transition-colors hover:border-[#C9A24B] hover:text-[#541C2C] dark:hover:text-[#C9A24B]"
                      >
                        <MoreHorizontal aria-hidden="true" className="size-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Action menu — ⋯ click korle khule, upore package name */}
      {openMenu &&
        (() => {
          const booking = bookings.find(
            (item) => item._id === openMenu.bookingId
          )
          if (!booking) return null
          const itemClass =
            "flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-sm font-medium transition-colors hover:bg-muted disabled:opacity-50"
          return (
            <>
              <button
                type="button"
                aria-label="Close actions menu"
                onClick={() => setOpenMenu(null)}
                className="fixed inset-0 z-40 cursor-default bg-black/50"
              />
              <div
                role="menu"
                aria-label={`Actions for ${booking.packageName}`}
                className="fixed top-1/2 left-1/2 z-50 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-2xl border border-border bg-card shadow-xl"
              >
                <div className="border-b border-border bg-muted/50 px-3.5 py-3">
                  <p className="font-serif leading-snug font-semibold break-words">
                    {booking.packageName}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {booking.bookingId} · {booking.status}
                  </p>
                </div>
                <Link
                  href={`/dashboard/customer/bookings/${booking._id}`}
                  role="menuitem"
                  onClick={() => setOpenMenu(null)}
                  className={itemClass}
                >
                  <Eye aria-hidden="true" className="size-4 text-[#C9A24B]" />
                  View Details
                </Link>
                {booking.status !== "Rejected" && booking.status !== "Cancelled" && (
                  <button type="button" role="menuitem"
                    onClick={() => { setOpenMenu(null); openEdit(booking) }}
                    className={itemClass}>
                    <Pencil aria-hidden="true" className="size-4 text-[#C9A24B]" />
                    Edit Booking
                  </button>
                )}
                {booking.status === "Pending" && (
                  <button
                    type="button"
                    role="menuitem"
                    disabled={busyId === booking._id}
                    onClick={() => {
                      setOpenMenu(null)
                      setCancelBookingItem(booking)
                    }}
                    className={cn(itemClass, "text-red-700 dark:text-red-300")}
                  >
                    <XCircle aria-hidden="true" className="size-4" />
                    Cancel Booking
                  </button>
                )}
                {booking.status === "Completed" &&
                  booking.paymentStatus !== "Paid" && (
                    <button
                      type="button"
                      role="menuitem"
                      disabled={busyId === booking._id}
                      onClick={() => {
                        setOpenMenu(null)
                        void handlePayNow(booking)
                      }}
                      className={itemClass}
                    >
                      <CreditCard
                        aria-hidden="true"
                        className="size-4 text-[#C9A24B]"
                      />
                      Pay Now
                    </button>
                  )}
                {booking.status === "Completed" &&
                  booking.paymentStatus === "Paid" && (
                    <>
                      <button
                        type="button"
                        role="menuitem"
                        disabled
                        aria-disabled="true"
                        className={cn(
                          itemClass,
                          "cursor-not-allowed font-semibold text-emerald-700 opacity-70 dark:text-emerald-300"
                        )}
                      >
                        <CreditCard aria-hidden="true" className="size-4" />
                        Paid
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setOpenMenu(null)
                          setReviewBooking(booking)
                        }}
                        className={itemClass}
                      >
                        <Star
                          aria-hidden="true"
                          className="size-4 text-[#C9A24B]"
                        />
                        Write a Review
                      </button>
                    </>
                  )}
              </div>
            </>
          )
        })()}


      {/* Cancel Booking — AlertDialog confirm */}
      <AlertDialog
        open={cancelBookingItem !== null}
        onOpenChange={(open) => {
          if (!open) setCancelBookingItem(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel this booking?</AlertDialogTitle>
            <AlertDialogDescription>
              {cancelBookingItem
                ? `${cancelBookingItem.packageName} (${cancelBookingItem.bookingId}) will be cancelled. This cannot be undone.`
                : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep Booking</AlertDialogCancel>
            <AlertDialogAction
              disabled={
                cancelBookingItem !== null &&
                busyId === cancelBookingItem._id
              }
              onClick={() => {
                if (!cancelBookingItem) return
                const booking = cancelBookingItem
                setCancelBookingItem(null)
                void handleCancel(booking)
              }}
              className="bg-red-700 text-white hover:bg-red-800"
            >
              Cancel Booking
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Pagination — 6 per page */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          Showing {rangeStart}–{rangeEnd} of {filteredBookings.length} bookings
        </p>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => setFilter("page", String(currentPage - 1))}
            className="h-8 rounded-lg border border-border bg-card px-3 text-xs font-semibold disabled:opacity-40"
          >
            Previous
          </button>
          {Array.from({ length: totalPages }, (_, index) => index + 1).map(
            (pageNumber) => (
              <button
                key={pageNumber}
                type="button"
                onClick={() => setFilter("page", String(pageNumber))}
                className={cn(
                  "h-8 min-w-8 rounded-lg border px-2 text-xs font-semibold",
                  pageNumber === currentPage
                    ? "border-[#541C2C] bg-[#541C2C] text-[#FAF5ED]"
                    : "border-border bg-card"
                )}
              >
                {pageNumber}
              </button>
            )
          )}
          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => setFilter("page", String(currentPage + 1))}
            className="h-8 rounded-lg border border-border bg-card px-3 text-xs font-semibold disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>


      {/* Edit Booking dialog — Pending free edit, approved hole manager info */}
      {editBookingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-auto w-full max-w-lg rounded-2xl border border-border bg-card p-5 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-serif text-lg font-bold">Edit Booking</h2>
                <p className="mt-0.5 text-xs break-words text-muted-foreground">
                  {editBookingItem.packageName} · {editBookingItem.bookingId} · {editBookingItem.status}
                </p>
              </div>
              <button type="button" aria-label="Close edit" onClick={() => setEditBookingItem(null)}
                className="rounded-lg p-1 text-muted-foreground hover:text-foreground">
                <X aria-hidden="true" className="size-4" />
              </button>
            </div>
            {editBookingItem.status !== "Pending" ? (
              <div className="mt-4 space-y-3">
                <p className="rounded-xl bg-muted/60 p-3 text-sm">
                  This booking is already approved, so editing is off. To change
                  the date, guests, or location, please contact the manager.
                </p>
                <div className="rounded-xl border border-border p-4">
                  <p className="font-serif font-semibold break-words">
                    {editBookingItem.managerBusinessName || editBookingItem.managerName || "BANQUORA Catering Partner"}
                  </p>
                  {editBookingItem.managerName && editBookingItem.managerBusinessName && (
                    <p className="mt-0.5 text-xs text-muted-foreground">{editBookingItem.managerName}</p>
                  )}
                  <p className="mt-3 flex items-center gap-2 text-sm break-all">
                    <Mail aria-hidden="true" className="size-4 shrink-0 text-[#C9A24B]" />
                    {editBookingItem.managerBusinessEmail || editBookingItem.managerEmail || "Email not provided yet"}
                  </p>
                  <p className="mt-2 flex items-center gap-2 text-sm">
                    <Phone aria-hidden="true" className="size-4 shrink-0 text-[#C9A24B]" />
                    {editBookingItem.managerPhone || "Phone not provided yet"}
                  </p>
                </div>
                <div className="flex justify-end">
                  <button type="button" onClick={() => setEditBookingItem(null)}
                    className="h-9 rounded-lg bg-[#541C2C] px-4 text-xs font-semibold text-[#FAF5ED]">Close</button>
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                <p className="text-xs text-muted-foreground">Pending booking — editing is free. Total updates automatically.</p>
                <div className="grid grid-cols-2 gap-3">
                  <label className="text-xs font-semibold">Event date
                    <input type="date" value={editDate} onChange={(e) => setEditDate(e.target.value)}
                      className="mt-1 h-10 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-[#C9A24B]" />
                  </label>
                  <label className="text-xs font-semibold">Guests
                    <input type="number" min={1} value={editGuests}
                      onChange={(e) => setEditGuests(Number(e.target.value))}
                      className="mt-1 h-10 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-[#C9A24B]" />
                  </label>
                </div>
                <label className="block text-xs font-semibold">Event location
                  <span className="mt-1 flex gap-2">
                    <input value={editLocation} onChange={(e) => setEditLocation(e.target.value)}
                      placeholder="e.g. Central Park, New York"
                      className="h-10 flex-1 rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-[#C9A24B]" />
                    <button type="button" disabled={isSearchingMap} onClick={() => void searchMapLocation()}
                      className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl border border-border px-3 text-xs font-semibold disabled:opacity-50">
                      <MapPin aria-hidden="true" className="size-4 text-[#C9A24B]" />
                      {isSearchingMap ? "Searching..." : "Find on Map"}
                    </button>
                  </span>
                </label>
                {editLat !== null && editLng !== null && (
                  <div className="overflow-hidden rounded-xl border border-border">
                    <iframe title="Event location map" loading="lazy" className="h-44 w-full"
                      src={`https://www.openstreetmap.org/export/embed.html?bbox=${editLng - 0.01}%2C${editLat - 0.01}%2C${editLng + 0.01}%2C${editLat + 0.01}&layer=mapnik&marker=${editLat}%2C${editLng}`} />
                    <a href={`https://www.openstreetmap.org/?mlat=${editLat}&mlon=${editLng}#map=15/${editLat}/${editLng}`}
                      target="_blank" rel="noreferrer"
                      className="block bg-muted/50 px-3 py-2 text-xs font-semibold text-[#541C2C] dark:text-[#C9A24B]">
                      Open this location in OpenStreetMap
                    </a>
                  </div>
                )}
                <label className="block text-xs font-semibold">Special requirements
                  <textarea value={editNotes} onChange={(e) => setEditNotes(e.target.value)} rows={3}
                    placeholder="Dietary preferences, spice level, or venue access notes..."
                    className="mt-1 w-full rounded-xl border border-border bg-background p-3 text-sm outline-none focus:border-[#C9A24B]" />
                </label>
                <div className="flex items-center justify-between rounded-xl bg-muted/60 px-3 py-2.5 text-sm">
                  <span>{formatUsd(editBookingItem.pricePerPerson)} × {editGuests || 0} guests</span>
                  <span className="font-serif font-bold">{formatUsd(editBookingItem.pricePerPerson * (editGuests || 0))}</span>
                </div>
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setEditBookingItem(null)}
                    className="h-9 rounded-lg border border-border px-4 text-xs font-semibold">Cancel</button>
                  <button type="button" disabled={busyId === editBookingItem._id}
                    onClick={() => void handleEditSubmit()}
                    className="h-9 rounded-lg bg-[#541C2C] px-4 text-xs font-semibold text-[#FAF5ED] disabled:opacity-50">
                    {busyId === editBookingItem._id ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Review dialog */}
      {reviewBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-5 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-serif text-lg font-bold">Write a Review</h2>
                <p className="mt-0.5 text-xs break-words text-muted-foreground">
                  {reviewBooking.packageName} · {reviewBooking.bookingId}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close review"
                onClick={() => setReviewBooking(null)}
                className="rounded-lg p-1 text-muted-foreground hover:text-foreground"
              >
                <X aria-hidden="true" className="size-4" />
              </button>
            </div>
            <div className="mt-4 flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  aria-label={`${star} star`}
                  onClick={() => setReviewRating(star)}
                >
                  <Star
                    aria-hidden="true"
                    className={cn(
                      "size-6",
                      star <= reviewRating
                        ? "fill-[#C9A24B] text-[#C9A24B]"
                        : "text-muted-foreground"
                    )}
                  />
                </button>
              ))}
            </div>
            <textarea
              value={reviewComment}
              onChange={(event) => setReviewComment(event.target.value)}
              rows={4}
              placeholder="How was the food and service?"
              className="mt-3 w-full rounded-xl border border-border bg-background p-3 text-sm outline-none focus:border-[#C9A24B]"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReviewBooking(null)}
                className="h-9 rounded-lg border border-border px-4 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busyId === reviewBooking._id}
                onClick={() => void handleReviewSubmit()}
                className="h-9 rounded-lg bg-[#541C2C] px-4 text-xs font-semibold text-[#FAF5ED] disabled:opacity-50"
              >
                Submit Review
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
