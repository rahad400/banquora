import { Star } from "lucide-react"
import { Reveal } from "@/components/motion/Reveal"

interface TestimonialItem {
  quote: string
  author: string
  eventInfo: string
  rating: number
}

const TESTIMONIALS: TestimonialItem[] = [
  {
    quote:
      "Every guest at our reception asked about the signature banquet spread and service team. Our concierge handled 350 plates without a single delay.",
    author: "Nadia Al-Mansoor",
    eventInfo: "Wedding Reception, London",
    rating: 5,
  },
  {
    quote:
      "Transparent USD invoicing and punctual setup made BANQUORA our go-to partner for quarterly board dinners and annual leadership summits.",
    author: "Daniel Brooks",
    eventInfo: "VP Operations, New York",
    rating: 5,
  },
  {
    quote:
      "For my parents' 40th anniversary, we booked an intimate 45-guest family dinner. The table styling felt like a private fine-dining room.",
    author: "Mei-Ling Tan",
    eventInfo: "Family Celebration, Singapore",
    rating: 5,
  },
]

export function TrustedHosts() {
  return (
    <section
      id="testimonials"
      aria-labelledby="trusted-hosts-heading"
      className="w-full bg-[#35121E] py-20 text-[#FAF5ED] lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <p className="text-xs font-semibold tracking-[0.16em] text-[#CEAD62] uppercase">
            Host Stories
          </p>
          <h2
            id="trusted-hosts-heading"
            className="mt-2 font-serif text-3xl font-bold tracking-tight text-[#FAF5ED] sm:text-4xl"
          >
            Trusted by Discerning Hosts
          </h2>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {TESTIMONIALS.map((item, index) => (
            <Reveal key={item.author} delay={index * 0.1} y={36} className="h-full">
              <article
                className={`flex h-full flex-col justify-between rounded-xl border bg-[#48202D]/85 p-7 transition-all duration-500 hover:-translate-y-1 hover:border-[#CEAD62]/45 hover:shadow-lg active:-translate-y-1 active:border-[#CEAD62]/45 active:shadow-lg ${
                  index === 1
                    ? "border-[#CEAD62]/50 shadow-lg lg:scale-[1.03]"
                    : "border-[#FAF5ED]/15 lg:scale-[0.98]"
                }`}
              >
                <div>
                  <div
                    aria-label={`${item.rating} out of 5 stars`}
                    className="flex items-center gap-1"
                  >
                    {Array.from({ length: item.rating }).map((_, starIndex) => (
                      <Star
                        key={starIndex}
                        aria-hidden="true"
                        className="size-4 text-[#CEAD62]"
                        strokeWidth={1.8}
                      />
                    ))}
                  </div>

                  <blockquote className="mt-5 text-[15px] leading-relaxed text-[#FAF5ED]/90">
                    &ldquo;{item.quote}&rdquo;
                  </blockquote>
                </div>

                <footer className="mt-6 border-t border-[#FAF5ED]/12 pt-5">
                  <p className="text-sm font-semibold text-[#FAF5ED]">
                    {item.author}
                  </p>
                  <p className="mt-0.5 text-xs text-[#FAF5ED]/70">
                    {item.eventInfo}
                  </p>
                </footer>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
