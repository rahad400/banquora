"use client"

import * as React from "react"
import Link from "next/link"
import { Search, Users } from "lucide-react"
import type { CateringService } from "@/lib/api-types"
import { getServices } from "@/lib/services/services-api"

const CATEGORIES = ["All", "Wedding", "Corporate", "Family", "Birthday", "Outdoor"]
type SortOption = "newest" | "price-low" | "price-high" | "guests-low"

// Public catering services: real server data, search/filter/sort ekhane hoy.
export function ServicesExplorer() {
  const [services, setServices] = React.useState<CateringService[]>([])
  const [search, setSearch] = React.useState("")
  const [category, setCategory] = React.useState("All")
  const [maxPrice, setMaxPrice] = React.useState(50)
  const [sort, setSort] = React.useState<SortOption>("newest")
  const [isLoading, setIsLoading] = React.useState(true)
  const [error, setError] = React.useState("")

  React.useEffect(() => {
    let isCurrent = true

    async function loadServices() {
      setIsLoading(true)
      setError("")
      try {
        // Search/category/price server-e pathai, server filter kore dey.
        const data = await getServices({
          search: search.trim() || undefined,
          category: category === "All" ? undefined : category,
          minPrice: 10,
          maxPrice,
        })
        if (isCurrent) setServices(data.filter((item) => item.isAvailable))
      } catch (loadError) {
        if (isCurrent) {
          setServices([])
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Catering services could not be loaded. Please try again."
          )
        }
      } finally {
        if (isCurrent) setIsLoading(false)
      }
    }

    // Type korar somoy prottek letter-e request na pathiye ektu wait kori.
    const timer = window.setTimeout(loadServices, 350)
    return () => {
      isCurrent = false
      window.clearTimeout(timer)
    }
  }, [search, category, maxPrice])

  const visibleServices = React.useMemo(() => {
    const sorted = [...services]
    if (sort === "price-low") sorted.sort((a, b) => a.pricePerPerson - b.pricePerPerson)
    if (sort === "price-high") sorted.sort((a, b) => b.pricePerPerson - a.pricePerPerson)
    if (sort === "guests-low") sorted.sort((a, b) => a.minGuests - b.minGuests)
    if (sort === "newest") {
      sorted.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
    }
    return sorted
  }, [services, sort])

  const inputClass =
    "h-11 w-full rounded-lg border border-border bg-card px-3 text-sm text-foreground outline-none focus:border-[#C8A46A] focus:ring-2 focus:ring-[#C8A46A]/30"

  return (
    <section className="w-full bg-background py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold tracking-widest text-[#C8A46A] uppercase">
            Premium Catering
          </p>
          <h1 className="mt-2 font-serif text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            Catering Services
          </h1>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            Explore real catering packages from BANQUORA partners, with transparent
            per-person pricing and payment only after your event is completed.
          </p>
        </div>

        <div className="mt-10 grid gap-3 rounded-2xl border border-border bg-card p-4 shadow-xs sm:grid-cols-2 lg:grid-cols-4">
          <label className="relative block">
            <span className="sr-only">Search catering services</span>
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search wedding, corporate..."
              className={`${inputClass} pl-10`}
            />
          </label>

          <label>
            <span className="sr-only">Category</span>
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className={inputClass}
            >
              {CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {item === "All" ? "All categories" : item}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span className="sr-only">Maximum price per person</span>
            <select
              value={maxPrice}
              onChange={(event) => setMaxPrice(Number(event.target.value))}
              className={inputClass}
            >
              <option value={50}>Up to $50 / person</option>
              <option value={45}>Up to $45 / person</option>
              <option value={32}>Up to $32 / person</option>
              <option value={20}>Up to $20 / person</option>
              <option value={12}>Up to $12 / person</option>
            </select>
          </label>

          <label>
            <span className="sr-only">Sort services</span>
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value as SortOption)}
              className={inputClass}
            >
              <option value="newest">Newest first</option>
              <option value="price-low">Price: low to high</option>
              <option value="price-high">Price: high to low</option>
              <option value="guests-low">Minimum guests: low first</option>
            </select>
          </label>
        </div>

        {isLoading ? (
          <p className="py-16 text-center text-sm text-muted-foreground">
            Loading catering services...
          </p>
        ) : error ? (
          <div className="mt-10 rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-center">
            <h2 className="font-serif text-2xl font-bold text-foreground">
              Services could not be loaded
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">{error}</p>
          </div>
        ) : visibleServices.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-border bg-card p-10 text-center">
            <h2 className="font-serif text-2xl font-bold text-foreground">
              No catering packages found
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Try another search, category, or price range.
            </p>
          </div>
        ) : (
          <>
            <p className="mt-8 text-sm text-muted-foreground">
              {visibleServices.length}{" "}
              {visibleServices.length === 1 ? "package" : "packages"} available
            </p>
            <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {visibleServices.map((service) => (
                <article
                  key={service._id}
                  className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition hover:-translate-y-1 hover:shadow-md"
                >
                  {service.imageUrl ? (
                    // Manager-uploaded photo URL server theke ashe.
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={service.imageUrl}
                      alt={service.serviceName}
                      className="aspect-[16/10] w-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex aspect-[16/10] items-center justify-center bg-[#541C2C] px-6 text-center font-serif text-2xl font-bold text-[#FAF5ED]">
                      {service.serviceName}
                    </div>
                  )}

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between gap-3">
                      <span className="rounded-full bg-[#541C2C]/10 px-3 py-1 text-xs font-semibold text-[#541C2C] dark:bg-[#C8A46A]/15 dark:text-[#E5C77B]">
                        {service.category}
                      </span>
                      <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                        Available
                      </span>
                    </div>

                    <h2 className="mt-4 font-serif text-2xl font-bold text-foreground">
                      {service.serviceName}
                    </h2>
                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                      {service.description}
                    </p>

                    <div className="mt-5 flex items-end justify-between gap-4 border-t border-border pt-4">
                      <div>
                        <p className="text-2xl font-bold text-foreground">
                          ${service.pricePerPerson}
                        </p>
                        <p className="text-xs text-muted-foreground">per person</p>
                      </div>
                      <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                        <Users className="size-4" />
                        Min {service.minGuests} guests
                      </p>
                    </div>

                    <Link
                      href={`/services/${service._id}`}
                      className="mt-5 inline-flex h-11 items-center justify-center rounded-lg bg-[#541C2C] px-4 text-sm font-semibold text-[#FAF5ED] transition hover:bg-[#6B2438]"
                    >
                      View Details
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  )
}
