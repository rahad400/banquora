import type { LucideIcon } from "lucide-react"
import {
  BadgeCheck,
  Banknote,
  Clock,
  Headset,
  ShieldCheck,
  UtensilsCrossed,
} from "lucide-react"
import { Reveal } from "@/components/motion/Reveal"

interface FeatureItem {
  title: string
  description: string
  icon: LucideIcon
}

const FEATURES: FeatureItem[] = [
  {
    title: "Verified Culinary Partners",
    description:
      "Every kitchen passes unannounced hygiene inspections and chef tasting evaluations before joining.",
    icon: BadgeCheck,
  },
  {
    title: "Transparent USD Pricing",
    description:
      "Clear per-plate rates with staffing, tableware, and service charges itemized upfront.",
    icon: Banknote,
  },
  {
    title: "Dedicated Event Concierge",
    description:
      "One hospitality coordinator manages timelines, floor plans, and vendor arrivals on your behalf.",
    icon: Headset,
  },
  {
    title: "Private Tasting Sessions",
    description:
      "Sample signature courses and calibrate spice levels with the executive chef prior to your event.",
    icon: UtensilsCrossed,
  },
  {
    title: "Guaranteed On-Time Setup",
    description:
      "Banquet stations and buffet lines are fully dressed and heated at least 60 minutes before guests arrive.",
    icon: Clock,
  },
  {
    title: "Strict Food Safety Audits",
    description:
      "Temperature-controlled transport and certified kitchen standards protect every course served.",
    icon: ShieldCheck,
  },
]

export function WhyChooseUs() {
  return (
    <section
      id="why-choose-us"
      aria-labelledby="why-choose-us-heading"
      className="w-full bg-background py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <p className="text-xs font-semibold tracking-[0.16em] text-[#7A5432] uppercase dark:text-[#D4B05E]">
            The BANQUORA Standard
          </p>
          <h2
            id="why-choose-us-heading"
            className="mt-2 font-serif text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
          >
            Why Choose Us
          </h2>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature, index) => {
            const Icon = feature.icon

            return (
              <Reveal
                key={feature.title}
                delay={Math.min(index, 5) * 0.08}
                y={36}
                className="h-full"
              >
                <article className="h-full rounded-xl border border-border bg-card p-6 transition-all duration-200 hover:-translate-y-1 hover:border-[#C9A24B]/50 hover:shadow-md active:-translate-y-1 active:border-[#C9A24B]/50 active:shadow-md sm:p-7">
                  <Icon
                    aria-hidden="true"
                    className="size-6 text-[#541C2C] dark:text-[#D4B05E]"
                    strokeWidth={1.8}
                  />
                  <h3 className="mt-4 text-lg font-semibold leading-snug text-foreground">
                    {feature.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                    {feature.description}
                  </p>
                </article>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
