"use client"

// Admin Overview — Figma frame 27 onujayi.
// Step 1: /api/admin/stats theke KPI number boshao
// Step 2: Booking theke last 6 month-er chart + status distribution
// Step 3: Popular package card + recent transaction table (real data)

import * as React from "react"
import Link from "next/link"
import {
  BadgeDollarSign,
  CalendarCheck,
  Hourglass,
  ShieldCheck,
  Store,
  Users,
  UtensilsCrossed,
  Wallet,
} from "lucide-react"

import type { Booking, CateringService, Payment } from "@/lib/api-types"
import {
  getAdminBookings,
  getAdminServices,
  getAdminStats,
  getAdminTransactions,
  type AdminStats,
} from "@/lib/services/admin-api"
import {
  AdminBadge,
  AdminError,
  AdminHeading,
  AdminKpiCard,
  AdminLoading,
  AdminTable,
  RowButton,
  StatusPill,
  formatDate,
  formatMoney,
} from "./AdminShared"

interface OverviewData {
  stats: AdminStats
  bookings: Booking[]
  services: CateringService[]
  transactions: Payment[]
}

// Last 6 month-er naam + oi month-e booking koto, paid revenue koto
function buildMonthlyChart(bookings: Booking[]) {
  const months: { label: string; bookings: number; revenue: number }[] = []
  const now = new Date()

  for (let offset = 5; offset >= 0; offset--) {
    const monthDate = new Date(now.getFullYear(), now.getMonth() - offset, 1)
    const label = monthDate.toLocaleDateString("en-US", { month: "short" })
    let bookingCount = 0
    let revenue = 0

    for (const booking of bookings) {
      const created = new Date(booking.createdAt)
      const sameMonth =
        created.getFullYear() === monthDate.getFullYear() &&
        created.getMonth() === monthDate.getMonth()
      if (!sameMonth) continue
      bookingCount += 1
      if (booking.paymentStatus === "Paid") revenue += booking.totalAmount || 0
    }
    months.push({ label, bookings: bookingCount, revenue })
  }
  return months
}

export function AdminOverviewView() {
  const [data, setData] = React.useState<OverviewData | null>(null)
  const [loadError, setLoadError] = React.useState<string | null>(null)
  const [reloadKey, setReloadKey] = React.useState(0)

  React.useEffect(() => {
    let isCancelled = false
    Promise.all([
      getAdminStats(),
      getAdminBookings(),
      getAdminServices(),
      getAdminTransactions(),
    ])
      .then(([stats, bookings, services, transactions]) => {
        if (isCancelled) return
        setData({ stats, bookings, services, transactions })
        setLoadError(null)
      })
      .catch((error: unknown) => {
        if (isCancelled) return
        setLoadError(
          error instanceof Error
            ? error.message
            : "Admin data load kora jay nai. Abar try koro."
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
  if (!data) return <AdminLoading />

  const { stats, bookings, services, transactions } = data
  const distribution = stats.bookingStatusDistribution
  const completedCount = distribution["Completed"] ?? 0
  const pendingCount = distribution["Pending"] ?? 0
  const categoryCount = new Set(services.map((service) => service.category))
    .size
  const completionRate =
    stats.totalBookings > 0
      ? ((completedCount / stats.totalBookings) * 100).toFixed(1)
      : "0.0"
  const awaitingAmount = bookings
    .filter((booking) => booking.paymentStatus === "Awaiting Payment")
    .reduce((sum, booking) => sum + (booking.totalAmount || 0), 0)
  const activeManagers = stats.totalManagers

  const monthlyChart = buildMonthlyChart(bookings)
  const maxRevenue = Math.max(...monthlyChart.map((month) => month.revenue), 1)
  const maxBookings = Math.max(
    ...monthlyChart.map((month) => month.bookings),
    1
  )
  const chartRange = `${monthlyChart[0]?.label ?? ""} – ${monthlyChart[5]?.label ?? ""} ${new Date().getFullYear()}`

  // Status distribution: Figma order-e sajano, count 0 holeo row thakbe
  const statusRows = [
    { label: "Completed", count: distribution["Completed"] ?? 0 },
    { label: "Confirmed", count: distribution["Confirmed"] ?? 0 },
    { label: "Pending Review", count: distribution["Pending"] ?? 0 },
    {
      label: "In Progress / Prep",
      count:
        (distribution["In Progress"] ?? 0) + (distribution["Preparation"] ?? 0),
    },
    {
      label: "Cancelled / Declined",
      count: (distribution["Cancelled"] ?? 0) + (distribution["Rejected"] ?? 0),
    },
  ]

  // Popular package: stats theke booking count, services theke chhobi/price
  const popularPackages = stats.popularPackages.slice(0, 3).map((popular) => {
    const service = services.find((item) => item._id === popular._id)
    return { popular, service }
  })

  const recentTransactions = transactions.slice(0, 5)
  const monthLabel = new Date().toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  })

  return (
    <div className="space-y-6">
      <AdminHeading
        eyebrow={`Platform Operations · ${monthLabel}`}
        title="Admin Dashboard Overview"
        description="Marketplace health across verified catering partners, event bookings, and USD post-event settlements."
        right={
          <AdminBadge>
            <ShieldCheck className="size-4 text-[#A8843C]" />
            Secure Checkout Live · USD
          </AdminBadge>
        }
      />

      {/* KPI row 1: 4 card */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <AdminKpiCard
          label="Total Customers"
          value={stats.totalCustomers.toLocaleString("en-US")}
          subtext={`${stats.totalUsers.toLocaleString("en-US")} total platform users`}
          icon={Users}
        />
        <AdminKpiCard
          label="Catering Managers"
          value={stats.totalManagers.toLocaleString("en-US")}
          subtext={`${activeManagers} authorized partners`}
          icon={Store}
          tone="rose"
        />
        <AdminKpiCard
          label="Total Packages"
          value={stats.totalServices.toLocaleString("en-US")}
          subtext={`Across ${categoryCount} categories`}
          icon={UtensilsCrossed}
        />
        <AdminKpiCard
          label="Total Bookings"
          value={stats.totalBookings.toLocaleString("en-US")}
          subtext={`${pendingCount} pending review`}
          icon={CalendarCheck}
          tone="rose"
        />
      </div>

      {/* KPI row 2: Completed + Revenue + Awaiting (boro card) */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <AdminKpiCard
          label="Completed Events"
          value={completedCount.toLocaleString("en-US")}
          subtext={`${completionRate}% completion rate`}
          icon={BadgeDollarSign}
        />
        <AdminKpiCard
          label="Total Revenue Received"
          value={formatMoney(stats.totalRevenue)}
          subtext="Settled via Secure Checkout"
          icon={Wallet}
          tone="burgundy"
        />
        <div className="col-span-2 rounded-2xl border border-[#E5D8C8] bg-card p-5 shadow-[0_1px_2px_rgba(53,18,30,0.05)] dark:border-border">
          <div className="flex items-start justify-between gap-3">
            <p className="text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
              Completed Bookings Awaiting Payment
            </p>
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#FBEED3] text-[#8A6A1F] dark:bg-[#C8A46A]/20 dark:text-[#E5C77B]">
              <Hourglass className="size-4" />
            </span>
          </div>
          <div className="mt-2 flex flex-wrap items-end justify-between gap-2">
            <p className="font-serif text-3xl font-bold text-[#8A6A1F] dark:text-[#E5C77B]">
              {formatMoney(awaitingAmount)}
            </p>
            <p className="text-xs text-muted-foreground">
              {stats.awaitingPaymentCount} completed events awaiting customer
              settlement
            </p>
          </div>
        </div>
      </div>

      {/* Chart + status distribution */}
      <div className="grid gap-4 xl:grid-cols-3">
        <section className="rounded-2xl border border-[#E5D8C8] bg-card p-5 xl:col-span-2 dark:border-border">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EFE6D8] pb-4 dark:border-border">
            <div>
              <h2 className="font-serif text-xl font-bold">
                Monthly Bookings &amp; Revenue (USD)
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {chartRange} · Bookings volume vs settled revenue
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-medium">
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-sm bg-[#541C2C]" /> Revenue
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-sm bg-[#C8A46A]" /> Bookings
              </span>
            </div>
          </div>

          <div className="mt-6 flex h-52 items-end justify-between gap-2 px-1 sm:px-4">
            {monthlyChart.map((month) => (
              <div
                key={month.label}
                className="flex flex-1 flex-col items-center gap-2"
              >
                <span className="text-[11px] font-semibold whitespace-nowrap">
                  {month.revenue > 0 ? formatMoney(month.revenue) : ""}
                </span>
                <div className="flex h-36 items-end gap-1.5">
                  <div
                    className="w-4 rounded-t-md bg-[#541C2C] sm:w-6"
                    style={{
                      height: `${Math.max(3, (month.revenue / maxRevenue) * 100)}%`,
                    }}
                    title={`${month.label} revenue ${formatMoney(month.revenue)}`}
                  />
                  <div
                    className="w-4 rounded-t-md bg-[#C8A46A] sm:w-6"
                    style={{
                      height: `${Math.max(3, (month.bookings / maxBookings) * 100)}%`,
                    }}
                    title={`${month.label} bookings ${month.bookings}`}
                  />
                </div>
                <span className="text-xs whitespace-nowrap text-muted-foreground">
                  {month.label} · {month.bookings}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-[#E5D8C8] bg-card p-5 dark:border-border">
          <h2 className="font-serif text-xl font-bold">
            Booking Status Distribution
          </h2>
          <p className="mt-0.5 border-b border-[#EFE6D8] pb-4 text-xs text-muted-foreground dark:border-border">
            {stats.totalBookings} total platform bookings across all stages
          </p>
          <div className="mt-4 space-y-4">
            {statusRows.map((row) => {
              const percent =
                stats.totalBookings > 0
                  ? Math.round((row.count / stats.totalBookings) * 100)
                  : 0
              return (
                <div key={row.label}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">{row.label}</span>
                    <span className="text-muted-foreground">
                      {row.count} · {percent}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#F3EBDD] dark:bg-white/10">
                    <div
                      className="h-full rounded-full bg-[#541C2C] dark:bg-[#C8A46A]"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
          <div className="mt-5 flex items-center justify-between border-t border-[#EFE6D8] pt-4 text-sm dark:border-border">
            <span className="text-muted-foreground">Completion rate</span>
            <span className="font-bold text-[#7D2940] dark:text-[#E5C77B]">
              {completionRate}%
            </span>
          </div>
        </section>
      </div>

      {/* Popular packages */}
      <section>
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-xs font-bold tracking-[0.2em] text-[#A8843C] uppercase dark:text-[#C8A46A]">
              Top Performing Menus
            </p>
            <h2 className="mt-1 font-serif text-2xl font-bold">
              Popular Packages
            </h2>
          </div>
          <p className="text-xs text-muted-foreground">
            Ranked by completed &amp; active bookings
          </p>
        </div>

        {popularPackages.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-[#E5D8C8] bg-card px-5 py-12 text-center dark:border-border">
            <p className="font-serif text-lg font-semibold">No bookings yet</p>
            <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
              Popular packages will appear here once customers start booking.
            </p>
          </div>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {popularPackages.map(({ popular, service }, index) => (
              <article
                key={popular._id}
                className="overflow-hidden rounded-2xl border border-[#E5D8C8] bg-card dark:border-border"
              >
                <div className="relative aspect-[16/9] bg-[#F3EBDD] dark:bg-white/5">
                  {service?.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={service.imageUrl}
                      alt={popular.serviceName}
                      className="size-full object-cover"
                    />
                  ) : null}
                  <span className="absolute top-3 left-3 rounded-full bg-[#35121E]/90 px-3 py-1 text-[11px] font-bold text-[#E5C77B]">
                    #{index + 1} · {popular.totalBookings} Bookings
                  </span>
                </div>
                <div className="p-5">
                  <p className="text-xs font-semibold tracking-wide text-[#A8843C] uppercase dark:text-[#C8A46A]">
                    {service?.category ?? "Catering"}
                    {service?.managerBusinessName
                      ? ` · ${service.managerBusinessName}`
                      : ""}
                  </p>
                  <h3 className="mt-1.5 font-serif text-lg leading-snug font-bold">
                    {popular.serviceName}
                  </h3>
                  <div className="mt-3 flex items-center justify-between border-t border-[#EFE6D8] pt-3 text-sm dark:border-border">
                    <span className="text-muted-foreground">Fixed Rate</span>
                    <span className="font-serif text-lg font-bold text-[#541C2C] dark:text-[#E5C77B]">
                      {service ? formatMoney(service.pricePerPerson) : "—"}
                      <span className="ml-1 text-xs font-normal text-muted-foreground">
                        / person
                      </span>
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Recent transactions */}
      <section>
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-xs font-bold tracking-[0.2em] text-[#A8843C] uppercase dark:text-[#C8A46A]">
              Settlement Ledger
            </p>
            <h2 className="mt-1 font-serif text-2xl font-bold">
              Recent Transactions
            </h2>
          </div>
          <p className="text-xs text-muted-foreground">
            Read-only post-event settlements in USD
          </p>
        </div>
        <div className="mt-4">
          <AdminTable
            columns={[
              "Date",
              "Transaction ID",
              "Booking",
              "Customer",
              "Manager",
              "Method",
              "Amount",
              "Status",
              "View",
            ]}
            isEmpty={recentTransactions.length === 0}
            emptyTitle="No transactions yet"
            emptyDescription="Settled post-event payments will appear here."
          >
            {recentTransactions.map((transaction) => {
              const booking = bookings.find(
                (item) => item._id === transaction.bookingId
              )
              return (
                <tr key={transaction._id}>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {formatDate(transaction.paidAt ?? transaction.createdAt)}
                  </td>
                  <td className="max-w-36 truncate px-4 py-3 font-mono text-xs">
                    {transaction.transactionId}
                  </td>
                  <td className="px-4 py-3 font-semibold whitespace-nowrap text-[#7D2940] dark:text-[#E5C77B]">
                    {transaction.bookingCode ?? booking?.bookingId ?? "—"}
                  </td>
                  <td className="px-4 py-3">
                    {booking?.customerName ?? transaction.customerEmail ?? "—"}
                  </td>
                  <td className="px-4 py-3">
                    {booking?.managerBusinessName ??
                      booking?.managerName ??
                      "—"}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">Card Payment</td>
                  <td className="px-4 py-3 font-bold whitespace-nowrap">
                    {formatMoney(transaction.amount)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusPill
                      label={
                        transaction.status === "Paid"
                          ? "Successful"
                          : transaction.status
                      }
                    />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link href="/dashboard/admin/transactions">
                      <RowButton>View</RowButton>
                    </Link>
                  </td>
                </tr>
              )
            })}
          </AdminTable>
        </div>
      </section>
    </div>
  )
}
