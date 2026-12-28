"use client"

// All Catering Packages — Figma frame 30 onujayi.
// Step 1: admin services API theke sob package (hidden shoho) boshao
// Step 2: search/category/manager/sort/page URL query-te
// Step 3: View public page, ⋯ menu theke Hide/Unhide (visibility API)
// Note: server-e admin package edit/delete API nai, tai oi action
// fake banano hoy nai — report-e bola ache.

import * as React from "react"
import Link from "next/link"
import { Eye, EyeOff, Search, UtensilsCrossed, Wallet } from "lucide-react"

import type { CateringService } from "@/lib/api-types"
import {
  changeServiceVisibility,
  getAdminServices,
} from "@/lib/services/admin-api"
import { useQueryFilters } from "@/lib/use-query-filters"
import { useToast } from "@/components/shared/toast"
import {
  AdminBadge,
  AdminError,
  AdminHeading,
  AdminKpiCard,
  AdminLoading,
  AdminPagination,
  AdminTable,
  RowButton,
  RowMenu,
  StatusPill,
  adminInputClass,
  formatMoney,
} from "./AdminShared"

// Figma frame-e ek page-e 5 ta package dekhano
const PAGE_SIZE = 5

export function AdminPackagesView() {
  const toast = useToast()
  const [services, setServices] = React.useState<CateringService[] | null>(null)
  const [loadError, setLoadError] = React.useState<string | null>(null)
  const [reloadKey, setReloadKey] = React.useState(0)
  const [busyId, setBusyId] = React.useState<string | null>(null)

  const { values: filters, setValue: setFilter } = useQueryFilters({
    search: "",
    category: "All Categories",
    manager: "all",
    sort: "featured",
    page: "1",
  })

  React.useEffect(() => {
    let isCancelled = false
    getAdminServices()
      .then((serviceList) => {
        if (isCancelled) return
        setServices(serviceList)
        setLoadError(null)
      })
      .catch((error: unknown) => {
        if (isCancelled) return
        setLoadError(
          error instanceof Error ? error.message : "Package list load hoy nai."
        )
      })
    return () => {
      isCancelled = true
    }
  }, [reloadKey])

  async function handleVisibility(service: CateringService) {
    const nextAvailable = !service.isAvailable
    setBusyId(service._id)
    try {
      await changeServiceVisibility(service._id, nextAvailable)
      setServices((current) =>
        (current ?? []).map((item) =>
          item._id === service._id
            ? { ...item, isAvailable: nextAvailable }
            : item
        )
      )
      toast.success(
        nextAvailable
          ? `"${service.serviceName}" is published again.`
          : `"${service.serviceName}" is hidden from the public site.`
      )
    } catch (error: unknown) {
      toast.error(
        error instanceof Error ? error.message : "Visibility update hoy nai."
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
  if (!services) return <AdminLoading />

  const publishedCount = services.filter(
    (service) => service.isAvailable
  ).length
  const hiddenCount = services.length - publishedCount
  const avgPrice =
    services.length > 0
      ? services.reduce((sum, service) => sum + service.pricePerPerson, 0) /
        services.length
      : 0
  const categories = Array.from(
    new Set(services.map((service) => service.category))
  ).sort()
  const managers = Array.from(
    new Map(
      services
        .filter((service) => service.managerEmail)
        .map((service) => [
          service.managerEmail as string,
          service.managerBusinessName ||
            service.managerName ||
            (service.managerEmail as string),
        ])
    ).entries()
  )

  const searchText = filters.search.trim().toLowerCase()
  const filtered = services
    .filter((service) => {
      if (
        filters.category !== "All Categories" &&
        service.category !== filters.category
      )
        return false
      if (filters.manager !== "all" && service.managerEmail !== filters.manager)
        return false
      if (!searchText) return true
      return [
        service.serviceName,
        service.managerBusinessName,
        service.managerName,
        service.managerEmail,
      ]
        .filter(Boolean)
        .some((value) => value?.toLowerCase().includes(searchText))
    })
    .sort((first, second) => {
      if (filters.sort === "price-low")
        return first.pricePerPerson - second.pricePerPerson
      if (filters.sort === "price-high")
        return second.pricePerPerson - first.pricePerPerson
      if (filters.sort === "newest")
        return (
          new Date(second.createdAt).getTime() -
          new Date(first.createdAt).getTime()
        )
      return 0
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
        eyebrow="Catalog Moderation"
        title="All Catering Packages"
        description="Inspect, hide/unpublish, or publish catering packages across all authorized BANQUORA partners."
        right={
          <AdminBadge>
            <Wallet className="size-4 text-[#A8843C]" />
            Fixed Per-Person Rates · USD
          </AdminBadge>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <AdminKpiCard
          label="Total Packages"
          value={String(services.length)}
          icon={UtensilsCrossed}
        />
        <AdminKpiCard
          label="Published"
          value={String(publishedCount)}
          icon={Eye}
          tone="rose"
        />
        <AdminKpiCard
          label="Hidden"
          value={String(hiddenCount)}
          icon={EyeOff}
        />
        <AdminKpiCard
          label="Avg Price / Guest"
          value={formatMoney(avgPrice)}
          icon={Wallet}
        />
      </div>

      <div className="grid gap-3 rounded-2xl border border-[#E5D8C8] bg-card p-4 md:grid-cols-2 xl:grid-cols-4 dark:border-border">
        <label className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={filters.search}
            onChange={(event) => {
              setFilter("search", event.target.value)
              setFilter("page", "1")
            }}
            placeholder="Search package or business..."
            className={`${adminInputClass} pl-10`}
          />
        </label>
        <select
          value={filters.category}
          onChange={(event) => {
            setFilter("category", event.target.value)
            setFilter("page", "1")
          }}
          className={adminInputClass}
          aria-label="Category filter"
        >
          <option>All Categories</option>
          {categories.map((category) => (
            <option key={category}>{category}</option>
          ))}
        </select>
        <select
          value={filters.manager}
          onChange={(event) => {
            setFilter("manager", event.target.value)
            setFilter("page", "1")
          }}
          className={adminInputClass}
          aria-label="Manager filter"
        >
          <option value="all">All Catering Managers</option>
          {managers.map(([email, name]) => (
            <option key={email} value={email}>
              {name}
            </option>
          ))}
        </select>
        <select
          value={filters.sort}
          onChange={(event) => {
            setFilter("sort", event.target.value)
            setFilter("page", "1")
          }}
          className={adminInputClass}
          aria-label="Sort packages"
        >
          <option value="featured">Sort: Featured Order</option>
          <option value="newest">Sort: Newest First</option>
          <option value="price-low">Sort: Price Low to High</option>
          <option value="price-high">Sort: Price High to Low</option>
        </select>
      </div>

      <AdminTable
        columns={[
          "Package",
          "Business",
          "Category",
          "Price / Person",
          "Min Guests",
          "Status",
          "Actions",
        ]}
        isEmpty={pageRows.length === 0}
        emptyTitle="No packages found"
        emptyDescription="Manager packages will appear here once they are created."
      >
        {pageRows.map((service) => (
          <tr key={service._id}>
            <td className="px-4 py-3">
              <div className="flex items-center gap-3">
                {service.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={service.imageUrl}
                    alt={service.serviceName}
                    className="h-12 w-16 shrink-0 rounded-lg object-cover"
                  />
                ) : (
                  <span className="flex h-12 w-16 shrink-0 items-center justify-center rounded-lg bg-[#F3EBDD] text-[#541C2C] dark:bg-white/5 dark:text-[#E5C77B]">
                    <UtensilsCrossed className="size-5" />
                  </span>
                )}
                <div className="min-w-0">
                  <p className="font-serif font-bold break-words">
                    {service.serviceName}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {service.menuItems?.length ?? 0} menu items
                  </p>
                </div>
              </div>
            </td>
            <td className="px-4 py-3 break-words">
              {service.managerBusinessName ||
                service.managerName ||
                service.managerEmail ||
                "—"}
            </td>
            <td className="px-4 py-3 font-medium text-[#8A6A1F] dark:text-[#E5C77B]">
              {service.category}
            </td>
            <td className="px-4 py-3 font-bold whitespace-nowrap text-[#541C2C] dark:text-[#E5C77B]">
              {formatMoney(service.pricePerPerson)}
            </td>
            <td className="px-4 py-3 whitespace-nowrap">
              {service.minGuests} guests
            </td>
            <td className="px-4 py-3">
              <StatusPill
                label={service.isAvailable ? "Published" : "Hidden"}
              />
            </td>
            <td className="px-4 py-3">
              <div className="flex items-center justify-end gap-2">
                <Link href={`/packages/${service._id}`}>
                  <RowButton>View</RowButton>
                </Link>
                <RowMenu
                  items={[
                    {
                      label: service.isAvailable
                        ? "Hide / Unpublish"
                        : "Publish Package",
                      disabled: busyId === service._id,
                      onClick: () => handleVisibility(service),
                    },
                  ]}
                />
              </div>
            </td>
          </tr>
        ))}
      </AdminTable>

      <AdminPagination
        page={safePage}
        pageSize={PAGE_SIZE}
        total={filtered.length}
        itemLabel="packages"
        onPageChange={(nextPage) => setFilter("page", String(nextPage))}
      />
    </div>
  )
}
