import Link from "next/link"
import { buttonVariants } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import { Reveal } from "@/components/motion/Reveal"

export function PartnerCta() {
  return (
    <section
      id="become-partner"
      aria-labelledby="partner-cta-heading"
      className="w-full bg-[#541C2C] py-16 text-[#FAF5ED] lg:py-20"
    >
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-4 sm:px-6 lg:flex-row lg:items-center lg:px-8">
        <Reveal className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.16em] text-[#CEAD62] uppercase">
            For Culinary Houses &amp; Caterers
          </p>
          <h2
            id="partner-cta-heading"
            className="mt-3 font-serif text-3xl font-bold leading-[1.12] tracking-tight text-[#FAF5ED] sm:text-4xl lg:text-[42px]"
          >
            Grow Your Catering
            <span className="block">Business with BANQUORA</span>
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-[#FAF5ED]/85">
            Connect with high-intent wedding, corporate, and private hosts
            worldwide while we streamline bookings and payouts.
          </p>
        </Reveal>

        <Reveal delay={0.18} y={28} className="w-full shrink-0 sm:w-auto">
          <Link
            href="/contact"
            className={cn(
              buttonVariants({ variant: "default" }),
              "h-12 w-full rounded-lg bg-[#CEAD62] px-7 text-sm font-semibold text-[#2A1118] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#D9BA73] active:scale-[0.98] sm:w-auto"
            )}
          >
            Become a Catering Partner
          </Link>
        </Reveal>
      </div>
    </section>
  )
}
