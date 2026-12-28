"use client"

// Homepage-er 2 section: Featured Catering Packages + Catering Categories.
// Data fake na — server theke real package (GET /api/services) ashe.
// Featured: Wedding / Corporate / Family theke ekta kore best package.
// Categories: prottek category-r real package count + sobcheye kom price.

import { useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { Reveal } from "@/components/motion/Reveal"
import { PackageRating } from "@/components/packages/PackageRating"
import type { CateringService } from "@/lib/api-types"
import { getServices } from "@/lib/services/services-api"

const CATEGORY_ORDER = ["Wedding", "Corporate", "Birthday", "Outdoor", "Family"]
// Featured-e 3 rokom budget dekhabo: Luxury $45, Premium $32, Standard $20.
const FEATURED_PICKS = [
  { category: "Wedding", targetPrice: 45 },
  { category: "Corporate", targetPrice: 32 },
  { category: "Family", targetPrice: 20 },
]

// Ekta category-r package gula theke sobcheye bhalo-ta nao:
// age boro price tier, tarpor notun package.
function bestPackage(
  packages: CateringService[]
): CateringService | undefined {
  return [...packages].sort(
    (a, b) => b.pricePerPerson - a.pricePerPerson
  )[0]
}

// Target price-er kachakachi package nao (exact tier thakle setai).
function packageNearPrice(packages: CateringService[], targetPrice: number) {
  return [...packages].sort(
    (a, b) =>
      Math.abs(a.pricePerPerson - targetPrice) -
      Math.abs(b.pricePerPerson - targetPrice)
  )[0]
}

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string
  title: string
  description?: string
}) {
  return (
    <Reveal>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-[#7A5432] uppercase dark:text-[#D4B05E]">
            {eyebrow}
          </p>
          <h2 className="mt-2 font-serif text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {title}
          </h2>
        </div>
        {description ? (
          <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>
    </Reveal>
  )
}

function LoadingCards({ count, className }: { count: number; className: string }) {
  return (
    <div className={className} aria-label="Loading packages">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-2xl border border-[#E7DCC8] bg-white dark:border-border dark:bg-card"
        >
          <div className="aspect-[16/10] animate-pulse bg-[#EFE6D4] dark:bg-muted" />
          <div className="space-y-3 p-5">
            <div className="h-3 w-20 animate-pulse rounded bg-[#EFE6D4] dark:bg-muted" />
            <div className="h-6 w-3/4 animate-pulse rounded bg-[#EFE6D4] dark:bg-muted" />
            <div className="h-4 w-full animate-pulse rounded bg-[#EFE6D4] dark:bg-muted" />
          </div>
        </div>
      ))}
    </div>
  )
}

export function PackageShowcase() {
  const [packages, setPackages] = useState<CateringService[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getServices()
      .then((data) =>
        setPackages(data.filter((item) => item.isAvailable && item.imageUrl))
      )
      .catch(() => setPackages([]))
      .finally(() => setLoading(false))
  }, [])

  // Featured: 3 category theke ekta kore, na thakle onno package diye puron.
  const featured: CateringService[] = []
  for (const pick of FEATURED_PICKS) {
    const best = packageNearPrice(
      packages.filter((item) => item.category === pick.category),
      pick.targetPrice
    )
    if (best) featured.push(best)
  }
  for (const item of packages) {
    if (featured.length >= 3) break
    if (!featured.some((picked) => picked._id === item._id)) featured.push(item)
  }

  // Categories: real count, real lowest price, real cover image.
  const categories = CATEGORY_ORDER.map((name) => {
    const inCategory = packages.filter((item) => item.category === name)
    if (inCategory.length === 0) return null
    return {
      name,
      count: inCategory.length,
      fromPrice: Math.min(...inCategory.map((item) => item.pricePerPerson)),
      image: bestPackage(inCategory)?.imageUrl as string,
    }
  }).filter((item) => item !== null)

  return (
    <>
      {/* Featured Catering Packages */}
      <section
        aria-labelledby="featured-packages-heading"
        className="w-full bg-background py-20 lg:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div id="featured-packages-heading">
            <SectionHeading
              eyebrow="Signature Menus"
              title="Featured Catering Packages"
              description="Every package includes uniformed service staff, fine chafing ware, and full banquet table setup."
            />
          </div>

          {loading ? (
            <LoadingCards
              count={3}
              className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
            />
          ) : featured.length === 0 ? (
            <p className="mt-12 text-sm text-muted-foreground">
              Packages are loading from our kitchen partners.{" "}
              <Link href="/packages" className="font-semibold text-[#541C2C] underline dark:text-[#E5C77B]">
                Browse all catering packages
              </Link>
            </p>
          ) : (
            <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((item, index) => (
                <Reveal
                  key={item._id}
                  delay={Math.min(index, 5) * 0.08}
                  y={36}
                  className="h-full"
                >
                  <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#E7DCC8] bg-white shadow-xs transition hover:-translate-y-1 hover:shadow-md dark:border-border dark:bg-card">
                    <div className="relative aspect-[16/10] w-full overflow-hidden">
                      <Image
                        src={item.imageUrl as string}
                        alt={item.serviceName}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover"
                      />
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <p className="text-xs font-semibold tracking-[0.14em] text-[#7A5432] uppercase dark:text-[#D4B05E]">
                        {item.category}
                      </p>
                      <h3 className="mt-2 font-serif text-2xl leading-tight font-bold text-foreground">
                        {item.serviceName}
                      </h3>
                      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                        {item.description}
                      </p>
                      <div className="mt-auto pt-5">
                        <div className="border-t border-border pt-4">
                          <PackageRating averageRating={item.averageRating} totalReviews={item.totalReviews} />
                        </div>
                        <div className="mt-2 flex items-baseline justify-between gap-3">
                          <p className="text-xl font-bold text-[#541C2C] dark:text-[#E5C77B]">
                            ${item.pricePerPerson}{" "}
                            <span className="text-sm font-normal text-muted-foreground">
                              / person
                            </span>
                          </p>
                          <p className="text-sm text-muted-foreground">
                            Min. {item.minGuests} guests
                          </p>
                        </div>
                        <Link
                          href={`/packages/${item._id}`}
                          className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-lg bg-[#541C2C] px-4 text-sm font-semibold text-[#FAF5ED] transition hover:bg-[#6B2438]"
                        >
                          View Details
                        </Link>
                      </div>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Catering Categories */}
      <section
        aria-labelledby="catering-categories-heading"
        className="w-full border-t border-[#E7DCC8] bg-background py-20 dark:border-border lg:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div id="catering-categories-heading">
            <SectionHeading eyebrow="Occasions We Serve" title="Catering Categories" />
          </div>

          {loading ? (
            <LoadingCards
              count={5}
              className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
            />
          ) : categories.length === 0 ? (
            <p className="mt-12 text-sm text-muted-foreground">
              Categories will appear here once packages are available.
            </p>
          ) : (
            <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              {categories.map((category, index) => (
                <Reveal
                  key={category.name}
                  delay={Math.min(index, 5) * 0.08}
                  y={36}
                  className="h-full"
                >
                  <Link
                    href={`/packages?category=${encodeURIComponent(category.name)}`}
                    className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#E7DCC8] bg-white shadow-xs transition hover:-translate-y-1 hover:shadow-md dark:border-border dark:bg-card"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden">
                      <Image
                        src={category.image}
                        alt={`${category.name} catering`}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 20vw"
                        className="object-cover transition duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="flex flex-1 items-center justify-between gap-3 p-5">
                      <div>
                        <h3 className="font-serif text-xl leading-tight font-bold text-foreground">
                          {category.name}
                        </h3>
                        <p className="mt-1 text-sm text-muted-foreground">
                          From ${category.fromPrice} · {category.count} packages
                        </p>
                      </div>
                      <ArrowRight
                        aria-hidden="true"
                        className="size-5 shrink-0 text-[#541C2C] transition group-hover:translate-x-1 dark:text-[#E5C77B]"
                      />
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  )
}
