"use client"

// Catering Manager Management — Figma frame 28 onujayi.
// Step 1: manager user + tader package/booking real count boshao
// Step 2: tab (All/Active/Deactivated) + search URL query-te
// Step 3: View Details dialog, ⋯ menu theke packages/bookings/deactivate
// Note: server-e alada "Pending Approval" state nai — manager authorize
// hoy Customers page theke role change kore, tai oi tab rakha hoy nai.

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  Ban,
  Hourglass,
  Search,
  ShieldCheck,
  Store,
  UserPlus,
} from "lucide-react"

import type { Booking, CateringService, UserProfile } from "@/lib/api-types"
import {
  changeUserStatus,
  getAdminBookings,
  getAdminServices,
  getAdminUsers,
} from "@/lib/services/admin-api"
import { useQueryFilters } from "@/lib/use-query-filters"
import { useToast } from "@/components/shared/toast"
import {
  AdminAvatar,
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
  RowMenu,
  StatusPill,
  adminInputClass,
  formatDate,
  formatMoney,
} from "./AdminShared"

const PAGE_SIZE = 10

interface ManagerRow {
  user: UserProfile
  packageCount: number
  completedEvents: number
  revenue: number
}

export function AdminManagersView() {
  const toast = useToast()
  const router = useRouter()
  const [managers, setManagers] = React.useState<ManagerRow[] | null>(null)
  const [loadError, setLoadError] = React.useState<string | null>(null)
  const [reloadKey, setReloadKey] = React.useState(0)
  const [selected, setSelected] = React.useState<ManagerRow | null>(null)
  const [busyId, setBusyId] = React.useState<string | null>(null)

  const { values: filters, setValue: setFilter } = useQueryFilters({
    tab: "all",
    search: "",
    page: "1",
  })

  React.useEffect(() => {
    let isCancelled = false
    Promise.all([
      getAdminUsers("manager"),
      getAdminServices(),
      getAdminBookings(),
    ])
      .then(([users, services, bookings]) => {
        if (isCancelled) return
        const rows = users.map((user) => {
          const ownServices = services.filter(
            (service: CateringService) =>
              service.managerId === user._id ||
              service.managerEmail === user.email
          )
          const ownBookings = bookings.filter(
            (booking: Booking) =>
              booking.managerId === user._id ||
              booking.managerEmail === user.email
          )
          return {
            user,
            packageCount: ownServices.length,
            completedEvents: ownBookings.filter(
              (booking) => booking.bookingStatus === "Completed"
            ).length,
            revenue: ownBookings
              .filter((booking) => booking.paymentStatus === "Paid")
              .reduce((sum, booking) => sum + (booking.totalAmount || 0), 0),
          }
        })
        setManagers(rows)
        setLoadError(null)
      })
      .catch((error: unknown) => {
        if (isCancelled) return
        setLoadError(
          error instanceof Error ? error.message : "Manager list load hoy nai."
        )
      })
    return () => {
      isCancelled = true
    }
  }, [reloadKey])

  async function handleStatusChange(row: ManagerRow, isActive: boolean) {
    setBusyId(row.user._id)
    try {
      await changeUserStatus(row.user._id, isActive)
      setManagers((current) =>
        (current ?? []).map((item) =>
          item.user._id === row.user._id
            ? { ...item, user: { ...item.user, isActive } }
            : item
        )
      )
      toast.success(
        isActive
          ? `${row.user.fullName} is active again.`
          : `${row.user.fullName} has been deactivated.`
      )
    } catch (error: unknown) {
      toast.error(
        error instanceof Error ? error.message : "Status update hoy nai."
      )
    } finally {
      setBusyId(null)
    }
  }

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
  if (!managers) return <AdminLoading />

  const activeCount = managers.filter(
    (row) => row.user.isActive !== false
  ).length
  const deactivatedCount = managers.length - activeCount
  const searchText = filters.search.trim().toLowerCase()

  const filtered = managers.filter((row) => {
    if (filters.tab === "active" && row.user.isActive === false) return false
    if (filters.tab === "deactivated" && row.user.isActive !== false)
      return false
    if (!searchText) return true
    return [row.user.businessName, row.user.fullName, row.user.email]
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
        eyebrow="Partner Governance"
        title="Catering Manager Management"
        description="Authorize verified catering businesses, review partner accounts, and manage active marketplace access."
        right={
          <Link
            href="/dashboard/admin/customers?tab=customer"
            className="inline-flex items-center gap-2 rounded-xl bg-[#541C2C] px-5 py-3 text-sm font-semibold text-[#FAF5ED] transition hover:bg-[#6B2438]"
          >
            <UserPlus className="size-4" />
            Add / Authorize Manager
          </Link>
        }
      />

      <div className="flex items-start gap-3 rounded-2xl border border-[#E5D8C8] bg-[#FAF5ED] px-5 py-4 text-sm dark:border-border dark:bg-white/5">
        <ShieldCheck className="mt-0.5 size-5 shrink-0 text-[#A8843C]" />
        <p>
          <strong className="text-[#541C2C] dark:text-[#E5C77B]">
            ADMIN-AUTHORIZED ONLY:
          </strong>{" "}
          Catering managers are onboarded and authorized exclusively by BANQUORA
          administrators. Self-registration is disabled for partner accounts.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <AdminKpiCard
          label="Total Managers"
          value={String(managers.length)}
          icon={Store}
        />
        <AdminKpiCard
          label="Active Partners"
          value={String(activeCount)}
          icon={ShieldCheck}
          tone="rose"
        />
        <AdminKpiCard
          label="Total Packages"
          value={String(
            managers.reduce((sum, row) => sum + row.packageCount, 0)
          )}
          icon={Hourglass}
        />
        <AdminKpiCard
          label="Deactivated"
          value={String(deactivatedCount)}
          icon={Ban}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <AdminTabs
          tabs={[
            { value: "all", label: "All", count: managers.length },
            { value: "active", label: "Active", count: activeCount },
            {
              value: "deactivated",
              label: "Deactivated",
              count: deactivatedCount,
            },
          ]}
          active={filters.tab}
          onChange={(value) => {
            setFilter("tab", value)
            setFilter("page", "1")
          }}
        />
        <label className="relative w-full sm:w-80">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={filters.search}
            onChange={(event) => {
              setFilter("search", event.target.value)
              setFilter("page", "1")
            }}
            placeholder="Filter by business, owner, or email..."
            className={`${adminInputClass} bg-card pl-10 dark:bg-card`}
          />
        </label>
      </div>

      <AdminTable
        columns={[
          "Business",
          "Owner & Email",
          "Packages",
          "Completed Events",
          "Status",
          "Joined",
          "Actions",
        ]}
        isEmpty={pageRows.length === 0}
        emptyTitle="No managers found"
        emptyDescription="Authorize a customer as Catering Manager from the Customers & Roles page, and they will appear here."
      >
        {pageRows.map((row) => {
          const isActive = row.user.isActive !== false
          const businessName = row.user.businessName || row.user.fullName
          const location = [row.user.city, row.user.country]
            .filter(Boolean)
            .join(", ")
          return (
            <tr key={row.user._id}>
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <AdminAvatar
                    name={businessName}
                    imageUrl={row.user.businessCoverUrl || row.user.imageUrl}
                  />
                  <div className="min-w-0">
                    <p className="font-serif font-bold break-words">
                      {businessName}
                    </p>
                    {location ? (
                      <p className="text-xs text-muted-foreground">
                        {location}
                      </p>
                    ) : null}
                  </div>
                </div>
              </td>
              <td className="px-4 py-3">
                <p className="font-medium break-words">{row.user.fullName}</p>
                <p className="text-xs break-all text-muted-foreground">
                  {row.user.email}
                </p>
              </td>
              <td className="px-4 py-3 font-bold">{row.packageCount}</td>
              <td className="px-4 py-3">
                <p className="font-bold">{row.completedEvents}</p>
                <p className="text-xs text-[#8A6A1F] dark:text-[#E5C77B]">
                  {formatMoney(row.revenue)}
                </p>
              </td>
              <td className="px-4 py-3">
                <StatusPill label={isActive ? "Active" : "Deactivated"} />
              </td>
              <td className="px-4 py-3 whitespace-nowrap">
                {formatDate(row.user.createdAt)}
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center justify-end gap-2">
                  {isActive ? (
                    <RowButton onClick={() => setSelected(row)}>
                      View Details
                    </RowButton>
                  ) : (
                    <RowButton
                      variant="solid"
                      disabled={busyId === row.user._id}
                      onClick={() => handleStatusChange(row, true)}
                    >
                      Activate
                    </RowButton>
                  )}
                  <RowMenu
                    items={[
                      {
                        label: "View Packages",
                        onClick: () =>
                          router.push(
                            `/dashboard/admin/services?manager=${encodeURIComponent(row.user.email)}`
                          ),
                      },
                      {
                        label: "View Bookings",
                        onClick: () =>
                          router.push(
                            `/dashboard/admin/bookings?manager=${encodeURIComponent(row.user.email)}`
                          ),
                      },
                      isActive
                        ? {
                            label: "Deactivate",
                            danger: true,
                            disabled: busyId === row.user._id,
                            onClick: () => handleStatusChange(row, false),
                          }
                        : {
                            label: "View Details",
                            onClick: () => setSelected(row),
                          },
                    ]}
                  />
                </div>
              </td>
            </tr>
          )
        })}
      </AdminTable>

      <AdminPagination
        page={safePage}
        pageSize={PAGE_SIZE}
        total={filtered.length}
        itemLabel="managers"
        onPageChange={(nextPage) => setFilter("page", String(nextPage))}
      />

      {selected ? (
        <AdminDialog
          title={selected.user.businessName || selected.user.fullName}
          subtitle={selected.user.email}
          onClose={() => setSelected(null)}
        >
          <div className="flex items-center gap-4">
            <AdminAvatar
              name={selected.user.fullName}
              imageUrl={selected.user.imageUrl}
              size="lg"
            />
            <div>
              <p className="font-serif text-lg font-bold">
                {selected.user.fullName}
              </p>
              <StatusPill
                label={
                  selected.user.isActive === false ? "Deactivated" : "Active"
                }
              />
            </div>
          </div>
          <div className="mt-4">
            <DetailRow
              label="Business"
              value={selected.user.businessName || "—"}
            />
            <DetailRow
              label="Business Email"
              value={selected.user.businessEmail || "—"}
            />
            <DetailRow label="Phone" value={selected.user.phone || "—"} />
            <DetailRow
              label="Location"
              value={
                [selected.user.city, selected.user.country]
                  .filter(Boolean)
                  .join(", ") || "—"
              }
            />
            <DetailRow label="Packages" value={selected.packageCount} />
            <DetailRow
              label="Completed Events"
              value={selected.completedEvents}
            />
            <DetailRow
              label="Revenue Received"
              value={formatMoney(selected.revenue)}
            />
            <DetailRow
              label="Joined"
              value={formatDate(selected.user.createdAt)}
            />
          </div>
          {selected.user.businessDescription ? (
            <p className="mt-4 text-sm text-muted-foreground">
              {selected.user.businessDescription}
            </p>
          ) : null}
        </AdminDialog>
      ) : null}
    </div>
  )
}
