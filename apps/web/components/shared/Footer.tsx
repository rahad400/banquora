"use client"

import * as React from "react"
import Link from "next/link"
import { Button } from "@workspace/ui/components/button"
import { Reveal } from "@/components/motion/Reveal"
import { BrandLogo } from "./BrandLogo"

interface FooterLink {
  label: string
  href: string
}

const PLATFORM_LINKS: FooterLink[] = [
  { label: "Home", href: "/" },
  { label: "Catering Services", href: "/packages" },
  { label: "Event Categories", href: "/#categories" },
  { label: "About Us", href: "/about" },
]

const PARTNER_LINKS: FooterLink[] = [
  { label: "Become a Partner", href: "/contact" },
  { label: "Quality Standards", href: "/about" },
  { label: "Partner Support", href: "/contact" },
]

const LEGAL_LINKS: FooterLink[] = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Service", href: "/terms" },
]

export function Footer() {
  const [email, setEmail] = React.useState("")
  const [statusMessage, setStatusMessage] = React.useState<string | null>(null)

  function handleSubscribe(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const trimmedEmail = email.trim()
    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      setStatusMessage("Please enter a valid email address.")
      return
    }

    setEmail("")
    setStatusMessage("Thank you for subscribing to Seasonal Dispatch.")
  }

  return (
    <footer className="w-full border-t border-[#C9A24B]/15 bg-[#35121E] text-[#FAF5ED]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <Reveal y={36} duration={0.7}>
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <BrandLogo tone="light" />

              <p className="mt-5 max-w-xs text-sm leading-relaxed text-[#FAF5ED]/80">
                Curated catering and event management for weddings, corporate
                summits, and private feasts.
              </p>

              <address className="mt-5 space-y-1.5 text-sm not-italic text-[#FAF5ED]/75">
                <p>240 Madison Ave, Suite 1400, New York, NY</p>
                <p>+1 (212) 555-0194</p>
                <p>
                  <a
                    href="mailto:hello@banquora.com"
                    className="transition-colors hover:text-[#CEAD62]"
                  >
                    hello@banquora.com
                  </a>
                </p>
              </address>

              <div className="mt-6 flex items-center gap-2.5">
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="BANQUORA on Instagram"
                  className="flex size-9 items-center justify-center rounded-lg border border-[#FAF5ED]/20 text-[#FAF5ED]/85 transition-colors hover:border-[#CEAD62] hover:text-[#CEAD62]"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="size-4"
                  >
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                  </svg>
                </a>

                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="BANQUORA on Facebook"
                  className="flex size-9 items-center justify-center rounded-lg border border-[#FAF5ED]/20 text-[#FAF5ED]/85 transition-colors hover:border-[#CEAD62] hover:text-[#CEAD62]"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="size-4"
                  >
                    <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
                  </svg>
                </a>

                <a
                  href="https://linkedin.com"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="BANQUORA on LinkedIn"
                  className="flex size-9 items-center justify-center rounded-lg border border-[#FAF5ED]/20 text-[#FAF5ED]/85 transition-colors hover:border-[#CEAD62] hover:text-[#CEAD62]"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="size-4"
                  >
                    <path d="M6.94 5a2 2 0 1 1-4-.002 2 2 0 0 1 4 .002zM7 8.48H3V21h4V8.48zm6.32 0H9.34V21h3.94v-6.57c0-3.66 4.77-4 4.77 0V21H22v-7.93c0-6.17-7.06-5.94-8.72-2.91l.04-1.68z" />
                  </svg>
                </a>
              </div>
            </div>

            <div className="lg:col-span-2">
              <h2 className="text-xs font-semibold tracking-[0.16em] text-[#CEAD62] uppercase">
                Platform
              </h2>
              <ul className="mt-4 space-y-3 text-sm text-[#FAF5ED]/80">
                {PLATFORM_LINKS.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="transition-colors hover:text-[#FAF5ED]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-2">
              <h2 className="text-xs font-semibold tracking-[0.16em] text-[#CEAD62] uppercase">
                Partners
              </h2>
              <ul className="mt-4 space-y-3 text-sm text-[#FAF5ED]/80">
                {PARTNER_LINKS.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="transition-colors hover:text-[#FAF5ED]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-4">
              <h2 className="text-xs font-semibold tracking-[0.16em] text-[#CEAD62] uppercase">
                Seasonal Dispatch
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#FAF5ED]/80">
                Receive seasonal tasting invitations and new catering house
                launches.
              </p>

              <form
                onSubmit={handleSubscribe}
                className="mt-5 flex flex-col gap-3 md:flex-row md:gap-2.5"
                noValidate
              >
                <label htmlFor="footer-newsletter-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="footer-newsletter-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value)
                    if (statusMessage) {
                      setStatusMessage(null)
                    }
                  }}
                  placeholder="Enter your email"
                  className="h-12 w-full min-w-0 rounded-lg border border-[#FAF5ED]/20 bg-[#4A222E] px-4 text-base text-[#FAF5ED] placeholder:text-[#FAF5ED]/55 focus:border-[#CEAD62] focus:outline-none focus:ring-2 focus:ring-[#CEAD62]/30 md:h-11 md:flex-1 md:px-3.5 md:text-sm"
                />
                <Button
                  type="submit"
                  className="h-12 w-full shrink-0 rounded-lg bg-[#CEAD62] px-5 text-sm font-semibold text-[#2A1118] hover:bg-[#D9BA73] md:h-11 md:w-auto"
                >
                  Subscribe
                </Button>
              </form>

              {statusMessage && (
                <p
                  role="status"
                  className="mt-2.5 text-xs text-[#CEAD62]"
                >
                  {statusMessage}
                </p>
              )}
            </div>
          </div>
        </Reveal>
      </div>

      <div className="border-t border-[#FAF5ED]/12">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-6 text-xs text-[#FAF5ED]/75 sm:flex-row sm:px-6 lg:px-8">
          <p>&copy; 2026 BANQUORA. All rights reserved.</p>
          <div className="flex items-center gap-6">
            {LEGAL_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="transition-colors hover:text-[#FAF5ED]"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
