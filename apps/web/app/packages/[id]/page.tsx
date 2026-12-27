import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, Check, Users } from "lucide-react"
import { getServiceById } from "@/lib/services/services-api"
import type { CateringService } from "@/lib/api-types"
import { BookNowActions } from "@/components/packages/BookNowActions"

export const metadata: Metadata = {
  title: "Catering Package Details | BANQUORA",
  description: "View menu, pricing, and booking details for this BANQUORA package.",
}

// Ekta catering package-er full details server theke niye dekhai.
export default async function ServiceDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  let service: CateringService
  try {
    service = await getServiceById(id)
  } catch (error) {
    const message = error instanceof Error ? error.message.toLowerCase() : ""
    if (message.includes("not found")) notFound()

    return (
      <section className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
        <h1 className="font-serif text-4xl font-bold text-foreground">
          Package could not be loaded
        </h1>
        <p className="mt-3 text-muted-foreground">
          {error instanceof Error
            ? error.message
            : "Please try again in a moment."}
        </p>
        <Link
          href="/packages"
          className="mt-6 inline-flex h-11 items-center rounded-lg bg-[#541C2C] px-5 text-sm font-semibold text-[#FAF5ED]"
        >
          Back to Catering Services
        </Link>
      </section>
    )
  }

  const menuItems = service.menuItems ?? []
  const includes = [
    "Professional catering service",
    "Menu items listed in this package",
    "Payment only after event completion",
  ]

  return (
    <section className="w-full bg-background py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/packages"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#541C2C] hover:underline dark:text-[#E5C77B]"
        >
          <ArrowLeft className="size-4" />
          Back to Catering Services
        </Link>

        <div className="mt-6 grid gap-8 lg:grid-cols-5">
          <div className="lg:col-span-3">
            {service.imageUrl ? (
              // Manager-uploaded photo URL server theke ashe.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={service.imageUrl}
                alt={service.serviceName}
                className="aspect-[16/10] w-full rounded-3xl object-cover shadow-sm"
              />
            ) : (
              <div className="flex aspect-[16/10] items-center justify-center rounded-3xl bg-[#541C2C] px-8 text-center font-serif text-4xl font-bold text-[#FAF5ED]">
                {service.serviceName}
              </div>
            )}

            <div className="mt-8 rounded-3xl border border-border bg-card p-6 sm:p-8">
              <h2 className="font-serif text-3xl font-bold text-foreground">
                Menu Highlights
              </h2>
              {menuItems.length > 0 ? (
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  {menuItems.map((item) => (
                    <article
                      key={`${item.name}-${item.category ?? "menu"}`}
                      className="overflow-hidden rounded-2xl border border-border"
                    >
                      {item.imageUrl || item.photo ? (
                        // Manager-uploaded dish photo.
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.imageUrl ?? item.photo}
                          alt={item.name}
                          className="aspect-[16/10] w-full object-cover"
                        />
                      ) : null}
                      <div className="p-4">
                      {item.category ? (
                        <p className="text-xs font-semibold tracking-wide text-[#C8A46A] uppercase">
                          {item.category}
                        </p>
                      ) : null}
                      <h3 className="mt-1 font-serif text-xl font-bold text-foreground">
                        {item.name}
                      </h3>
                      {item.description ? (
                        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                          {item.description}
                        </p>
                      ) : null}
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-sm text-muted-foreground">
                  Menu details will be confirmed by the catering partner.
                </p>
              )}
            </div>
          </div>

          <aside className="lg:col-span-2">
            <div className="rounded-3xl border border-border bg-card p-6 shadow-xs sm:p-8 lg:sticky lg:top-24">
              <span className="rounded-full bg-[#541C2C]/10 px-3 py-1 text-xs font-semibold text-[#541C2C] dark:bg-[#C8A46A]/15 dark:text-[#E5C77B]">
                {service.category}
              </span>
              <h1 className="mt-4 font-serif text-4xl font-bold tracking-tight text-foreground">
                {service.serviceName}
              </h1>
              <p className="mt-4 leading-relaxed text-muted-foreground">
                {service.description}
              </p>

              <div className="mt-6 grid grid-cols-2 gap-4 border-y border-border py-5">
                <div>
                  <p className="text-3xl font-bold text-foreground">
                    ${service.pricePerPerson}
                  </p>
                  <p className="text-sm text-muted-foreground">per person</p>
                </div>
                <div>
                  <p className="flex items-center gap-2 text-lg font-bold text-foreground">
                    <Users className="size-5 text-[#C8A46A]" />
                    {service.minGuests}
                    {service.maxGuests ? `–${service.maxGuests}` : "+"}
                  </p>
                  <p className="text-sm text-muted-foreground">guest range</p>
                </div>
              </div>

              <h2 className="mt-6 font-serif text-2xl font-bold text-foreground">
                What&apos;s Included
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                {includes.map((item) => (
                  <li key={item} className="flex gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-[#C8A46A]" />
                    {item}
                  </li>
                ))}
              </ul>

              <p className="mt-5 text-sm font-medium text-emerald-700 dark:text-emerald-400">
                {service.isAvailable ? "Available for booking" : "Currently paused"}
              </p>

              <BookNowActions />
              <p className="mt-3 text-center text-xs text-muted-foreground">
                No advance payment. Pay only after your event is completed.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  )
}
