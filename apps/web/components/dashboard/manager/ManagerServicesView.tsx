"use client"

import * as React from "react"
import Link from "next/link"
import {
  MoreHorizontal,
  Plus,
  Search,
  Trash2,
  UtensilsCrossed,
} from "lucide-react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@workspace/ui/components/alert-dialog"
import { cn } from "@workspace/ui/lib/utils"
import { useToast } from "@/components/shared/toast"
import type { CateringService } from "@/lib/api-types"
import { deleteService, getServices } from "@/lib/services/services-api"

const CATEGORIES = [
  "All Categories",
  "Wedding",
  "Corporate",
  "Family",
  "Birthday",
  "Outdoor",
] as const

function getMenuCount(pkg: CateringService): number {
  if (pkg.menuItems && pkg.menuItems.length > 0) {
    return pkg.menuItems.length
  }
  return pkg.menuHighlights.length
}

export function ManagerServicesView() {
  const toast = useToast()

  const [packages, setPackages] = React.useState<CateringService[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [loadError, setLoadError] = React.useState<string | null>(null)

  const [search, setSearch] = React.useState("")
  const [selectedCategory, setSelectedCategory] =
    React.useState<string>("All Categories")
  const [openMenuId, setOpenMenuId] = React.useState<string | null>(null)
  const [deletingId, setDeletingId] = React.useState<string | null>(null)
  const [packageToDelete, setPackageToDelete] =
    React.useState<CateringService | null>(null)

  const loadPackages = React.useCallback(async () => {
    setIsLoading(true)
    setLoadError(null)
    try {
      const data = await getServices()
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

  async function handleDelete(pkg: CateringService) {
    setOpenMenuId(null)
    setPackageToDelete(null)

    const previous = packages
    setDeletingId(pkg._id)
    setPackages((prev) => prev.filter((item) => item._id !== pkg._id))

    try {
      await deleteService(pkg._id)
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
          href="/dashboard/manager/services/create"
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

      {/* Loading Skeleton: 1-column list rows */}
      {isLoading && (
        <div className="space-y-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4"
            >
              <div className="size-14 shrink-0 animate-pulse rounded-xl bg-muted" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-1/3 animate-pulse rounded bg-muted" />
                <div className="h-3 w-1/4 animate-pulse rounded bg-muted" />
              </div>
              <div className="h-9 w-24 animate-pulse rounded-lg bg-muted" />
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
                  href="/dashboard/manager/services/create"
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

      {/* My Services: 1-column list rows (manager scan + actions easy) */}
      {!isLoading && filteredPackages.length > 0 && (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-xs">
          <div className="min-w-[800px] divide-y divide-border">
            {filteredPackages.map((pkg) => {
              const status = pkg.status ?? "Available"
              const isPaused = status === "Paused"
              const menuCount = getMenuCount(pkg)
              const isMenuOpen = openMenuId === pkg._id
              const initials = pkg.name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase()

              return (
                <article key={pkg._id} className="flex items-center gap-4 px-4 py-3.5 transition-colors hover:bg-[#FAF5ED] dark:hover:bg-white/5 sm:px-5">
                  {/* Photo thumb, initials fallback */}
                  {pkg.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={pkg.image} alt={pkg.name} className="size-14 shrink-0 rounded-xl object-cover" />
                  ) : (
                    <span className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-[#541C2C]/10 font-serif text-base font-bold text-[#541C2C] dark:bg-[#C9A24B]/15 dark:text-[#D4B05E]">{initials}</span>
                  )}

                  {/* Name + category */}
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate font-serif text-base font-bold text-foreground">{pkg.name}</h2>
                    <p className="text-xs text-muted-foreground">{pkg.category} · {menuCount} {menuCount === 1 ? "menu item" : "menu items"}</p>
                  </div>

                  {/* Guests */}
                  <div className="w-24 shrink-0">
                    <p className="text-sm font-semibold text-foreground">{pkg.minGuests}+ guests</p>
                    <p className="text-xs text-muted-foreground">minimum</p>
                  </div>

                  {/* Price */}
                  <div className="w-24 shrink-0 text-right">
                    <p className="text-base font-bold text-foreground">${pkg.pricePerPerson}</p>
                    <p className="text-xs text-muted-foreground">per person</p>
                  </div>

                  {/* Status */}
                  <span className={cn("inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-[11px] font-semibold", isPaused ? "bg-muted text-muted-foreground" : "bg-[#C9A24B]/15 text-[#8A6B22] dark:text-[#D4B05E]")}>{status}</span>

                  {/* Actions: View + Edit visible, Delete in ... dropdown */}
                  <div className="flex shrink-0 items-center gap-2">
                    <Link href={`/services/${pkg._id}`} className="inline-flex h-9 items-center justify-center rounded-lg border border-[#541C2C]/30 bg-background px-4 text-xs font-semibold text-[#541C2C] transition-colors hover:border-[#C9A24B] hover:bg-[#FAF5ED] dark:border-[#C9A24B]/40 dark:text-[#D4B05E] dark:hover:bg-white/5">View</Link>
                    <Link href={`/dashboard/manager/services/${pkg._id}`} className="inline-flex h-9 items-center justify-center rounded-lg bg-[#541C2C] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#6A2438] dark:bg-[#7D2940] dark:hover:bg-[#93324D]">Edit</Link>
                    <div className="relative" data-package-menu>
                      <button type="button" aria-label={`More actions for ${pkg.name}`} aria-expanded={isMenuOpen} disabled={deletingId === pkg._id} onClick={() => setOpenMenuId(isMenuOpen ? null : pkg._id)} className="inline-flex size-9 items-center justify-center rounded-lg border border-border bg-background text-foreground transition-colors hover:border-[#C9A24B] disabled:opacity-50">
                        <MoreHorizontal aria-hidden="true" className="size-4" />
                      </button>
                      {isMenuOpen && (
                        <div className="absolute right-0 top-11 z-20 w-36 rounded-xl border border-border bg-popover p-1.5 shadow-lg">
                          <button type="button" onClick={() => { setOpenMenuId(null); setPackageToDelete(pkg) }} className="flex w-full items-center rounded-lg px-3 py-2 text-left text-xs font-medium text-red-600 transition-colors hover:bg-red-50 dark:hover:bg-red-950/40">Delete</button>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      )}

      {/* Delete confirm: shadcn AlertDialog */}
      <AlertDialog
        open={packageToDelete !== null}
        onOpenChange={(open) => {
          if (!open && !deletingId) setPackageToDelete(null)
        }}
      >
        <AlertDialogContent className="border-[#541C2C]/15 bg-[#FAF5ED] dark:border-white/10 dark:bg-popover">
          <AlertDialogHeader>
            <AlertDialogMedia>
              <Trash2 aria-hidden="true" />
            </AlertDialogMedia>
            <AlertDialogTitle className="font-serif">
              Delete this package?
            </AlertDialogTitle>
            <AlertDialogDescription>
              {packageToDelete
                ? `"${packageToDelete.name}" will be permanently deleted. This cannot be undone.`
                : "This cannot be undone."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deletingId !== null}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={!packageToDelete || deletingId !== null}
              onClick={() => {
                if (packageToDelete) void handleDelete(packageToDelete)
              }}
              className="bg-red-600 text-white hover:bg-red-700"
            >
              {deletingId ? "Deleting..." : "Delete Package"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
