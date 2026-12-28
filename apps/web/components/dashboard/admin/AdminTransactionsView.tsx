"use client"

// Transactions & Platform Revenue — Figma frame 33 onujayi.
// Step 1: transaction + booking real data boshao
// Step 2: monthly revenue chart (paid payment theke)
// Step 3: All / Awaiting tab + status chip, View dialog
// Payment status read-only — manual Mark as Paid nai.

import * as React from "react"
import {
  BadgeCheck,
  Hourglass,
  ShieldCheck,
  TrendingUp,
  Wallet,
} from "lucide-react"

import type { Booking, Payment } from "@/lib/api-types"
import {
  getAdminBookings,
  getAdminTransactions,
} from "@/lib/services/admin-api"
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
  formatDate,
  formatMoney,
} from "./AdminShared"

const PAGE_SIZE = 10

function displayStatus(payment: Payment): string {
  return payment.status === "Paid" ? "Successful" : payment.status
}

// Last 6 month-er paid revenue chart data
function buildMonthlyRevenue(payments: Payment[]) {
  const months: { label: string; revenue: number }[] = []
  const now = new Date()
  for (let offset = 5; offset >= 0; offset--) {
    const monthDate = new Date(now.getFullYear(), now.getMonth() - offset, 1)
    let revenue = 0
    for (const payment of payments) {
      if (payment.status !== "Paid") continue
      const paidDate = new Date(payment.paidAt ?? payment.createdAt)
      if (
        paidDate.getFullYear() === monthDate.getFullYear() &&
        paidDate.getMonth() === monthDate.getMonth()
      ) {
        revenue += payment.amount || 0
      }
    }
    months.push({
      label: monthDate.toLocaleDateString("en-US", { month: "short" }),
      revenue,
    })
  }
  return months
}

export function AdminTransactionsView() {
  const [payments, setPayments] = React.useState<Payment[] | null>(null)
  const [bookings, setBookings] = React.useState<Booking[]>([])
  const [loadError, setLoadError] = React.useState<string | null>(null)
  const [reloadKey, setReloadKey] = React.useState(0)
  const [selected, setSelected] = React.useState<Payment | null>(null)

  const { values: filters, setValue: setFilter } = useQueryFilters({
    tab: "all",
    status: "all",
    page: "1",
  })

  React.useEffect(() => {
    let isCancelled = false
    Promise.all([getAdminTransactions(), getAdminBookings()])
      .then(([transactionList, bookingList]) => {
        if (isCancelled) return
        setPayments(transactionList)
        setBookings(bookingList)
        setLoadError(null)
      })
      .catch((error: unknown) => {
        if (isCancelled) return
        setLoadError(
          error instanceof Error ? error.message : "Transaction load hoy nai."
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
  if (!payments) return <AdminLoading />

  const paidPayments = payments.filter((payment) => payment.status === "Paid")
  const totalRevenue = paidPayments.reduce(
    (sum, payment) => sum + (payment.amount || 0),
    0
  )
  const now = new Date()
  const revenueThisMonth = paidPayments
    .filter((payment) => {
      const paidDate = new Date(payment.paidAt ?? payment.createdAt)
      return (
        paidDate.getFullYear() === now.getFullYear() &&
        paidDate.getMonth() === now.getMonth()
      )
    })
    .reduce((sum, payment) => sum + (payment.amount || 0), 0)
  const awaitingBookings = bookings.filter(
    (booking) =>
      booking.bookingStatus === "Completed" && booking.paymentStatus !== "Paid"
  )
  const awaitingAmount = awaitingBookings.reduce(
    (sum, booking) => sum + (booking.totalAmount || 0),
    0
  )

  const monthlyRevenue = buildMonthlyRevenue(payments)
  const maxRevenue = Math.max(
    ...monthlyRevenue.map((month) => month.revenue),
    1
  )
  const sixMonthTotal = monthlyRevenue.reduce(
    (sum, month) => sum + month.revenue,
    0
  )
  const chartRange = `${monthlyRevenue[0]?.label ?? ""} – ${monthlyRevenue[5]?.label ?? ""} ${now.getFullYear()}`

  const filteredPayments = payments.filter((payment) => {
    if (filters.status === "all") return true
    return displayStatus(payment) === filters.status
  })

  const page = Math.max(1, Number(filters.page) || 1)
  const totalItems =
    filters.tab === "awaiting"
      ? awaitingBookings.length
      : filteredPayments.length
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const pagePayments = filteredPayments.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  )
  const pageAwaiting = awaitingBookings.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  )

  function findBooking(payment: Payment): Booking | undefined {
    return bookings.find((booking) => booking._id === payment.bookingId)
  }

  return (
    <div className="space-y-6">
      <AdminHeading
        eyebrow="Financial Ledger · USD"
        title="Transactions & Platform Revenue"
        description="Read-only Secure Payment records, monthly platform revenue in USD, and completed events awaiting customer settlement."
        right={
          <AdminBadge>
            <ShieldCheck className="size-4 shrink-0 text-[#A8843C]" />
            Settlement Currency USD ($) · Read-Only Ledger
          </AdminBadge>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <AdminKpiCard
          label="Total Platform Revenue"
          value={formatMoney(totalRevenue)}
          subtext="Settled via Secure Checkout"
          icon={Wallet}
          tone="burgundy"
        />
        <AdminKpiCard
          label="Revenue This Month"
          value={formatMoney(revenueThisMonth)}
          subtext={now.toLocaleDateString("en-US", {
            month: "long",
            year: "numeric",
          })}
          icon={TrendingUp}
        />
        <AdminKpiCard
          label="Successful Transactions"
          value={String(paidPayments.length)}
          subtext="100% USD verified"
          icon={BadgeCheck}
          tone="rose"
        />
        <AdminKpiCard
          label="Completed Awaiting Payment"
          value={formatMoney(awaitingAmount)}
          subtext={`${awaitingBookings.length} completed events`}
          icon={Hourglass}
        />
      </div>

      <section className="rounded-2xl border border-[#E5D8C8] bg-card p-5 dark:border-border">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EFE6D8] pb-4 dark:border-border">
          <div>
            <h2 className="font-serif text-xl font-bold">
              Monthly Revenue (USD)
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Settled post-event payments · {chartRange}
            </p>
          </div>
          <p className="text-sm font-semibold text-[#8A6A1F] dark:text-[#E5C77B]">
            6-Month Total: {formatMoney(sixMonthTotal)}
          </p>
        </div>
        <div className="mt-6 flex h-52 items-end justify-between gap-2 px-1 sm:px-6">
          {monthlyRevenue.map((month, index) => (
            <div
              key={month.label}
              className="flex flex-1 flex-col items-center gap-2"
            >
              <span className="text-[11px] font-semibold whitespace-nowrap">
                {month.revenue > 0 ? formatMoney(month.revenue) : ""}
              </span>
              <div className="flex h-36 items-end">
                <div
                  className={
                    index === monthlyRevenue.length - 1
                      ? "w-8 rounded-t-lg bg-[#C8A46A] sm:w-12"
                      : month.revenue > 0
                        ? "w-8 rounded-t-lg bg-[#541C2C] sm:w-12"
                        : "w-8 rounded-t-lg bg-[#EDE4D3] sm:w-12 dark:bg-white/10"
                  }
                  style={{
                    height: `${Math.max(3, (month.revenue / maxRevenue) * 100)}%`,
                  }}
                  title={`${month.label} revenue ${formatMoney(month.revenue)}`}
                />
              </div>
              <span className="text-xs text-muted-foreground">
                {month.label}
              </span>
            </div>
          ))}
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <AdminTabs
          tabs={[
            { value: "all", label: "All Transactions", count: payments.length },
            {
              value: "awaiting",
              label: "Completed Bookings Awaiting Payment",
              count: awaitingBookings.length,
            },
          ]}
          active={filters.tab}
          onChange={(value) => {
            setFilter("tab", value)
            setFilter("page", "1")
          }}
        />
        {filters.tab === "all" ? (
          <AdminTabs
            tabs={[
              { value: "all", label: "All" },
              { value: "Successful", label: "Successful" },
              { value: "Pending", label: "Pending" },
              { value: "Failed", label: "Failed" },
              { value: "Refunded", label: "Refunded" },
            ]}
            active={filters.status}
            onChange={(value) => {
              setFilter("status", value)
              setFilter("page", "1")
            }}
          />
        ) : null}
      </div>

      {filters.tab === "awaiting" ? (
        <AdminTable
          columns={[
            "Event Date",
            "Booking",
            "Customer",
            "Business & Package",
            "Guests",
            "Amount ($)",
            "Status",
          ]}
          isEmpty={pageAwaiting.length === 0}
          emptyTitle="Nothing awaiting payment"
          emptyDescription="Completed events waiting for customer settlement will appear here."
        >
          {pageAwaiting.map((booking) => (
            <tr key={booking._id}>
              <td className="px-4 py-3 whitespace-nowrap">
                {formatDate(booking.eventDate)}
              </td>
              <td className="px-4 py-3 font-semibold whitespace-nowrap text-[#7D2940] dark:text-[#E5C77B]">
                {booking.bookingId}
              </td>
              <td className="px-4 py-3 break-words">
                {booking.customerName || booking.customerEmail}
              </td>
              <td className="px-4 py-3">
                <p className="font-serif font-bold break-words">
                  {booking.serviceName}
                </p>
                <p className="text-xs text-[#8A6A1F] dark:text-[#E5C77B]">
                  {booking.managerBusinessName || booking.managerName || "—"}
                </p>
              </td>
              <td className="px-4 py-3 font-bold">{booking.totalGuests}</td>
              <td className="px-4 py-3 font-bold whitespace-nowrap">
                {formatMoney(booking.totalAmount)}
              </td>
              <td className="px-4 py-3 text-right">
                <StatusPill label="Awaiting Payment" />
              </td>
            </tr>
          ))}
        </AdminTable>
      ) : (
        <AdminTable
          columns={[
            "Date",
            "Transaction ID",
            "Booking",
            "Customer",
            "Business",
            "Method",
            "Amount ($)",
            "Status",
            "View",
          ]}
          isEmpty={pagePayments.length === 0}
          emptyTitle="No transactions yet"
          emptyDescription="Secure Payment records will appear here after customers pay for completed events."
        >
          {pagePayments.map((payment) => {
            const booking = findBooking(payment)
            return (
              <tr key={payment._id}>
                <td className="px-4 py-3 whitespace-nowrap">
                  {formatDate(payment.paidAt ?? payment.createdAt)}
                </td>
                <td className="max-w-40 truncate px-4 py-3 font-mono text-xs">
                  {payment.transactionId}
                </td>
                <td className="px-4 py-3 font-semibold whitespace-nowrap text-[#7D2940] dark:text-[#E5C77B]">
                  {payment.bookingCode ?? booking?.bookingId ?? "—"}
                </td>
                <td className="px-4 py-3 break-words">
                  {booking?.customerName ?? payment.customerEmail ?? "—"}
                </td>
                <td className="px-4 py-3 break-words">
                  {booking?.managerBusinessName || booking?.managerName || "—"}
                </td>
                <td className="px-4 py-3 whitespace-nowrap">Card Payment</td>
                <td className="px-4 py-3 font-bold whitespace-nowrap">
                  {formatMoney(payment.amount)}
                </td>
                <td className="px-4 py-3">
                  <StatusPill label={displayStatus(payment)} />
                </td>
                <td className="px-4 py-3 text-right">
                  <RowButton onClick={() => setSelected(payment)}>
                    View
                  </RowButton>
                </td>
              </tr>
            )
          })}
        </AdminTable>
      )}

      <AdminPagination
        page={safePage}
        pageSize={PAGE_SIZE}
        total={totalItems}
        itemLabel={
          filters.tab === "awaiting" ? "awaiting bookings" : "transactions"
        }
        onPageChange={(nextPage) => setFilter("page", String(nextPage))}
      />

      {selected ? (
        <AdminDialog
          title="Transaction Details"
          subtitle={selected.transactionId}
          onClose={() => setSelected(null)}
        >
          <StatusPill label={displayStatus(selected)} />
          <div className="mt-4">
            <DetailRow
              label="Booking"
              value={
                selected.bookingCode ?? findBooking(selected)?.bookingId ?? "—"
              }
            />
            <DetailRow
              label="Package"
              value={
                selected.serviceName ??
                findBooking(selected)?.serviceName ??
                "—"
              }
            />
            <DetailRow
              label="Customer"
              value={
                findBooking(selected)?.customerName ??
                selected.customerEmail ??
                "—"
              }
            />
            <DetailRow
              label="Business"
              value={
                findBooking(selected)?.managerBusinessName ||
                findBooking(selected)?.managerName ||
                "—"
              }
            />
            <DetailRow label="Method" value="Card Payment" />
            <DetailRow label="Amount" value={formatMoney(selected.amount)} />
            <DetailRow label="Currency" value={selected.currency || "USD"} />
            <DetailRow
              label="Date"
              value={formatDate(selected.paidAt ?? selected.createdAt)}
            />
            <DetailRow
              label="Status"
              value={`${displayStatus(selected)} (read-only)`}
            />
          </div>
        </AdminDialog>
      ) : null}
    </div>
  )
}
