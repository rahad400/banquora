import type { LucideIcon } from "lucide-react"
import {
  Award,
  CheckCircle2,
  FileText,
  PartyPopper,
  Store,
  Users,
} from "lucide-react"
import { Reveal } from "@/components/motion/Reveal"

interface ValueItem {
  title: string
  description: string
  icon: LucideIcon
}

interface AudienceCard {
  title: string
  icon: LucideIcon
  points: string[]
}

const VALUES: ValueItem[] = [
  {
    title: "Culinary Integrity",
    description:
      "We inspect every partner kitchen in person, verifying ingredient sourcing, hygiene certification, and chef consistency before a menu goes live.",
    icon: Award,
  },
  {
    title: "Radical Transparency",
    description:
      "Fixed per-person pricing in USD, complete course lists upfront, and zero advance payment—you settle the bill only after your guests dine.",
    icon: FileText,
  },
  {
    title: "Hospitable Precision",
    description:
      "From uniformed service captains to temperature-controlled delivery, every detail is timed so hosts can be present with their guests.",
    icon: Users,
  },
]

const AUDIENCE_CARDS: AudienceCard[] = [
  {
    title: "For Event Hosts",
    icon: PartyPopper,
    points: [
      "Compare curated wedding, corporate, and family packages with clear USD rates.",
      "Book confidently with no advance payment—pay in full only after event completion.",
      "Rely on a dedicated concierge to coordinate venue access and serving timelines.",
    ],
  },
  {
    title: "For Catering Businesses",
    icon: Store,
    points: [
      "Receive confirmed, high-intent bookings with verified guest counts and venue details.",
      "Showcase signature menus and photography without spending on ad campaigns.",
      "Streamline kitchen prep schedules and guaranteed post-event USD settlements.",
    ],
  },
]

export function AboutValues() {
  return (
    <>
      <section
        id="standards"
        aria-labelledby="about-values-heading"
        className="w-full border-b border-border bg-[#F5EFE6] py-20 dark:bg-[#211217] lg:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <p className="text-xs font-semibold tracking-[0.16em] text-[#7A5432] uppercase dark:text-[#D4B05E]">
              What Guides Us
            </p>
            <h2
              id="about-values-heading"
              className="mt-2 font-serif text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
            >
              Our Mission &amp; Values
            </h2>
          </Reveal>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {VALUES.map((item, index) => {
              const Icon = item.icon

              return (
                <Reveal
                  key={item.title}
                  delay={Math.min(index, 5) * 0.06}
                  y={18}
                  className="h-full"
                >
                  <article className="h-full rounded-xl border border-border bg-card p-7 transition-all duration-200 hover:-translate-y-1 hover:border-[#C9A24B]/50 hover:shadow-md active:-translate-y-1 active:border-[#C9A24B]/50 active:shadow-md">
                    <Icon
                      aria-hidden="true"
                      className="size-6 text-[#541C2C] dark:text-[#D4B05E]"
                      strokeWidth={1.8}
                    />
                    <h3 className="mt-4 font-serif text-xl font-bold text-foreground">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                      {item.description}
                    </p>
                  </article>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      <section
        aria-labelledby="about-platform-heading"
        className="w-full border-b border-border bg-background py-20 lg:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <p className="text-xs font-semibold tracking-[0.16em] text-[#7A5432] uppercase dark:text-[#D4B05E]">
              Two-Sided Hospitality
            </p>
            <h2
              id="about-platform-heading"
              className="mt-2 font-serif text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
            >
              Built for Hosts &amp; Culinary Houses
            </h2>
          </Reveal>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
            {AUDIENCE_CARDS.map((card, index) => {
              const Icon = card.icon

              return (
                <Reveal
                  key={card.title}
                  delay={Math.min(index, 5) * 0.06}
                  y={18}
                  className="h-full"
                >
                  <article className="h-full rounded-xl border border-border bg-card p-7 transition-all duration-200 hover:-translate-y-1 hover:border-[#C9A24B]/50 hover:shadow-md active:-translate-y-1 active:border-[#C9A24B]/50 active:shadow-md">
                    <div className="flex items-center gap-3.5 border-b border-border pb-5">
                      <span
                        aria-hidden="true"
                        className="flex size-10 items-center justify-center rounded-lg bg-[#F5EFE6] text-[#541C2C] dark:bg-[#2F1921] dark:text-[#D4B05E]"
                      >
                        <Icon className="size-5" strokeWidth={1.8} />
                      </span>
                      <h3 className="font-serif text-xl font-bold text-foreground">
                        {card.title}
                      </h3>
                    </div>

                    <ul className="mt-5 space-y-3.5">
                      {card.points.map((point) => (
                        <li
                          key={point}
                          className="flex items-start gap-3 text-sm leading-relaxed text-muted-foreground"
                        >
                          <CheckCircle2
                            aria-hidden="true"
                            className="mt-0.5 size-4 shrink-0 text-[#541C2C] dark:text-[#D4B05E]"
                            strokeWidth={2}
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </article>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>
    </>
  )
}
