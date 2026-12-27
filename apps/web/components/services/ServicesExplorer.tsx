"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { Check, ChevronLeft, ChevronRight, RotateCcw, Search, SearchX, SlidersHorizontal, Users } from "lucide-react"
import type { CateringService } from "@/lib/api-types"
import { getServices } from "@/lib/services/services-api"

const CATEGORIES = ["Wedding", "Corporate", "Birthday", "Outdoor", "Family"]
const PRICE_CHIPS = [
  { label: "Under $15", min: 10, max: 15 },
  { label: "$15-$25", min: 15, max: 25 },
  { label: "$25-$35", min: 25, max: 35 },
  { label: "$35+", min: 35, max: 50 },
]
const PAGE_SIZE = 10
type SortOption = "newest" | "price-low" | "price-high" | "guests-low"

// Public catering services: real server data, reference layout, easy filter logic.
export function ServicesExplorer() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  // Step 0: URL query theke filter pori, tai details theke back asle reset hoy na.
  const [services, setServices] = React.useState<CateringService[]>([])
  const [search, setSearch] = React.useState(() => searchParams.get("search") ?? "")
  const [selectedCategories, setSelectedCategories] = React.useState<string[]>(() =>
    (searchParams.get("category") ?? "").split(",").filter((item) => CATEGORIES.includes(item)),
  )
  const [minPrice, setMinPrice] = React.useState(() => {
    const value = Number(searchParams.get("minPrice"))
    return value >= 10 && value <= 50 ? value : 10
  })
  const [maxPrice, setMaxPrice] = React.useState(() => {
    const value = Number(searchParams.get("maxPrice"))
    return value >= 10 && value <= 50 ? value : 50
  })
  const [sort, setSort] = React.useState<SortOption>(() => {
    const value = searchParams.get("sort")
    return value === "price-low" || value === "price-high" || value === "guests-low" ? value : "newest"
  })
  const [page, setPage] = React.useState(() => {
    const value = Number(searchParams.get("page"))
    return value > 1 ? Math.floor(value) : 1
  })
  const [filtersOpen, setFiltersOpen] = React.useState(false)
  const [isLoading, setIsLoading] = React.useState(true)
  const [error, setError] = React.useState("")

  // Step 1: server theke sob available package ekbar ani.
  React.useEffect(() => {
    let isCurrent = true
    async function loadServices() {
      setIsLoading(true)
      setError("")
      try {
        const data = await getServices({ minPrice: 10, maxPrice: 50 })
        if (isCurrent) setServices(data.filter((item) => item.isAvailable))
      } catch (loadError) {
        if (isCurrent) {
          setServices([])
          setError(loadError instanceof Error ? loadError.message : "Catering services could not be loaded. Please try again.")
        }
      } finally {
        if (isCurrent) setIsLoading(false)
      }
    }
    loadServices()
    return () => { isCurrent = false }
  }, [])

  // Filter change hole URL replace kori (scroll hobe na, history-te notun entry-o na).
  // Shudhu Reset Filters click korlei query clear hobe.
  React.useEffect(() => {
    const params = new URLSearchParams()
    if (search.trim()) params.set("search", search.trim())
    if (selectedCategories.length > 0) params.set("category", selectedCategories.join(","))
    if (minPrice !== 10) params.set("minPrice", String(minPrice))
    if (maxPrice !== 50) params.set("maxPrice", String(maxPrice))
    if (sort !== "newest") params.set("sort", sort)
    if (page > 1) params.set("page", String(page))

    const nextQuery = params.toString()
    if (nextQuery !== searchParams.toString()) {
      router.replace(nextQuery ? `${pathname}?${nextQuery}` : pathname, { scroll: false })
    }
  }, [search, selectedCategories, minPrice, maxPrice, sort, page, pathname, router, searchParams])

  // Step 2: search, multi-category, price range client-e filter kori.
  const visibleServices = React.useMemo(() => {
    const text = search.trim().toLowerCase()
    const filtered = services.filter((service) => {
      const matchesSearch = !text || `${service.serviceName} ${service.category} ${service.description}`.toLowerCase().includes(text)
      // No category checked means show every category.
      const matchesCategory = selectedCategories.length === 0 || selectedCategories.includes(service.category)
      const matchesPrice = service.pricePerPerson >= minPrice && service.pricePerPerson <= maxPrice
      return matchesSearch && matchesCategory && matchesPrice
    })
    const sorted = [...filtered]
    if (sort === "price-low") sorted.sort((a, b) => a.pricePerPerson - b.pricePerPerson)
    if (sort === "price-high") sorted.sort((a, b) => b.pricePerPerson - a.pricePerPerson)
    if (sort === "guests-low") sorted.sort((a, b) => a.minGuests - b.minGuests)
    if (sort === "newest") sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    return sorted
  }, [services, search, selectedCategories, minPrice, maxPrice, sort])

  const totalPages = Math.max(1, Math.ceil(visibleServices.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const pageServices = visibleServices.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  function resetPage() { setPage(1) }
  function toggleCategory(category: string) {
    setSelectedCategories((current) => current.includes(category) ? current.filter((item) => item !== category) : [...current, category])
    resetPage()
  }
  function resetFilters() {
    setSearch(""); setSelectedCategories([]); setMinPrice(10); setMaxPrice(50); setSort("newest"); resetPage()
  }

  const filterCard = (
    <aside className="rounded-2xl border border-[#E7DCC8] bg-white p-5 shadow-xs dark:border-border dark:bg-card">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-foreground">Filters</h2>
        <button type="button" onClick={resetFilters} className="text-xs font-semibold text-[#541C2C] hover:underline dark:text-[#E5C77B]">Reset Filters</button>
      </div>
      <div className="mt-5 border-t border-border pt-5">
        <p className="text-xs font-bold tracking-widest text-[#9A7B4F] uppercase">Category</p>
        <div className="mt-3 space-y-2.5">
          {CATEGORIES.map((category) => {
            const checked = selectedCategories.includes(category)
            return (
              <label key={category} className="flex cursor-pointer items-center gap-2.5 text-sm text-foreground">
                <input type="checkbox" checked={checked} onChange={() => toggleCategory(category)} className="peer sr-only" />
                <span className={`flex size-5 items-center justify-center rounded-full border ${checked ? "border-[#541C2C] bg-[#541C2C] text-white" : "border-border bg-background text-transparent"}`}><Check className="size-3.5" /></span>
                {category}
              </label>
            )
          })}
        </div>
      </div>
      <div className="mt-6 border-t border-border pt-5">
        <p className="text-xs font-bold tracking-widest text-[#9A7B4F] uppercase">Price per person (USD)</p>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <label className="text-xs text-muted-foreground">Min ($)
            <input type="number" min={10} max={50} value={minPrice} onChange={(e) => { setMinPrice(Math.min(50, Math.max(10, Number(e.target.value) || 10))); resetPage() }} className="mt-1 h-10 w-full rounded-lg border border-border bg-[#FAF5ED] px-3 text-sm text-foreground outline-none focus:border-[#C8A46A] dark:bg-background" />
          </label>
          <label className="text-xs text-muted-foreground">Max ($)
            <input type="number" min={10} max={50} value={maxPrice} onChange={(e) => { setMaxPrice(Math.min(50, Math.max(10, Number(e.target.value) || 50))); resetPage() }} className="mt-1 h-10 w-full rounded-lg border border-border bg-[#FAF5ED] px-3 text-sm text-foreground outline-none focus:border-[#C8A46A] dark:bg-background" />
          </label>
        </div>
        <input aria-label="Maximum price per person" type="range" min={10} max={50} value={maxPrice} onChange={(e) => { setMaxPrice(Number(e.target.value)); resetPage() }} className="mt-4 w-full accent-[#541C2C]" />
        <div className="flex justify-between text-xs text-muted-foreground"><span>$10</span><span>$50+</span></div>
        <div className="mt-4 flex flex-wrap gap-2">
          {PRICE_CHIPS.map((chip) => (
            <button key={chip.label} type="button" onClick={() => { setMinPrice(chip.min); setMaxPrice(chip.max); resetPage() }} className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${minPrice === chip.min && maxPrice === chip.max ? "border-[#541C2C] bg-[#541C2C] text-white" : "border-border bg-[#FAF5ED] text-foreground hover:border-[#C8A46A] dark:bg-background"}`}>{chip.label}</button>
          ))}
        </div>
      </div>
    </aside>
  )

  return (
    <section className="w-full bg-[#F7F0E4] dark:bg-background">
      <div className="border-b border-[#E7DCC8] dark:border-border">
        <div className="mx-auto w-full max-w-[1800px] px-4 py-10 sm:px-6 sm:py-14 lg:px-10 xl:px-12">
          <p className="text-xs font-bold tracking-[0.2em] text-[#9A7B4F] uppercase">All Menus &amp; Packages</p>
          <h1 className="mt-2 font-serif text-4xl font-bold tracking-tight text-[#2B2118] dark:text-foreground sm:text-5xl">Curated Catering Packages</h1>
          <p className="mt-2 text-sm text-muted-foreground">Showing {visibleServices.length} of {services.length} packages</p>
        </div>
      </div>

      <div className="mx-auto grid w-full max-w-[1800px] items-start gap-6 px-4 py-8 sm:px-6 lg:min-h-[calc(100vh-6rem)] lg:grid-cols-[300px_minmax(0,1fr)] lg:px-10 lg:py-12 xl:px-12">
        <div className="hidden lg:sticky lg:top-24 lg:block lg:max-h-[calc(100vh-7rem)] lg:self-start lg:overflow-y-auto">{filterCard}</div>
        <div className="min-w-0">
          <button type="button" onClick={() => setFiltersOpen((open) => !open)} className="mb-4 inline-flex h-11 items-center gap-2 rounded-lg border border-border bg-white px-4 text-sm font-semibold text-foreground dark:bg-card lg:hidden">
            <SlidersHorizontal className="size-4" /> Filters
          </button>
          {filtersOpen && <div className="mb-4 lg:hidden">{filterCard}</div>}

          <div className="rounded-2xl border border-[#E7DCC8] bg-white p-4 shadow-xs dark:border-border dark:bg-card">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <label className="relative block flex-1">
                <span className="sr-only">Search by package name</span>
                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <input value={search} onChange={(e) => { setSearch(e.target.value); resetPage() }} placeholder="Search by package name..." className="h-11 w-full rounded-lg border border-border bg-[#FAF5ED] pr-3 pl-10 text-sm text-foreground outline-none focus:border-[#C8A46A] focus:ring-2 focus:ring-[#C8A46A]/30 dark:bg-background" />
              </label>
              <label className="flex items-center gap-2 text-sm text-muted-foreground">Sort by
                <select value={sort} onChange={(e) => { setSort(e.target.value as SortOption); resetPage() }} className="h-11 rounded-lg border border-border bg-white px-3 text-sm text-foreground outline-none focus:border-[#C8A46A] dark:bg-background">
                  <option value="newest">Newest</option>
                  <option value="price-low">Price: low to high</option>
                  <option value="price-high">Price: high to low</option>
                  <option value="guests-low">Minimum guests</option>
                </select>
              </label>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">{selectedCategories.length === 0 ? "All categories" : selectedCategories.join(", ")} • ${minPrice} – ${maxPrice} / person</p>
          </div>

          {isLoading ? (
            <p className="py-16 text-center text-sm text-muted-foreground">Loading catering services...</p>
          ) : error ? (
            <div className="mt-6 rounded-2xl border border-destructive/30 bg-white p-6 text-center dark:bg-card"><h2 className="font-serif text-2xl font-bold">Services could not be loaded</h2><p className="mt-2 text-sm text-muted-foreground">{error}</p></div>
          ) : visibleServices.length === 0 ? (
            <div className="mt-6 flex flex-col items-center rounded-3xl border border-[#E7DCC8] bg-gradient-to-b from-white to-[#FAF5ED] px-6 py-14 text-center shadow-[0_18px_45px_-24px_rgba(84,28,44,0.35)] dark:border-border dark:from-card dark:to-card">
              <span className="flex size-16 items-center justify-center rounded-full border border-[#C8A46A]/60 bg-[#FAF5ED] text-[#9A7B4F] shadow-[inset_0_0_0_6px_rgba(200,164,106,0.12)] dark:bg-background">
                <SearchX className="size-7" aria-hidden="true" />
              </span>
              <h2 className="mt-6 font-serif text-3xl font-bold text-[#35121E] dark:text-foreground">No catering packages found</h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">No package matches your current search and filters. Try a different keyword, category, or a wider price range.</p>
              <button type="button" onClick={resetFilters} className="mt-7 inline-flex h-11 items-center gap-2 rounded-full bg-[#541C2C] px-6 text-sm font-semibold text-[#FAF5ED] shadow-sm transition hover:bg-[#6B2438] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8A46A]">
                <RotateCcw className="size-4" aria-hidden="true" /> Reset Filters
              </button>
            </div>
          ) : (
            <>
              <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
                {pageServices.map((service) => (
                  <article key={service._id} className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#E7DCC8] bg-white shadow-xs transition hover:-translate-y-1 hover:shadow-md dark:border-border dark:bg-card">
                    {service.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={service.imageUrl} alt={service.serviceName} className="aspect-[16/10] w-full object-cover" loading="lazy" />
                    ) : (
                      <div className="flex aspect-[16/10] items-center justify-center bg-[#541C2C] px-6 text-center font-serif text-2xl font-bold text-[#FAF5ED]">{service.serviceName}</div>
                    )}
                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-center justify-between gap-3">
                        <span className="rounded-full bg-[#F3E3C3] px-3 py-1 text-xs font-semibold text-[#7A5A2E]">{service.category}</span>
                        <span className="flex items-center gap-1 text-xs text-muted-foreground"><Users className="size-3.5" /> Min. {service.minGuests} guests</span>
                      </div>
                      <h2 className="mt-4 font-serif text-2xl leading-tight font-bold text-foreground">{service.serviceName}</h2>
                      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">{service.description}</p>
                      <div className="mt-auto border-t border-border pt-4">
                        <p className="text-xl font-bold text-[#541C2C] dark:text-[#E5C77B]">${service.pricePerPerson} <span className="text-sm font-normal text-muted-foreground">/ person</span></p>
                        <Link href={`/packages/${service._id}`} className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-lg bg-[#541C2C] px-4 text-sm font-semibold text-[#FAF5ED] transition hover:bg-[#6B2438]">View Details</Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              {totalPages > 1 && (
                <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#E7DCC8] pt-5 dark:border-border">
                  <p className="text-sm text-muted-foreground">Page {currentPage} of {totalPages}</p>
                  <div className="flex items-center gap-2">
                    <button type="button" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)} className="inline-flex h-10 items-center gap-1 rounded-lg border border-border bg-white px-3 text-sm font-medium disabled:opacity-40 dark:bg-card"><ChevronLeft className="size-4" /> Previous</button>
                    {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNumber) => (
                      <button key={pageNumber} type="button" onClick={() => setPage(pageNumber)} className={`size-10 rounded-lg border text-sm font-semibold ${pageNumber === currentPage ? "border-[#541C2C] bg-[#541C2C] text-white" : "border-border bg-white text-foreground dark:bg-card"}`}>{pageNumber}</button>
                    ))}
                    <button type="button" disabled={currentPage === totalPages} onClick={() => setPage(currentPage + 1)} className="inline-flex h-10 items-center gap-1 rounded-lg border border-border bg-white px-3 text-sm font-medium disabled:opacity-40 dark:bg-card">Next <ChevronRight className="size-4" /></button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  )
}
