"use client"

import * as React from "react"
import { ChevronDown } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"
import { Reveal } from "@/components/motion/Reveal"

interface FaqItem {
  question: string
  answer: string
}

const FAQ_ITEMS: FaqItem[] = [
  {
    question: "How does payment work when booking a catering package?",
    answer:
      "BANQUORA requires no advance payment. Every package has a fixed, transparent per-person price in USD, and you pay in full via Secure Checkout only after your event is completed.",
  },
  {
    question: "How far in advance should I book my event?",
    answer:
      "We recommend booking at least 2 to 4 weeks ahead for weddings and large corporate galas, and 5 to 7 days in advance for intimate family or office gatherings.",
  },
  {
    question: "Can I request dietary adjustments for my guests?",
    answer:
      "Yes. You can note vegetarian, vegan, gluten-free, nut-free, or halal requirements when submitting your booking request so the partner kitchen prepares accordingly.",
  },
  {
    question: "How can a catering business become a BANQUORA partner?",
    answer:
      "Write Partner Application as the subject in the contact form above, with your culinary house details, kitchen license information, and sample per-plate menus. Our onboarding team reviews applications within two business days.",
  },
]

export function ContactFaq() {
  const [openIndex, setOpenIndex] = React.useState<number | null>(null)

  function handleToggle(index: number) {
    setOpenIndex((prev) => (prev === index ? null : index))
  }

  return (
    <section
      aria-labelledby="contact-faq-heading"
      className="w-full border-t border-border bg-[#F3EBDD] px-4 py-16 sm:px-6 lg:px-8 dark:bg-[#211217] lg:py-20"
    >
      <div className="mx-auto w-full max-w-4xl">
        <Reveal className="text-center">
          <p className="text-xs font-semibold tracking-[0.16em] text-[#7A5432] uppercase dark:text-[#D4B05E]">
            Quick Answers
          </p>
          <h2
            id="contact-faq-heading"
            className="mt-2 font-serif text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
          >
            Frequently Asked Questions
          </h2>
        </Reveal>

        <div className="mt-10 space-y-3">
          {FAQ_ITEMS.map((item, index) => {
            const isOpen = openIndex === index

            return (
              <Reveal key={item.question} delay={Math.min(index, 5) * 0.05} y={14}>
                <div className="overflow-hidden rounded-xl border border-border bg-card transition-colors duration-200 hover:border-[#C9A24B]/50">
                  <button
                    type="button"
                    id={`contact-faq-button-${index}`}
                    aria-expanded={isOpen}
                    aria-controls={`contact-faq-panel-${index}`}
                    onClick={() => handleToggle(index)}
                    className="flex min-h-11 w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C9A24B]/40 sm:px-6 sm:py-5 sm:text-[15px]"
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      aria-hidden="true"
                      className={cn(
                        "size-4 shrink-0 text-[#541C2C] transition-transform duration-200 dark:text-[#D4B05E]",
                        isOpen && "rotate-180"
                      )}
                    />
                  </button>

                  {isOpen && (
                    <div
                      id={`contact-faq-panel-${index}`}
                      role="region"
                      aria-labelledby={`contact-faq-button-${index}`}
                    >
                      <p className="border-t border-border px-5 pt-4 pb-5 text-sm leading-relaxed text-muted-foreground sm:px-6">
                        {item.answer}
                      </p>
                    </div>
                  )}
                </div>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
