"use client"

// Customers & Role Management — Figma frame 29 onujayi.
// Step 1: sob user + booking count/total spent real data boshao
// Step 2: role tab + search URL query-te
// Step 3: Change Role dialog (nijer role locked, server-o block kore)

import * as React from "react"
import { Search, ShieldCheck, Store, User, Users } from "lucide-react"

import type { Booking, UserProfile, UserRole } from "@/lib/api-types"
import { useSession } from "@/lib/auth-client"
import {
  changeUserRole,
  getAdminBookings,
  getAdminUsers,
} from "@/lib/services/admin-api"
import { useQueryFilters } from "@/lib/use-query-filters"
import { useToast } from "@/components/shared/toast"
import {
  AdminAvatar,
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

const PAGE_SIZE = 10

const ROLE_LABEL: Record<UserRole, string> = {
  customer: "Customer",
  manager: "Catering Manager",
  admin: "Admin",
}

interface UserRow {
  user: UserProfile
  totalBookings: number
  totalSpent: number
}

export function AdminCustomersView() {
  const toast = useToast()
  const { data: session } = useSession()
  const [rows, setRows] = React.useState<UserRow[] | null>(null)
  const [loadError, setLoadError] = React.useState<string | null>(null)
  const [reloadKey, setReloadKey] = React.useState(0)
  const [selected, setSelected] = React.useState<UserRow | null>(null)
  const [roleTarget, setRoleTarget] = React.useState<UserRow | null>(null)
  const [nextRole, setNextRole] = React.useState<UserRole>("customer")
  const [isSavingRole, setIsSavingRole] = React.useState(false)

  const { values: filters, setValue: setFilter } = useQueryFilters({
    tab: "all",
    search: "",
    page: "1",
  })

  React.useEffect(() => {
    let isCancelled = false
    Promise.all([getAdminUsers(), getAdminBookings()])
      .then(([users, bookings]) => {
        if (isCancelled) return
        const userRows = users.map((user) => {
          const ownBookings = bookings.filter(
            (booking: Booking) =>
              booking.customerId === user._id ||
              booking.customerEmail === user.email
          )
          return {
            user,
            totalBookings: ownBookings.length,
            totalSpent: ownBookings
              .filter((booking) => booking.paymentStatus === "Paid")
              .reduce((sum, booking) => sum + (booking.totalAmount || 0), 0),
          }
        })
        setRows(userRows)
        setLoadError(null)
      })
      .catch((error: unknown) => {
        if (isCancelled) return
        setLoadError(
          error instanceof Error ? error.message : "User list load hoy nai."
        )
      })
    return () => {
      isCancelled = true
    }
  }, [reloadKey])

  async function handleRoleSave() {
    if (!roleTarget) return
    if (nextRole === roleTarget.user.role) {
      toast.info("No changes to save. Role already up to date.")
      setRoleTarget(null)
      return
    }
    setIsSavingRole(true)
    try {
      await changeUserRole(roleTarget.user._id, nextRole)
      setRows((current) =>
        (current ?? []).map((row) =>
          row.user._id === roleTarget.user._id
            ? { ...row, user: { ...row.user, role: nextRole } }
            : row
        )
      )
      toast.success(
        `${roleTarget.user.fullName} is now ${ROLE_LABEL[nextRole]}.`
      )
      setRoleTarget(null)
    } catch (error: unknown) {
      toast.error(
        error instanceof Error ? error.message : "Role change hoy nai."
      )
    } finally {
      setIsSavingRole(false)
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
  if (!rows) return <AdminLoading />

  const customerCount = rows.filter(
    (row) => row.user.role === "customer"
  ).length
  const managerCount = rows.filter((row) => row.user.role === "manager").length
  const adminCount = rows.filter((row) => row.user.role === "admin").length
  const searchText = filters.search.trim().toLowerCase()
  const myEmail = session?.user?.email ?? ""

  const filtered = rows.filter((row) => {
    if (filters.tab !== "all" && row.user.role !== filters.tab) return false
    if (!searchText) return true
    return [row.user.fullName, row.user.email].some((value) =>
      value.toLowerCase().includes(searchText)
    )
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
        eyebrow="Directory & Access Control"
        title="Customers & Role Management"
        description="Inspect customer spending in USD, review booking counts, and manage platform role assignments."
        right={
          <AdminBadge>
            <ShieldCheck className="size-4 text-[#A8843C]" />
            Self-role changes locked for safety
          </AdminBadge>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <AdminKpiCard
          label="Total Users"
          value={String(rows.length)}
          icon={Users}
        />
        <AdminKpiCard
          label="Customers"
          value={String(customerCount)}
          icon={User}
          tone="rose"
        />
        <AdminKpiCard
          label="Managers"
          value={String(managerCount)}
          icon={Store}
        />
        <AdminKpiCard
          label="Admins"
          value={String(adminCount)}
          icon={ShieldCheck}
          tone="burgundy"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <AdminTabs
          tabs={[
            { value: "all", label: "All", count: rows.length },
            { value: "customer", label: "Customer", count: customerCount },
            {
              value: "manager",
              label: "Catering Manager",
              count: managerCount,
            },
            { value: "admin", label: "Admin", count: adminCount },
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
            placeholder="Search name or email..."
            className={`${adminInputClass} bg-card pl-10 dark:bg-card`}
          />
        </label>
      </div>

      <AdminTable
        columns={[
          "User",
          "Email",
          "Role",
          "Total Bookings",
          "Total Spent",
          "Joined",
          "Actions",
        ]}
        isEmpty={pageRows.length === 0}
        emptyTitle="No users found"
        emptyDescription="Registered BANQUORA users will appear here."
      >
        {pageRows.map((row) => {
          const isMe = row.user.email === myEmail
          return (
            <tr key={row.user._id}>
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <AdminAvatar
                    name={row.user.fullName}
                    imageUrl={row.user.imageUrl}
                  />
                  <p className="font-serif font-bold break-words">
                    {row.user.fullName}
                    {isMe ? (
                      <span className="ml-1.5 text-xs font-semibold text-[#A8843C]">
                        (You)
                      </span>
                    ) : null}
                  </p>
                </div>
              </td>
              <td className="px-4 py-3 break-all">{row.user.email}</td>
              <td className="px-4 py-3">
                <StatusPill label={ROLE_LABEL[row.user.role]} />
              </td>
              <td className="px-4 py-3 font-bold">{row.totalBookings}</td>
              <td className="px-4 py-3 font-bold whitespace-nowrap text-[#541C2C] dark:text-[#E5C77B]">
                {formatMoney(row.totalSpent)}
              </td>
              <td className="px-4 py-3 whitespace-nowrap">
                {formatDate(row.user.createdAt)}
              </td>
              <td className="px-4 py-3">
                <div className="flex flex-col items-end gap-1.5">
                  <RowButton onClick={() => setSelected(row)}>
                    View Profile
                  </RowButton>
                  {isMe ? (
                    <span className="rounded-lg bg-muted px-3 py-1.5 text-xs font-semibold text-muted-foreground">
                      Self Locked
                    </span>
                  ) : (
                    <RowButton
                      variant="solid"
                      onClick={() => {
                        setRoleTarget(row)
                        setNextRole(row.user.role)
                      }}
                    >
                      Change Role
                    </RowButton>
                  )}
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
        itemLabel="users"
        onPageChange={(nextPage) => setFilter("page", String(nextPage))}
      />

      {selected ? (
        <AdminDialog
          title={selected.user.fullName}
          subtitle={selected.user.email}
          onClose={() => setSelected(null)}
        >
          <div className="flex items-center gap-4">
            <AdminAvatar
              name={selected.user.fullName}
              imageUrl={selected.user.imageUrl}
              size="lg"
            />
            <StatusPill label={ROLE_LABEL[selected.user.role]} />
          </div>
          <div className="mt-4">
            <DetailRow label="Phone" value={selected.user.phone || "—"} />
            <DetailRow label="Address" value={selected.user.address || "—"} />
            <DetailRow
              label="Business"
              value={selected.user.businessName || "—"}
            />
            <DetailRow label="Total Bookings" value={selected.totalBookings} />
            <DetailRow
              label="Total Spent"
              value={formatMoney(selected.totalSpent)}
            />
            <DetailRow
              label="Account Status"
              value={
                selected.user.isActive === false ? "Deactivated" : "Active"
              }
            />
            <DetailRow
              label="Joined"
              value={formatDate(selected.user.createdAt)}
            />
          </div>
        </AdminDialog>
      ) : null}

      {roleTarget ? (
        <AdminDialog
          title="Change Role"
          subtitle={`${roleTarget.user.fullName} · ${roleTarget.user.email}`}
          onClose={() => setRoleTarget(null)}
        >
          <p className="text-sm text-muted-foreground">
            Current role:{" "}
            <strong className="text-foreground">
              {ROLE_LABEL[roleTarget.user.role]}
            </strong>
            . Authorizing a customer as Catering Manager lets them publish
            catering packages.
          </p>
          <label className="mt-4 block">
            <span className="mb-1.5 block text-sm font-medium">New Role</span>
            <select
              value={nextRole}
              onChange={(event) => setNextRole(event.target.value as UserRole)}
              className={adminInputClass}
            >
              <option value="customer">Customer</option>
              <option value="manager">Catering Manager</option>
              <option value="admin">Admin</option>
            </select>
          </label>
          <div className="mt-6 flex justify-end gap-2">
            <RowButton onClick={() => setRoleTarget(null)}>Cancel</RowButton>
            <button
              type="button"
              disabled={isSavingRole}
              onClick={handleRoleSave}
              className="rounded-lg bg-[#541C2C] px-5 py-2.5 text-sm font-semibold text-[#FAF5ED] disabled:opacity-50"
            >
              {isSavingRole ? "Saving..." : "Save Role"}
            </button>
          </div>
        </AdminDialog>
      ) : null}
    </div>
  )
}
