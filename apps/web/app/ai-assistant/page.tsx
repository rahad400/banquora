import type { Metadata } from "next"
import { AiChat } from "@/components/ai/AiChat"
import { Reveal } from "@/components/motion/Reveal"

export const metadata: Metadata = {
  title: "AI Catering Assistant | BANQUORA",
  description:
    "Plan your event menu and USD budget with the BANQUORA catering assistant.",
}

export default function AiAssistantPage() {
  return (
    <section className="w-full bg-[#F3EBDD] py-12 dark:bg-[#211217] sm:py-16">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <Reveal y={16} duration={0.55}>
          <p className="flex items-center gap-3 text-xs font-semibold tracking-[0.16em] text-[#7A5432] uppercase dark:text-[#D4B05E]">
            <span aria-hidden="true" className="inline-block h-[1.5px] w-7 bg-[#C9A24B]" />
            <span>Curated Catering</span>
          </p>
          <h1 className="mt-3 font-serif text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            AI Catering Assistant
          </h1>
          <p className="mt-3 max-w-xl text-base leading-relaxed text-muted-foreground">
            Tell us your event type, guest count, and budget in USD. Pay only
            after your event is completed — no advance payment.
          </p>
        </Reveal>

        <Reveal y={16} duration={0.55} delay={0.08} className="mt-8">
          <AiChat />
        </Reveal>
      </div>
    </section>
  )
}
