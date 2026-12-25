"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, Search, Users } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"
import { Reveal } from "@/components/motion/Reveal"
import {
  PACKAGE_CATEGORIES,
  PACKAGES,
  type CateringPackage,
  type PackageCategory,
} from "@/lib/packages"

type CategoryFilter = "All" | PackageCategory
type SortOption = "recommended" | "price-low" | "price-high" | "min-guests"

const CATEGORY_FILTERS: CategoryFilter[] = ["All", ...PACKAGE_CATEGORIES]

function formatUsd(amount: number): string {
  return `$${amount.toLocaleString("en-US")}`
}

export function PackagesExplorer() {
  const [search, setSearch] = React.useState("")
  const [category, setCategory] = React.useState<CategoryFilter>("All")
  const [minPrice, setMinPrice] = React.useState(10)
  const [maxPrice, setMaxPrice] = React.useState(50)
  const [sort, setSort] = React.useState<SortOption>("recommended")

  const visiblePackages: CateringPackage[] = React.useMemo(() => {
    const query = search.trim().toLowerCase()

    const filtered = PACKAGES.filter((item) => {
      const matchesSearch =
        query.length === 0 ||
        item.name.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        item.shortDescription.toLowerCase().includes(query)
      const matchesCategory = category === "All" || item.category === category
      const matchesPrice =
        item.pricePerPerson >= minPrice && item.pricePerPerson <= maxPrice

      return matchesSearch && matchesCategory && matchesPrice
    })

    if (sort === "price-low") {
      return [...filtered].sort(
        (a, b) => a.pricePerPerson - b.pricePerPerson
      )
    }
    if (sort === "price-high") {
      return [...filtered].sort(
        (a, b) => b.pricePerPerson - a.pricePerPerson
      )
    }
    if (sort === "min-guests") {
      return [...filtered].sort((a, b) => a.minGuests - b.minGuests)
    }
    return filtered
  }, [search, category, minPrice, maxPrice, sort])

  function clearFilters() {
    setSearch("")
    setCategory("All")
    setMinPrice(10)
    setMaxPrice(50)
    setSort("recommended")
  }

  const inputClassName =
    "h-11 w-full rounded-lg border border-input bg-card px-3.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-[#C9A24B] focus:outline-none focus:ring-2 focus:ring-[#C9A24B]/25"

  return (
    <div>
      <Reveal y={48} duration={0.7}>
      <div className="rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-5">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_auto_auto_auto] md:items-end">
          <div>
            <label
              htmlFor="package-search"
              className="mb-1.5 block text-xs font-semibold text-foreground"
            >
              Search packages
            </label>
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <input
                id="package-search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by name or occasion"
                className={cn(inputClassName, "pl-10")}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="package-min-price"
                className="mb-1.5 block text-xs font-semibold text-foreground"
              >
                Min $ / person
              </label>
              <input
                id="package-min-price"
                type="number"
                min={0}
                max={100}
                value={minPrice}
                onChange={(event) =>
                  setMinPrice(Number(event.target.value) || 0)
                }
                className={cn(inputClassName, "md:w-28")}
              />
            </div>
            <div>
              <label
                htmlFor="package-max-price"
                className="mb-1.5 block text-xs font-semibold text-foreground"
              >
                Max $ / person
              </label>
              <input
                id="package-max-price"
                type="number"
                min={0}
                max={100}
                value={maxPrice}
                onChange={(event) =>
                  setMaxPrice(Number(event.target.value) || 0)
                }
                className={cn(inputClassName, "md:w-28")}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="package-sort"
              className="mb-1.5 block text-xs font-semibold text-foreground"
            >
              Sort by
            </label>
            <select
              id="package-sort"
              value={sort}
              onChange={(event) => setSort(event.target.value as SortOption)}
              className={cn(inputClassName, "md:w-48")}
            >
              <option value="recommended">Recommended</option>
              <option value="price-low">Price: low to high</option>
              <option value="price-high">Price: high to low</option>
              <option value="min-guests">Minimum guests</option>
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {CATEGORY_FILTERS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              aria-pressed={category === item}
              className={cn(
                "min-h-11 rounded-full border px-4 text-sm font-semibold transition-colors duration-150 sm:min-h-9",
                category === item
                  ? "border-[#541C2C] bg-[#541C2C] text-white dark:border-[#7D2940] dark:bg-[#7D2940] dark:text-[#FAF5ED]"
                  : "border-border bg-background text-foreground hover:border-[#C9A24B]/60 hover:bg-secondary/60"
              )}
            >
              {item}
            </button>
          ))}
        </div>
      </div>
      </Reveal>

      <p className="mt-6 text-sm text-muted-foreground" role="status">
        {visiblePackages.length}{" "}
        {visiblePackages.length === 1 ? "package" : "packages"} found
      </p>

      {visiblePackages.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
          <h2 className="font-serif text-2xl font-bold text-foreground">
            No packages match your filters
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
            Try a different occasion or widen the per-person price range.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-6 inline-flex min-h-11 items-center rounded-lg bg-[#541C2C] px-6 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#421522] dark:bg-[#7D2940] dark:text-[#FAF5ED] dark:hover:bg-[#91314B]"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visiblePackages.map((item, index) => (
            <Reveal
              key={item.id}
              delay={Math.min(index, 5) * 0.08}
              y={36}
              className="h-full"
            >
              <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition-all duration-300 hover:-translate-y-1.5 hover:border-[#C9A24B]/50 hover:shadow-md">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image
                    src={item.image}
                    alt={`${item.name} catering spread`}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute top-3 left-3 rounded-full bg-[#35121E]/85 px-3 py-1 text-[11px] font-semibold tracking-wide text-[#FAF5ED] uppercase backdrop-blur-xs">
                    {item.category}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <h2 className="font-serif text-xl font-bold leading-snug text-foreground">
                    {item.name}
                  </h2>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                    {item.shortDescription}
                  </p>

                  <p className="mt-4 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                    <Users aria-hidden="true" className="size-3.5" />
                    {item.minGuests}–{item.maxGuests} guests
                  </p>

                  <div className="mt-3 flex items-end justify-between gap-3 border-t border-border pt-4">
                    <div>
                      <p className="text-lg font-bold text-[#541C2C] dark:text-[#D4B05E]">
                        {formatUsd(item.pricePerPerson)}
                        <span className="text-xs font-medium text-muted-foreground">
                          {" "}
                          / person
                        </span>
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {formatUsd(item.pricePerPerson * item.minGuests)} for{" "}
                        {item.minGuests} guests
                      </p>
                    </div>
                    <Link
                      href={`/packages/${item.id}`}
                      className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-lg bg-[#541C2C] px-4 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#421522] dark:bg-[#7D2940] dark:text-[#FAF5ED] dark:hover:bg-[#91314B]"
                    >
                      View Details
                      <ArrowRight aria-hidden="true" className="size-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      )}
    </div>
  )
}
