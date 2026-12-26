"use client"

import * as React from "react"
import Link from "next/link"
import {
  MoreHorizontal,
  Plus,
  Search,
  UtensilsCrossed,
} from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"
import { useToast } from "@/components/shared/toast"
import type { CateringPackage } from "@/lib/api-types"
import { deletePackage, getPackages } from "@/lib/services/packages-api"

const CATEGORIES = [
  "All Categories",
  "Wedding",
  "Corporate",
  "Family",
  "Birthday",
  "Outdoor",
] as const

function getMenuCount(pkg: CateringPackage): number {
  if (pkg.menuItems && pkg.menuItems.length > 0) {
    return pkg.menuItems.length
  }
  return pkg.menuHighlights.length
}

export function ManagerPackagesView() {
  const toast = useToast()

  const [packages, setPackages] = React.useState<CateringPackage[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [loadError, setLoadError] = React.useState<string | null>(null)

  const [search, setSearch] = React.useState("")
  const [selectedCategory, setSelectedCategory] =
    React.useState<string>("All Categories")
  const [openMenuId, setOpenMenuId] = React.useState<string | null>(null)
  const [deletingId, setDeletingId] = React.useState<string | null>(null)

  const loadPackages = React.useCallback(async () => {
    setIsLoading(true)
    setLoadError(null)
    try {
      const data = await getPackages()
      setPackages(data)
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Could not load your catering packages."
      setLoadError(message)
      setPackages([])
    } finally {
      setIsLoading(false)
    }
  }, [])

  React.useEffect(() => {
    void loadPackages()
  }, [loadPackages])

  // Close open "..." dropdown on outside click or Escape key
  React.useEffect(() => {
    if (!openMenuId) return

    function handleClickOutside(event: MouseEvent) {
      const target = event.target as HTMLElement | null
      if (!target?.closest("[data-package-menu]")) {
        setOpenMenuId(null)
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenMenuId(null)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [openMenuId])

  async function handleDelete(pkg: CateringPackage) {
    setOpenMenuId(null)
    const confirmed = window.confirm(
      `Delete "${pkg.name}"? This cannot be undone.`
    )
    if (!confirmed) return

    const previous = packages
    setDeletingId(pkg._id)
    setPackages((prev) => prev.filter((item) => item._id !== pkg._id))

    try {
      await deletePackage(pkg._id)
      toast.success(`"${pkg.name}" deleted.`)
    } catch (error) {
      setPackages(previous)
      const message =
        error instanceof Error ? error.message : "Failed to delete package."
      toast.error(message)
    } finally {
      setDeletingId(null)
    }
  }

  const filteredPackages = React.useMemo(() => {
    const query = search.trim().toLowerCase()
    return packages.filter((pkg) => {
      const matchesCategory =
        selectedCategory === "All Categories" ||
        pkg.category.toLowerCase() === selectedCategory.toLowerCase()
      const matchesSearch =
        !query ||
        pkg.name.toLowerCase().includes(query) ||
        pkg.category.toLowerCase().includes(query)
      return matchesCategory && matchesSearch
    })
  }, [packages, search, selectedCategory])

  const hasActiveFilters =
    search.trim().length > 0 || selectedCategory !== "All Categories"

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 pb-8">
      {/* Header Row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-widest text-[#C9A24B] uppercase">
            Catalog Management
          </p>
          <div className="mt-1 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
            <h1 className="font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              My Catering Packages
            </h1>
            <span className="text-sm text-muted-foreground">
              ({filteredPackages.length}{" "}
              {filteredPackages.length === 1 ? "package" : "packages"})
            </span>
          </div>
        </div>

        <Link
          href="/dashboard/manager/packages/create"
          className="inline-flex h-10 w-full shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#541C2C] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#6A2438] sm:w-auto dark:bg-[#7D2940] dark:hover:bg-[#93324D]"
        >
          <Plus aria-hidden="true" className="size-4" />
          Create Package
        </Link>
      </div>

      {/* Search & Category Filter Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-3 shadow-xs sm:flex-row sm:items-center sm:p-4">
        <div className="relative min-w-0 flex-1">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search your catering packages..."
            aria-label="Search your catering packages"
            className="h-10 w-full rounded-lg border border-input bg-background pr-3.5 pl-10 text-sm text-foreground placeholder:text-muted-foreground focus:border-[#C9A24B] focus:outline-none focus:ring-2 focus:ring-[#C9A24B]/20"
          />
        </div>

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          aria-label="Filter by category"
          className="h-10 w-full rounded-lg border border-input bg-background px-3.5 text-sm text-foreground focus:border-[#C9A24B] focus:outline-none focus:ring-2 focus:ring-[#C9A24B]/20 sm:w-52"
        >
          {CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>

      {/* Loading Skeleton (3-col desktop, 2-col tablet, 1-col phone) */}
      {isLoading && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="overflow-hidden rounded-2xl border border-border bg-card"
            >
              <div className="aspect-[16/10] animate-pulse bg-muted" />
              <div className="space-y-3 p-5">
                <div className="h-3 w-24 animate-pulse rounded bg-muted" />
                <div className="h-5 w-3/4 animate-pulse rounded bg-muted" />
                <div className="h-10 w-full animate-pulse rounded bg-muted" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty / Offline State */}
      {!isLoading && filteredPackages.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
          <span className="inline-flex size-12 items-center justify-center rounded-full bg-[#541C2C]/10 text-[#541C2C] dark:bg-[#C9A24B]/15 dark:text-[#D4B05E]">
            <UtensilsCrossed aria-hidden="true" className="size-5" />
          </span>

          <h2 className="mt-4 font-serif text-lg font-semibold text-foreground">
            {hasActiveFilters
              ? "No packages match your filter"
              : "No catering packages yet"}
          </h2>

          <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
            {hasActiveFilters
              ? "Try a different search keyword or switch back to All Categories."
              : loadError
                ? loadError
                : "Create your first catering package with fixed USD per-guest pricing ($12 / $20 / $32 / $45)."}
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={() => {
                  setSearch("")
                  setSelectedCategory("All Categories")
                }}
                className="inline-flex h-10 items-center rounded-lg border border-border bg-background px-4 text-sm font-semibold text-foreground transition-colors hover:border-[#C9A24B]"
              >
                Clear Filters
              </button>
            ) : (
              <>
                <Link
                  href="/dashboard/manager/packages/create"
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#541C2C] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#6A2438] dark:bg-[#7D2940] dark:hover:bg-[#93324D]"
                >
                  <Plus aria-hidden="true" className="size-4" />
                  Create Package
                </Link>
                {loadError && (
                  <button
                    type="button"
                    onClick={() => void loadPackages()}
                    className="inline-flex h-10 items-center rounded-lg border border-border bg-background px-4 text-sm font-semibold text-foreground transition-colors hover:border-[#C9A24B]"
                  >
                    Retry
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* Package Cards Grid: PC 3 / Tablet 2 / Phone 1 */}
      {!isLoading && filteredPackages.length > 0 && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredPackages.map((pkg) => {
            const status = pkg.status ?? "Available"
            const isPaused = status === "Paused"
            const menuCount = getMenuCount(pkg)
            const isMenuOpen = openMenuId === pkg._id

            return (
              <article
                key={pkg._id}
                className="flex flex-col rounded-2xl border border-border bg-card shadow-xs transition-shadow hover:shadow-sm"
              >
                {/* Cover Image */}
                <div className="aspect-[16/10] w-full overflow-hidden rounded-t-2xl bg-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={pkg.image}
                    alt={pkg.name}
                    className="h-full w-full object-cover"
                  />
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold tracking-wider text-[#C9A24B] uppercase">
                      {pkg.category}
                    </span>
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                        isPaused
                          ? "bg-muted text-muted-foreground"
                          : "bg-[#C9A24B]/15 text-[#8A6B22] dark:text-[#D4B05E]"
                      )}
                    >
                      {status}
                    </span>
                  </div>

                  <h2 className="mt-1.5 font-serif text-lg font-bold leading-snug text-foreground">
                    {pkg.name}
                  </h2>

                  <div className="my-3 border-t border-border" />

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-xs text-muted-foreground">
                        Price / person
                      </p>
                      <p className="mt-0.5 text-base font-bold text-foreground">
                        ${pkg.pricePerPerson}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Minimum</p>
                      <p className="mt-0.5 text-base font-semibold text-foreground">
                        {pkg.minGuests} guests
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <UtensilsCrossed
                      aria-hidden="true"
                      className="size-3.5 shrink-0 text-[#C9A24B]"
                    />
                    <span>
                      {menuCount} included{" "}
                      {menuCount === 1 ? "menu item" : "menu items"}
                    </span>
                  </div>

                  {/* Card Actions: View + "..." dropdown (closed by default) */}
                  <div className="mt-auto flex items-center gap-2 pt-4">
                    <Link
                      href={`/dashboard/manager/packages/${pkg._id}`}
                      className="inline-flex h-9 flex-1 items-center justify-center rounded-lg border border-border bg-background px-3 text-xs font-semibold text-foreground transition-colors hover:border-[#C9A24B] hover:text-[#541C2C] dark:hover:text-[#D4B05E]"
                    >
                      View
                    </Link>

                    <div className="relative" data-package-menu>
                      <button
                        type="button"
                        aria-label={`More actions for ${pkg.name}`}
                        aria-expanded={isMenuOpen}
                        disabled={deletingId === pkg._id}
                        onClick={() =>
                          setOpenMenuId(isMenuOpen ? null : pkg._id)
                        }
                        className="inline-flex size-9 items-center justify-center rounded-lg border border-border bg-background text-foreground transition-colors hover:border-[#C9A24B] disabled:opacity-50"
                      >
                        <MoreHorizontal aria-hidden="true" className="size-4" />
                      </button>

                      {isMenuOpen && (
                        <div className="absolute right-0 bottom-11 z-20 w-36 rounded-xl border border-border bg-popover p-1.5 shadow-lg">
                          <Link
                            href={`/dashboard/manager/packages/${pkg._id}`}
                            onClick={() => setOpenMenuId(null)}
                            className="flex w-full items-center rounded-lg px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                          >
                            Edit
                          </Link>
                          <button
                            type="button"
                            onClick={() => void handleDelete(pkg)}
                            className="flex w-full items-center rounded-lg px-3 py-2 text-left text-xs font-medium text-red-600 transition-colors hover:bg-red-50 dark:hover:bg-red-950/40"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
