import type { Metadata } from "next"
import type { LucideIcon } from "lucide-react"
import Link from "next/link"
import {
  ArrowRight,
  Clock,
  Mail,
  MapPin,
  Phone,
  Store,
} from "lucide-react"
import type { ComponentType } from "react"
import {
  FacebookIcon,
  InstagramIcon,
  LinkedinIcon,
  type SocialIconProps,
} from "@/components/contact/SocialIcons"
import { ContactFaq } from "@/components/contact/ContactFaq"
import { ContactForm } from "@/components/contact/ContactForm"
import { Reveal } from "@/components/motion/Reveal"

export const metadata: Metadata = {
  title: "Contact  | BANQUORA",
  description:
    "Reach the BANQUORA event concierge for booking guidance, tasting schedules, or catering partner onboarding.",
}

interface ContactInfoCard {
  label: string
  value: string
  href?: string
  icon: LucideIcon
}

const CONTACT_CARDS: ContactInfoCard[] = [
  {
    label: "Email",
    value: "hello@banquora.com",
    href: "mailto:hello@banquora.com",
    icon: Mail,
  },
  {
    label: "Phone",
    value: "+1 (212) 555-0194",
    href: "tel:+12125550194",
    icon: Phone,
  },
  {
    label: "Address",
    value: "240 Madison Ave, Suite 1400, New York, NY",
    icon: MapPin,
  },
  {
    label: "Operating Hours",
    value: "Mon – Sun, 9:00 AM – 8:00 PM",
    icon: Clock,
  },
]

interface SocialLink {
  label: string
  href: string
  icon: ComponentType<SocialIconProps>
}

// Placeholder profile URLs — replace with the real BANQUORA profiles.
const SOCIAL_LINKS: SocialLink[] = [
  { label: "Instagram", href: "https://instagram.com", icon: InstagramIcon },
  { label: "Facebook", href: "https://facebook.com", icon: FacebookIcon },
  { label: "LinkedIn", href: "https://linkedin.com", icon: LinkedinIcon },
]

export default function ContactPage() {
  return (
    <>
      <section
        aria-labelledby="contact-page-heading"
        className="w-full border-b border-border bg-[#FAF5ED] py-14 dark:bg-[#211217] sm:py-16 lg:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-2xl">
            <p className="flex items-center gap-3 text-xs font-semibold tracking-[0.16em] text-[#7A5432] uppercase dark:text-[#D4B05E]">
              <span
                aria-hidden="true"
                className="inline-block h-[1.5px] w-7 bg-[#C9A24B]"
              />
              <span>Concierge &amp; Inquiries</span>
            </p>
            <h1
              id="contact-page-heading"
              className="mt-3 font-serif text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl"
            >
              Contact Us
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
              Reach our global event concierge for booking guidance, tasting
              schedules, or catering partner onboarding.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="w-full bg-[#FAF5ED] py-12 dark:bg-[#211217] sm:py-16 lg:py-20">
        <div className="mx-auto flex max-w-7xl flex-col items-start gap-8 px-4 sm:px-6 lg:flex-row lg:px-8">
          <div className="w-full min-w-0 space-y-4 lg:w-2/5 lg:shrink-0">
            <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2">
              {CONTACT_CARDS.map((card, index) => {
                const Icon = card.icon

                return (
                  <Reveal key={card.label} delay={Math.min(index, 5) * 0.05} y={16} className="h-full">
                    <div className="h-full rounded-xl border border-border bg-card p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C9A24B]/50 hover:shadow-sm active:-translate-y-0.5">
                      <span
                        aria-hidden="true"
                        className="flex size-9 items-center justify-center rounded-lg bg-[#F8ECEE] text-[#541C2C] dark:bg-[#2F1921] dark:text-[#D4B05E]"
                      >
                        <Icon className="size-4" strokeWidth={1.9} />
                      </span>
                      <p className="mt-4 text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                        {card.label}
                      </p>
                      {card.href ? (
                        <a
                          href={card.href}
                          className="mt-1 block py-1 text-sm font-medium break-words text-foreground transition-colors hover:text-[#541C2C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A24B]/40 dark:hover:text-[#D4B05E]"
                        >
                          {card.value}
                        </a>
                      ) : (
                        <p className="mt-1 py-1 text-sm font-medium leading-snug break-words text-foreground">
                          {card.value}
                        </p>
                      )}
                    </div>
                  </Reveal>
                )
              })}
            </div>

            <Reveal delay={0.18} y={16}>
              <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 min-[420px]:flex-row min-[420px]:items-center min-[420px]:justify-between">
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    Follow BANQUORA
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Seasonal menus &amp; event showcases
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {SOCIAL_LINKS.map((social) => {
                    const SocialIcon = social.icon

                    return (
                      <a
                        key={social.label}
                        href={social.href}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`BANQUORA on ${social.label}`}
                        className="flex size-11 items-center justify-center rounded-lg border border-border bg-[#FAF5ED] text-foreground/80 transition-colors hover:border-[#C9A24B] hover:text-[#541C2C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A24B]/40 dark:bg-background dark:hover:text-[#D4B05E]"
                      >
                        <SocialIcon aria-hidden="true" className="size-4" />
                      </a>
                    )
                  })}
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.22} y={16}>
              <div className="rounded-xl border border-[#C9A24B]/45 bg-[#F5EFE6] p-6 dark:bg-[#2A171E]">
                <div className="flex items-center gap-2.5 text-[#541C2C] dark:text-[#D4B05E]">
                  <Store aria-hidden="true" className="size-4" strokeWidth={2} />
                  <h2 className="font-serif text-lg font-bold text-foreground">
                    For Catering Businesses
                  </h2>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                  Want to list your culinary house on BANQUORA? Select{" "}
                  <strong className="font-semibold text-foreground">
                    Partner Application
                  </strong>{" "}
                  in the form or write to our onboarding desk with your kitchen
                  license and sample per-plate menus.
                </p>
                <Link
                  href="/about#standards"
                  className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[#541C2C] transition-colors hover:text-[#7A2840] dark:text-[#D4B05E] dark:hover:text-[#E6C77A]"
                >
                  <span>Explore Partner Benefits</span>
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.1} y={18} className="w-full min-w-0 lg:flex-1">
            <ContactForm />
          </Reveal>
        </div>
      </section>

      <ContactFaq />
    </>
  )
}
