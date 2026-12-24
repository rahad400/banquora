import { Reveal } from "@/components/motion/Reveal"

interface StepItem {
  number: string
  title: string
  description: string
}

const STEPS: StepItem[] = [
  {
    number: "01",
    title: "Browse Curated Menus",
    description:
      "Explore vetted catering packages with clear per-person pricing in USD and real course breakdowns.",
  },
  {
    number: "02",
    title: "Tailor Guest Count",
    description:
      "Select your event date, venue location, and guest count, or request dietary adjustments.",
  },
  {
    number: "03",
    title: "Confirm & Prepare",
    description:
      "Submit your booking request with zero advance payment and coordinate menu details directly with your caterer.",
  },
  {
    number: "04",
    title: "Host & Pay After",
    description:
      "Our dedicated event team oversees kitchen arrival, table styling, and service — pay securely only after your event is completed.",
  },
]

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="w-full border-y border-border bg-[#F5EFE6] py-20 dark:bg-[#211217] lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <p className="text-xs font-semibold tracking-[0.16em] text-[#7A5432] uppercase dark:text-[#D4B05E]">
            Simple Planning
          </p>
          <h2
            id="how-it-works-heading"
            className="mt-2 font-serif text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
          >
            How It Works
          </h2>
        </Reveal>

        <ol className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-7">
          {STEPS.map((step, index) => (
            <li key={step.number}>
              <Reveal
                delay={index * 0.08}
                y={18}
                className="border-t-[1.5px] border-[#C9A24B] pt-6"
              >
                <span
                  aria-hidden="true"
                  className="font-serif text-xl font-semibold text-[#8C6A34] dark:text-[#D4B05E]"
                >
                  {step.number}
                </span>
                <h3 className="mt-3 text-lg font-semibold text-foreground">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
