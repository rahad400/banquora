import Image from "next/image"
import Link from "next/link"
import { buttonVariants } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import { Reveal } from "@/components/motion/Reveal"
import { IMAGES } from "@/lib/images"

interface TeamMember {
  name: string
  role: string
  bio: string
  image: string
}

const LEADERSHIP_TEAM: TeamMember[] = [
  {
    name: "Chef Tariq Mahmud",
    role: "Culinary Standards Lead",
    bio: "22 years leading five-star banquet kitchens; oversees partner kitchen audits and recipe authenticity.",
    image: IMAGES.aboutLeaderTariq,
  },
  {
    name: "Chef Farhana Kabir",
    role: "Executive Tasting Director",
    bio: "Curates seasonal menu pairings and leads private pre-event tasting sessions for hosts.",
    image: IMAGES.aboutLeaderFarhana,
  },
  {
    name: "Salma Hasan",
    role: "Head of Event Operations",
    bio: "Directs our concierge captains and on-site hospitality logistics across every city we serve.",
    image: IMAGES.aboutLeaderSalma,
  },
]

export function AboutTeam() {
  return (
    <>
      <section
        aria-labelledby="about-team-heading"
        className="w-full bg-[#F5EFE6] py-20 dark:bg-[#211217] lg:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <p className="text-xs font-semibold tracking-[0.16em] text-[#7A5432] uppercase dark:text-[#D4B05E]">
              Culinary Leadership
            </p>
            <h2
              id="about-team-heading"
              className="mt-2 font-serif text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
            >
              Meet the People Behind the Feast
            </h2>
          </Reveal>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {LEADERSHIP_TEAM.map((member, index) => (
              <Reveal
              key={member.name}
              delay={Math.min(index, 5) * 0.06}
              y={18}
              className="h-full"
            >
                <article className="group h-full overflow-hidden rounded-xl border border-border bg-card transition-all duration-200 hover:-translate-y-1 hover:border-[#C9A24B]/50 hover:shadow-md active:-translate-y-1 active:border-[#C9A24B]/50 active:shadow-md">
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
                    <Image
                      src={member.image}
                      alt={`${member.name}, ${member.role}`}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover object-top transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-6">
                    <h3 className="font-serif text-xl font-bold text-foreground">
                      {member.name}
                    </h3>
                    <p className="mt-1 text-xs font-semibold text-[#8C6A34] dark:text-[#D4B05E]">
                      {member.role}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                      {member.bio}
                    </p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section
        aria-labelledby="about-cta-heading"
        className="w-full bg-[#541C2C] py-16 text-[#FAF5ED] lg:py-20"
      >
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-4 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <Reveal className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.16em] text-[#CEAD62] uppercase">
              Ready to Host
            </p>
            <h2
              id="about-cta-heading"
              className="mt-3 font-serif text-3xl font-bold leading-[1.12] tracking-tight text-[#FAF5ED] sm:text-4xl lg:text-[42px]"
            >
              Plan Your Next Gathering
              <span className="block">with BANQUORA</span>
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#FAF5ED]/85">
              Browse verified catering packages with transparent per-person USD
              pricing and zero advance payment.
            </p>
          </Reveal>

          <Reveal delay={0.1} y={16} className="w-full shrink-0 sm:w-auto">
            <Link
              href="/packages"
              className={cn(
                buttonVariants({ variant: "default" }),
                "h-12 w-full rounded-lg bg-[#CEAD62] px-7 text-sm font-semibold text-[#2A1118] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#D9BA73] active:scale-[0.98] sm:w-auto"
              )}
            >
              Explore Catering Services
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  )
}
