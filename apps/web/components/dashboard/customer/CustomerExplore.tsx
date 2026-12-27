"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { Search, SearchX, Users } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"
import { getServices } from "@/lib/services/services-api"
import type { CateringService } from "@/lib/api-types"
import { useQueryFilters } from "@/lib/use-query-filters"

const PAGE_SIZE = 8
const CATEGORIES = ["Wedding", "Corporate", "Birthday", "Outdoor", "Family"]

export function CustomerExplore() {
  const { values, setValue, resetFilters } = useQueryFilters({
    search: "",
    category: "all",
    price: "all",
    sort: "price-low",
    page: "1",
  })
  const [packages, setPackages] = React.useState<CateringService[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState("")
  const reduceMotion = useReducedMotion()

  React.useEffect(() => {
    let active = true
    getServices()
      .then((data) => {
        if (active) setPackages(data.filter((item) => item.isAvailable))
      })
      .catch(() => {
        if (active) setError("Packages load kora jay nai. Abar try korun.")
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const filtered = React.useMemo(() => {
    const search = values.search.trim().toLowerCase()
    const result = packages.filter((item) => {
      const matchesSearch =
        !search ||
        item.serviceName.toLowerCase().includes(search) ||
        item.category.toLowerCase().includes(search)
      const matchesCategory =
        values.category === "all" || item.category === values.category
      const matchesPrice =
        values.price === "all" || item.pricePerPerson === Number(values.price)
      return matchesSearch && matchesCategory && matchesPrice
    })
    return result.sort((a, b) =>
      values.sort === "price-high"
        ? b.pricePerPerson - a.pricePerPerson
        : values.sort === "name"
          ? a.serviceName.localeCompare(b.serviceName)
          : a.pricePerPerson - b.pricePerPerson,
    )
  }, [packages, values])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const page = Math.min(Math.max(1, Number(values.page) || 1), totalPages)
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  function changeFilter(key: "search" | "category" | "price" | "sort", value: string) {
    setValue(key, value)
    setValue("page", "1")
  }

  const selectClass =
    "h-11 w-full rounded-lg border border-[#d8cbb8] bg-[#faf5ed] px-3 text-sm text-[#35121e] outline-none focus:border-[#c8a46a] dark:border-white/15 dark:bg-white/5 dark:text-[#faf5ed]"

  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs font-bold tracking-[0.22em] text-[#a8844f]">CURATED MENUS</p>
        <h1 className="mt-2 font-serif text-4xl text-[#35121e] dark:text-[#faf5ed]">
          Explore Catering Packages{" "}
          <span className="text-base text-[#7a6a5f]">({filtered.length} packages)</span>
        </h1>
      </header>

      <section className="rounded-2xl border border-[#e3d5c0] bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/5">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <label className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a8844f]" />
            <input
              value={values.search}
              onChange={(event) => changeFilter("search", event.target.value)}
              placeholder="Search package name..."
              className={`${selectClass} pl-10`}
            />
          </label>
          <select value={values.category} onChange={(e) => changeFilter("category", e.target.value)} className={selectClass}>
            <option value="all">All Categories</option>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
          <select value={values.price} onChange={(e) => changeFilter("price", e.target.value)} className={selectClass}>
            <option value="all">All Prices ($10 – $50)</option>
            {[12, 20, 32, 45].map((price) => (
              <option key={price} value={price}>${price} per person</option>
            ))}
          </select>
          <select value={values.sort} onChange={(e) => changeFilter("sort", e.target.value)} className={selectClass}>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="name">Name: A to Z</option>
          </select>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#eadfcd] pt-2 dark:border-white/10">
          <span className="rounded-full bg-[#f7e8e8] px-3 py-1 text-xs font-semibold text-[#541c2c]">
            {values.category === "all" ? "All Categories" : values.category}
          </span>
          <span className="rounded-full bg-[#f3e5cf] px-3 py-1 text-xs font-semibold text-[#7c5a24]">USD Pricing</span>
          <button type="button" onClick={resetFilters} className="ml-auto text-sm font-bold text-[#541c2c] hover:underline dark:text-[#c8a46a]">
            Clear Filters
          </button>
        </div>
      </section>

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-4">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="h-72 animate-pulse rounded-2xl bg-[#eadfcd] dark:bg-white/10" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center text-red-700">{error}</div>
      ) : visible.length === 0 ? (
        <div className="rounded-2xl border border-[#e3d5c0] bg-white p-10 text-center dark:border-white/10 dark:bg-white/5">
          <SearchX className="mx-auto h-10 w-10 text-[#c8a46a]" />
          <h2 className="mt-3 font-serif text-2xl">No packages found</h2>
          <p className="mt-2 text-sm text-[#7a6a5f]">Search ba filter change kore abar try korun.</p>
          <button type="button" onClick={resetFilters} className="mt-5 rounded-lg bg-[#541c2c] px-5 py-2.5 text-sm font-bold text-white">
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-4">
          {visible.map((item, index) => (
            <motion.article
              key={item._id}
              initial={reduceMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: Math.min(index, 7) * 0.05, ease: "easeOut" }}
              whileHover={reduceMotion ? undefined : { y: -4 }}
              className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#e3d5c0] bg-white shadow-sm transition-shadow hover:shadow-md dark:border-white/10 dark:bg-white/5"
            >
              <div className="relative aspect-[16/9] overflow-hidden bg-[#eadfcd]">
                {item.imageUrl ? (
                  <Image src={item.imageUrl} alt={item.serviceName} fill sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw" className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100" />
                ) : null}
              </div>
              <div className="flex flex-1 flex-col gap-1.5 p-3.5">
                <div className="flex items-center justify-between gap-3">
                  <span className="rounded-full bg-[#f7e8e8] px-3 py-1 text-xs font-semibold text-[#541c2c]">{item.category}</span>
                  <span className="flex items-center gap-1 text-xs text-[#7a6a5f]">
                    <Users className="h-3.5 w-3.5" /> Min. {item.minGuests} guests
                  </span>
                </div>
                <h2 className="line-clamp-2 min-h-12 font-serif text-lg leading-6 text-[#35121e] dark:text-[#faf5ed]">{item.serviceName}</h2>
                <p className="line-clamp-2 min-h-9 text-[13px] leading-[18px] text-[#7a6a5f]">{item.description}</p>
                <p className="text-xs text-[#7a6a5f]">By BANQUORA Catering Partner</p>
                <div className="mt-auto space-y-1.5 pt-1">
                  <div className="flex items-end justify-between border-t border-[#eadfcd] pt-2 dark:border-white/10">
                    <span className="text-lg font-bold text-[#541c2c] dark:text-[#c8a46a]">${item.pricePerPerson}</span>
                    <span className="text-sm text-[#7a6a5f]">per person</span>
                  </div>
                  <motion.span whileTap={reduceMotion ? undefined : { scale: 0.97 }} className="block">
                    <Link href={`/packages/${item._id}`} className="block rounded-lg bg-[#541c2c] px-4 py-2 text-center text-sm font-bold text-white transition hover:bg-[#6b2438]">
                      View Details
                    </Link>
                  </motion.span>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      )}

      {!loading && filtered.length > 0 ? (
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e3d5c0] pt-5 text-sm dark:border-white/10">
          <span>Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length} packages</span>
          <div className="flex items-center gap-2">
            <button type="button" disabled={page === 1} onClick={() => setValue("page", String(page - 1))} className="rounded-lg border px-3 py-2 disabled:opacity-40">Previous</button>
            {Array.from({ length: totalPages }).map((_, index) => (
              <button key={index} type="button" onClick={() => setValue("page", String(index + 1))} className={`h-9 w-9 rounded-lg border font-semibold ${page === index + 1 ? "bg-[#541c2c] text-white" : ""}`}>
                {index + 1}
              </button>
            ))}
            <button type="button" disabled={page === totalPages} onClick={() => setValue("page", String(page + 1))} className="rounded-lg border px-3 py-2 disabled:opacity-40">Next</button>
          </div>
        </footer>
      ) : null}
    </div>
  )
}
