"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, Pause, Pencil, Play, Trash2, UtensilsCrossed } from "lucide-react"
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
import type { Booking, CateringService } from "@/lib/api-types"
import { getManagerBookings } from "@/lib/services/bookings-api"
import { getPackageReviews } from "@/lib/services/reviews-api"
import { deleteService, getServiceById, updateService } from "@/lib/services/services-api"

// Manager Package Details: Figma layout, real data.
// View button ekhane ashe (public page-e na).

function formatUsd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount)
}

export function ManagerPackageDetails({ serviceId }: { serviceId: string }) {
  const router = useRouter()
  const toast = useToast()
  const [pkg, setPkg] = React.useState<CateringService | null>(null)
  const [bookings, setBookings] = React.useState<Booking[]>([])
  const [rating, setRating] = React.useState<number | null>(null)
  const [reviewCount, setReviewCount] = React.useState(0)
  const [isLoading, setIsLoading] = React.useState(true)
  const [loadError, setLoadError] = React.useState<string | null>(null)
  const [isToggling, setIsToggling] = React.useState(false)
  const [showDelete, setShowDelete] = React.useState(false)
  const [isDeleting, setIsDeleting] = React.useState(false)

  React.useEffect(() => {
    let cancelled = false
    async function load() {
      setIsLoading(true)
      setLoadError(null)
      try {
        const service = await getServiceById(serviceId)
        if (cancelled) return
        setPkg(service)
        // KPI-r booking + review: ekta fail holeo page dekhabe.
        const [bookingResult, reviewResult] = await Promise.allSettled([
          getManagerBookings(),
          getPackageReviews(serviceId),
        ])
        if (cancelled) return
        if (bookingResult.status === "fulfilled") {
          setBookings(bookingResult.value.filter((b) => b.serviceId === serviceId))
        }
        if (reviewResult.status === "fulfilled") {
          setReviewCount(reviewResult.value.totalReviews)
          setRating(reviewResult.value.totalReviews > 0 ? reviewResult.value.averageRating : null)
        }
      } catch (error) {
        if (!cancelled) {
          setLoadError(error instanceof Error ? error.message : "Could not load this package.")
        }
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }
    void load()
    return () => { cancelled = true }
  }, [serviceId])

  async function handleToggleAvailability() {
    if (!pkg || isToggling) return
    const nextAvailable = !pkg.isAvailable
    setIsToggling(true)
    setPkg({ ...pkg, isAvailable: nextAvailable })
    try {
      const updated = await updateService(pkg._id, { isAvailable: nextAvailable })
      setPkg(updated)
      toast.success(nextAvailable ? "Package is now available for booking." : "Package availability paused.")
    } catch (error) {
      setPkg(pkg)
      toast.error(error instanceof Error ? error.message : "Could not update availability.")
    } finally {
      setIsToggling(false)
    }
  }

  async function handleDelete() {
    if (!pkg || isDeleting) return
    setIsDeleting(true)
    try {
      await deleteService(pkg._id)
      toast.success(`"${pkg.name}" deleted.`)
      router.push("/dashboard/manager/services")
    } catch (error) {
      setIsDeleting(false)
      setShowDelete(false)
      toast.error(error instanceof Error ? error.message : "Failed to delete package.")
    }
  }

  if (isLoading) {
    return <div className="rounded-2xl border border-border bg-card p-10 text-center text-sm text-muted-foreground">Loading package details...</div>
  }

  if (loadError || !pkg) {
    return (
      <div className="rounded-2xl border border-border bg-card p-10 text-center">
        <p className="text-sm text-muted-foreground">{loadError ?? "Package not found."}</p>
        <Link href="/dashboard/manager/services" className="mt-4 inline-flex h-9 items-center rounded-lg bg-[#541C2C] px-4 text-xs font-semibold text-white hover:bg-[#6A2438]">Back to My Packages</Link>
      </div>
    )
  }

  const now = new Date()
  const upcomingCount = bookings.filter(
    (b) => ["Confirmed", "Preparation", "In Progress"].includes(b.bookingStatus) && new Date(b.eventDate) >= now,
  ).length
  const packageRevenue = bookings
    .filter((b) => b.paymentStatus === "Paid")
    .reduce((sum, b) => sum + b.totalAmount, 0)

  const menuItems = pkg.menuItems ?? []
  const courseGroups = new Map<string, typeof menuItems>()
  for (const item of menuItems) {
    const course = item.category?.trim() || "Menu"
    const group = courseGroups.get(course) ?? []
    group.push(item)
    courseGroups.set(course, group)
  }

  const kpis = [
    { label: "Total Bookings", value: String(bookings.length) },
    { label: "Upcoming Events", value: String(upcomingCount) },
    { label: "Package Revenue", value: formatUsd(packageRevenue) },
    { label: "Client Rating", value: rating !== null ? `${rating.toFixed(1)} / 5.0` : "No rating yet" },
  ]

  return (
    <div className="space-y-6">
      <div>
        <Link href="/dashboard/manager/services" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#541C2C] hover:underline dark:text-[#D4B05E]">
          <ArrowLeft aria-hidden="true" className="size-3.5" />
          Back to My Packages
        </Link>
        <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-2 text-[11px] font-bold tracking-[0.18em] text-[#8A6B22] uppercase dark:text-[#D4B05E]">
              Package #{pkg._id.slice(-6).toUpperCase()} · {pkg.category}
              <span className={cn("rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-normal normal-case", pkg.isAvailable ? "bg-[#C9A24B]/15 text-[#8A6B22] dark:text-[#D4B05E]" : "bg-muted text-muted-foreground")}>
                {pkg.isAvailable ? "Available" : "Paused"}
              </span>
            </p>
            <h1 className="mt-1 font-serif text-3xl font-bold text-foreground sm:text-4xl">{pkg.name}</h1>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Link href={`/dashboard/manager/services/${pkg._id}/edit`} className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#541C2C] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#6A2438] dark:bg-[#7D2940] dark:hover:bg-[#93324D]">
              <Pencil aria-hidden="true" className="size-4" />
              Edit Package
            </Link>
            <button type="button" onClick={() => setShowDelete(true)} className="inline-flex h-10 items-center gap-2 rounded-lg border border-red-300 bg-background px-4 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 dark:border-red-900 dark:hover:bg-red-950/40">
              <Trash2 aria-hidden="true" className="size-4" />
              Delete
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="rounded-2xl border border-border bg-card p-5 shadow-xs">
            <p className="text-[11px] font-bold tracking-[0.14em] text-muted-foreground uppercase">{kpi.label}</p>
            <p className="mt-2 font-serif text-3xl font-bold text-foreground">{kpi.value}</p>
            {kpi.label === "Client Rating" && rating !== null && (
              <p className="mt-1 text-xs text-muted-foreground">{reviewCount} {reviewCount === 1 ? "review" : "reviews"}</p>
            )}
          </div>
        ))}
      </div>

      <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs lg:grid lg:grid-cols-2">
        {pkg.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={pkg.image} alt={pkg.name} className="h-64 w-full object-cover lg:h-full lg:min-h-[320px]" />
        ) : (
          <div className="flex h-64 w-full items-center justify-center bg-[#541C2C]/10 lg:h-full lg:min-h-[320px] dark:bg-[#C9A24B]/10">
            <UtensilsCrossed aria-hidden="true" className="size-12 text-[#541C2C]/40 dark:text-[#D4B05E]/50" />
          </div>
        )}
        <div className="flex flex-col p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-[11px] font-bold tracking-[0.18em] text-[#8A6B22] uppercase dark:text-[#D4B05E]">{pkg.category} · Signature Banquet</p>
            <button type="button" disabled={isToggling} onClick={() => void handleToggleAvailability()} className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-background px-3 text-xs font-semibold text-foreground transition-colors hover:border-[#C9A24B] disabled:opacity-50">
              {pkg.isAvailable ? <Pause aria-hidden="true" className="size-3.5" /> : <Play aria-hidden="true" className="size-3.5" />}
              {isToggling ? "Saving..." : pkg.isAvailable ? "Pause Availability" : "Resume Availability"}
            </button>
          </div>
          <h2 className="mt-3 font-serif text-2xl font-bold text-foreground">Package Overview</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{pkg.description}</p>
          <dl className="mt-auto grid grid-cols-1 gap-4 border-t border-border pt-5 sm:grid-cols-3">
            <div>
              <dt className="text-xs text-muted-foreground">Price per Person</dt>
              <dd className="mt-1 font-serif text-xl font-bold text-[#541C2C] dark:text-[#D4B05E]">${pkg.pricePerPerson}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Minimum Guests</dt>
              <dd className="mt-1 font-serif text-xl font-bold text-foreground">{pkg.minGuests} guests</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Service Setup</dt>
              <dd className="mt-1 text-sm font-semibold text-foreground">Setup, staff &amp; cleanup</dd>
            </div>
          </dl>
        </div>
      </section>

      <section>
        <p className="text-[11px] font-bold tracking-[0.18em] text-[#8A6B22] uppercase dark:text-[#D4B05E]">Culinary Lineup</p>
        <div className="mt-1 flex flex-wrap items-end justify-between gap-2">
          <h2 className="font-serif text-2xl font-bold text-foreground">Included Menu by Course</h2>
          <p className="text-sm text-muted-foreground">
            {menuItems.length} {menuItems.length === 1 ? "dish" : "dishes"} across {courseGroups.size} {courseGroups.size === 1 ? "course" : "courses"}
          </p>
        </div>
        {menuItems.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">No menu items added yet. Edit the package to add dishes.</div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
            {[...courseGroups.entries()].map(([course, items]) => (
              <div key={course} className="rounded-2xl border border-border bg-card p-6 shadow-xs">
                <div className="flex items-center justify-between border-b border-border pb-3">
                  <h3 className="font-serif text-lg font-bold text-[#541C2C] dark:text-[#D4B05E]">{course}</h3>
                  <span className="text-xs text-muted-foreground">{items.length} {items.length === 1 ? "item" : "items"}</span>
                </div>
                <ul className="mt-4 space-y-4">
                  {items.map((item, index) => {
                    const photo = item.imageUrl ?? item.photo
                    const description = item.description ?? item.shortDescription
                    return (
                      <li key={`${item.name}-${index}`} className="flex gap-3">
                        {photo ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={photo} alt={item.name} className="size-14 shrink-0 rounded-xl object-cover" />
                        ) : (
                          <span className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-[#541C2C]/10 dark:bg-[#C9A24B]/10">
                            <UtensilsCrossed aria-hidden="true" className="size-5 text-[#541C2C]/50 dark:text-[#D4B05E]/60" />
                          </span>
                        )}
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-foreground">{item.name}</p>
                          {description && <p className="mt-0.5 text-sm leading-5 text-muted-foreground">{description}</p>}
                        </div>
                      </li>
                    )
                  })}
                </ul>
              </div>
            ))}
          </div>
        )}
      </section>

      <AlertDialog open={showDelete} onOpenChange={(open) => { if (!open && !isDeleting) setShowDelete(false) }}>
        <AlertDialogContent className="border-[#541C2C]/15 bg-[#FAF5ED] dark:border-white/10 dark:bg-popover">
          <AlertDialogHeader>
            <AlertDialogMedia><Trash2 aria-hidden="true" /></AlertDialogMedia>
            <AlertDialogTitle className="font-serif">Delete this package?</AlertDialogTitle>
            <AlertDialogDescription>{`"${pkg.name}" will be permanently deleted. This cannot be undone.`}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction disabled={isDeleting} onClick={() => void handleDelete()} className="bg-red-600 text-white hover:bg-red-700">
              {isDeleting ? "Deleting..." : "Delete Package"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
