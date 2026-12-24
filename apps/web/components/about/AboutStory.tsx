import Image from "next/image"
import { Reveal } from "@/components/motion/Reveal"
import { IMAGES } from "@/lib/images"

interface StatItem {
  value: string
  label: string
}

const STATS: StatItem[] = [
  { value: "1,450+", label: "Events Completed" },
  { value: "85+", label: "Verified Caterers" },
  { value: "98%", label: "Happy Customers" },
  { value: "12+", label: "Cities Served" },
]

export function AboutStory() {
  return (
    <>
      <section
        aria-labelledby="about-origin-heading"
        className="w-full bg-background py-20 lg:py-24"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <Reveal y={20}>
            <div className="group overflow-hidden rounded-2xl border border-border bg-card p-2.5 shadow-sm">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl">
                <Image
                  src={IMAGES.aboutTeam}
                  alt="BANQUORA partner chefs preparing plated courses in a commercial kitchen"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.1} y={20}>
            <p className="text-xs font-semibold tracking-[0.16em] text-[#7A5432] uppercase dark:text-[#D4B05E]">
              Our Origin
            </p>
            <h2
              id="about-origin-heading"
              className="mt-2 font-serif text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
            >
              Hospitality Built on Trust
            </h2>
            <p className="mt-5 text-base leading-relaxed text-muted-foreground">
              Planning a milestone wedding or executive gala used to mean weeks
              of fragmented phone calls, unclear per-plate costs, and unverified
              kitchen standards.
            </p>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              BANQUORA brings together heritage kitchens and contemporary
              culinary studios on one curated platform&mdash;with fixed USD
              pricing, audited food safety, and payment collected only after
              your event concludes.
            </p>
          </Reveal>
        </div>
      </section>

      <section
        aria-label="BANQUORA platform highlights"
        className="w-full bg-[#35121E] py-14 text-[#FAF5ED]"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 sm:px-6 lg:grid-cols-4 lg:px-8">
          {STATS.map((stat, index) => (
            <Reveal
              key={stat.label}
              delay={Math.min(index, 5) * 0.06}
              y={16}
              className="text-center"
            >
              <p className="font-serif text-3xl font-bold text-[#CEAD62] sm:text-4xl">
                {stat.value}
              </p>
              <p className="mt-2 text-sm text-[#FAF5ED]/80">{stat.label}</p>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  )
}
