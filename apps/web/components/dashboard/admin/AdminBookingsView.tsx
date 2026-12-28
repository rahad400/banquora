"use client"

// All Bookings — Figma frame 32 onujayi.
// Step 1: admin bookings API theke sob booking boshao
// Step 2: status tab + search/manager/date/payment filter URL query-te
// Step 3: View Details dialog (payment status read-only, Mark as Paid nai)

import * as React from "react"
import { CalendarCheck, Hourglass, Lock, Search, Wallet } from "lucide-react"

import type { Booking } from "@/lib/api-types"
import { getAdminBookings } from "@/lib/services/admin-api"
import { useQueryFilters } from "@/lib/use-query-filters"
import {
  AdminBadge,
  AdminDialog,
  AdminError,
  AdminHeading,
  AdminKpiCard,
  AdminLoading,
  AdminPagination,
  AdminTable,
  AdminTabs,
  DetailRow,
  RowButton,
  StatusPill,
  adminInputClass,
  formatDate,
  formatMoney,
} from "./AdminShared"

// Figma frame-e ek page-e 5 ta booking dekhano
const PAGE_SIZE = 5

// Completed kintu pay hoy nai = Awaiting Payment, na hole asol status
function displayPaymentStatus(booking: Booking): string {
  if (
    booking.bookingStatus === "Completed" &&
    booking.paymentStatus !== "Paid"
  ) {
    return "Awaiting Payment"
  }
  if (
    booking.paymentStatus === "Pending" &&
    booking.bookingStatus !== "Completed"
  ) {
    return "Not Due"
  }
  return booking.paymentStatus
}

export function AdminBookingsView() {
  const [bookings, setBookings] = React.useState<Booking[] | null>(null)
  const [loadError, setLoadError] = React.useState<string | null>(null)
  const [reloadKey, setReloadKey] = React.useState(0)
  const [selected, setSelected] = React.useState<Booking | null>(null)

  const { values: filters, setValue: setFilter } = useQueryFilters({
    tab: "all",
    search: "",
    manager: "all",
    date: "",
    payment: "all",
    page: "1",
  })

  React.useEffect(() => {
    let isCancelled = false
    getAdminBookings()
      .then((bookingList) => {
        if (isCancelled) return
        setBookings(bookingList)
        setLoadError(null)
      })
      .catch((error: unknown) => {
        if (isCancelled) return
        setLoadError(
          error instanceof Error ? error.message : "Booking list load hoy nai."
        )
      })
    return () => {
      isCancelled = true
    }
  }, [reloadKey])

  if (loadError) {
    return (
      <AdminError
        message={loadError}
        onRetry={() => {
          setLoadError(null)
          setReloadKey((key) => key + 1)
        }}
      />
    )
  }
  if (!bookings) return <AdminLoading />

  const countByStatus = (status: string) =>
    bookings.filter((booking) => booking.bookingStatus === status).length
  const awaitingBookings = bookings.filter(
    (booking) => displayPaymentStatus(booking) === "Awaiting Payment"
  )
  const awaitingAmount = awaitingBookings.reduce(
    (sum, booking) => sum + (booking.totalAmount || 0),
    0
  )
  const settledVolume = bookings
    .filter((booking) => booking.paymentStatus === "Paid")
    .reduce((sum, booking) => sum + (booking.totalAmount || 0), 0)
  const activeConfirmed =
    countByStatus("Confirmed") +
    countByStatus("Preparation") +
    countByStatus("In Progress")

  const managers = Array.from(
    new Map(
      bookings
        .filter((booking) => booking.managerEmail)
        .map((booking) => [
          booking.managerEmail as string,
          booking.managerBusinessName ||
            booking.managerName ||
            (booking.managerEmail as string),
        ])
    ).entries()
  )

  const searchText = filters.search.trim().toLowerCase()
  const filtered = bookings.filter((booking) => {
    if (filters.tab === "awaiting") {
      if (displayPaymentStatus(booking) !== "Awaiting Payment") return false
    } else if (filters.tab !== "all" && booking.bookingStatus !== filters.tab) {
      return false
    }
    if (filters.manager !== "all" && booking.managerEmail !== filters.manager)
      return false
    if (
      filters.payment !== "all" &&
      displayPaymentStatus(booking) !== filters.payment
    )
      return false
    if (filters.date) {
      const eventDay = new Date(booking.eventDate).toISOString().slice(0, 10)
      if (eventDay !== filters.date) return false
    }
    if (!searchText) return true
    return [
      booking.customerName,
      booking.customerEmail,
      booking.bookingId,
      booking.serviceName,
    ]
      .filter(Boolean)
      .some((value) => value?.toLowerCase().includes(searchText))
  })

  const page = Math.max(1, Number(filters.page) || 1)
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const pageRows = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  )

  return (
    <div className="space-y-6">
      <AdminHeading
        eyebrow="Platform Bookings Ledger"
        title="All Bookings"
        description="Monitor event bookings, partner fulfillment stages, and read-only Secure Checkout payment statuses in USD."
        right={
          <AdminBadge>
            <Lock className="size-4 text-[#A8843C]" />
            Read-Only Payment Status
          </AdminBadge>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <AdminKpiCard
          label="Total Bookings"
          value={String(bookings.length)}
          icon={CalendarCheck}
        />
        <AdminKpiCard
          label="Active & Confirmed"
          value={String(activeConfirmed)}
          icon={CalendarCheck}
          tone="rose"
        />
        <AdminKpiCard
          label="Awaiting Payment"
          value={formatMoney(awaitingAmount)}
          subtext={`${awaitingBookings.length} completed events`}
          icon={Hourglass}
        />
        <AdminKpiCard
          label="Settled Volume"
          value={formatMoney(settledVolume)}
          icon={Wallet}
        />
      </div>

      <AdminTabs
        tabs={[
          { value: "all", label: "All", count: bookings.length },
          {
            value: "Pending",
            label: "Pending",
            count: countByStatus("Pending"),
          },
          {
            value: "Confirmed",
            label: "Confirmed",
            count: countByStatus("Confirmed"),
          },
          {
            value: "In Progress",
            label: "In Progress",
            count: countByStatus("In Progress") + countByStatus("Preparation"),
          },
          {
            value: "Completed",
            label: "Completed",
            count: countByStatus("Completed"),
          },
          {
            value: "awaiting",
            label: "Completed Awaiting Payment",
            count: awaitingBookings.length,
          },
          {
            value: "Cancelled",
            label: "Cancelled",
            count: countByStatus("Cancelled") + countByStatus("Rejected"),
          },
        ]}
        active={filters.tab}
        onChange={(value) => {
          setFilter("tab", value)
          setFilter("page", "1")
        }}
      />

      <div className="grid gap-3 rounded-2xl border border-[#E5D8C8] bg-card p-4 md:grid-cols-2 xl:grid-cols-3 dark:border-border">
        <label className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={filters.search}
            onChange={(event) => {
              setFilter("search", event.target.value)
              setFilter("page", "1")
            }}
            placeholder="Search customer or booking ID"
            className={`${adminInputClass} pl-10`}
          />
        </label>
        <select
          value={filters.manager}
          onChange={(event) => {
            setFilter("manager", event.target.value)
            setFilter("page", "1")
          }}
          className={adminInputClass}
          aria-label="Manager filter"
        >
          <option value="all">All Managers</option>
          {managers.map(([email, name]) => (
            <option key={email} value={email}>
              {name}
            </option>
          ))}
        </select>
        <input
          type="date"
          value={filters.date}
          onChange={(event) => {
            setFilter("date", event.target.value)
            setFilter("page", "1")
          }}
          className={adminInputClass}
          aria-label="Event date filter"
        />
        <select
          value={filters.tab === "awaiting" ? "all" : filters.tab}
          onChange={(event) => {
            setFilter("tab", event.target.value)
            setFilter("page", "1")
          }}
          className={adminInputClass}
          aria-label="Booking status filter"
        >
          <option value="all">All Booking Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Preparation">Preparation</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
          <option value="Rejected">Rejected</option>
          <option value="Cancelled">Cancelled</option>
        </select>
        <select
          value={filters.payment}
          onChange={(event) => {
            setFilter("payment", event.target.value)
            setFilter("page", "1")
          }}
          className={adminInputClass}
          aria-label="Payment status filter"
        >
          <option value="all">All Payment Statuses</option>
          <option value="Paid">Paid</option>
          <option value="Awaiting Payment">Awaiting Payment</option>
          <option value="Not Due">Not Due</option>
          <option value="Failed">Failed</option>
          <option value="Refunded">Refunded</option>
        </select>
      </div>

      <AdminTable
        columns={[
          "Customer",
          "Business & Package",
          "Event Date",
          "Guests",
          "Total",
          "Booking Status",
          "Payment Status",
          "Details",
        ]}
        isEmpty={pageRows.length === 0}
        emptyTitle="No bookings found"
        emptyDescription="Customer bookings across the platform will appear here."
      >
        {pageRows.map((booking) => (
          <tr key={booking._id}>
            <td className="px-4 py-3">
              <p className="font-medium break-words">
                {booking.customerName || booking.customerEmail}
              </p>
              <p className="text-xs font-semibold text-[#7D2940] dark:text-[#E5C77B]">
                {booking.bookingId}
              </p>
            </td>
            <td className="px-4 py-3">
              <p className="font-serif font-bold break-words">
                {booking.serviceName}
              </p>
              <p className="text-xs text-[#8A6A1F] dark:text-[#E5C77B]">
                {booking.managerBusinessName || booking.managerName || "—"}
              </p>
            </td>
            <td className="px-4 py-3 whitespace-nowrap">
              {formatDate(booking.eventDate)}
            </td>
            <td className="px-4 py-3 font-bold">{booking.totalGuests}</td>
            <td className="px-4 py-3">
              <p className="font-bold whitespace-nowrap">
                {formatMoney(booking.totalAmount)}
              </p>
              <p className="text-xs whitespace-nowrap text-muted-foreground">
                {formatMoney(booking.pricePerPerson)} / person
              </p>
            </td>
            <td className="px-4 py-3">
              <StatusPill label={booking.bookingStatus} />
            </td>
            <td className="px-4 py-3">
              <StatusPill label={displayPaymentStatus(booking)} />
            </td>
            <td className="px-4 py-3 text-right">
              <RowButton onClick={() => setSelected(booking)}>
                View Details
              </RowButton>
            </td>
          </tr>
        ))}
      </AdminTable>

      <AdminPagination
        page={safePage}
        pageSize={PAGE_SIZE}
        total={filtered.length}
        itemLabel="bookings"
        onPageChange={(nextPage) => setFilter("page", String(nextPage))}
      />

      {selected ? (
        <AdminDialog
          title={selected.serviceName}
          subtitle={`${selected.bookingId} · ${selected.customerName || selected.customerEmail}`}
          onClose={() => setSelected(null)}
        >
          <div className="flex flex-wrap gap-2">
            <StatusPill label={selected.bookingStatus} />
            <StatusPill label={displayPaymentStatus(selected)} />
          </div>
          <div className="mt-4">
            <DetailRow
              label="Customer"
              value={selected.customerName || selected.customerEmail}
            />
            <DetailRow label="Customer Email" value={selected.customerEmail} />
            <DetailRow
              label="Business"
              value={
                selected.managerBusinessName || selected.managerName || "—"
              }
            />
            <DetailRow
              label="Event Date"
              value={formatDate(selected.eventDate)}
            />
            <DetailRow label="Location" value={selected.eventLocation || "—"} />
            <DetailRow label="Guests" value={selected.totalGuests} />
            <DetailRow
              label="Price / Person"
              value={formatMoney(selected.pricePerPerson)}
            />
            <DetailRow
              label="Total"
              value={formatMoney(selected.totalAmount)}
            />
            <DetailRow
              label="Payment Status"
              value={`${displayPaymentStatus(selected)} (read-only)`}
            />
            <DetailRow
              label="Booked On"
              value={formatDate(selected.createdAt)}
            />
          </div>
          {selected.notes ? (
            <p className="mt-4 text-sm text-muted-foreground">
              <strong className="text-foreground">Special requirements:</strong>{" "}
              {selected.notes}
            </p>
          ) : null}
        </AdminDialog>
      ) : null}
    </div>
  )
}
