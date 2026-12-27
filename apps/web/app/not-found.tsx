import Link from "next/link"
import { Home } from "lucide-react"
import { Reveal } from "@/components/motion/Reveal"

// Global 404 page. Next.js shows this for unknown routes.
export default function NotFound() {
  return (
    <section className="flex w-full items-center bg-[#F3EBDD] py-20 dark:bg-[#211217] sm:py-28">
      <div className="mx-auto w-full max-w-3xl px-4 text-center sm:px-6 lg:px-8">
        <Reveal y={16} duration={0.55}>
          <p className="flex items-center justify-center gap-3 text-xs font-semibold tracking-[0.16em] text-[#7A5432] uppercase dark:text-[#D4B05E]">
            <span aria-hidden="true" className="inline-block h-[1.5px] w-7 bg-[#C9A24B]" />
            <span>Page Not Found</span>
            <span aria-hidden="true" className="inline-block h-[1.5px] w-7 bg-[#C9A24B]" />
          </p>
          <p className="mt-5 font-serif text-7xl font-bold tracking-tight text-[#541C2C] dark:text-[#FAF5ED] sm:text-8xl">
            4<span className="text-[#C9A24B]">0</span>4
          </p>
          <h1 className="mt-3 font-serif text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            This banquet table is empty
          </h1>
          <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-muted-foreground">
            The page or catering package you are looking for may have moved, or
            the link is no longer available. Let us guide you back.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/"
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#C9A24B] px-5 text-sm font-semibold text-[#35121E] transition-colors hover:bg-[#D4B05E]"
            >
              <Home aria-hidden="true" className="size-4" />
              Back to Home
            </Link>
            <Link
              href="/packages"
              className="inline-flex h-11 items-center rounded-lg border border-[#541C2C]/40 bg-card px-5 text-sm font-semibold text-[#541C2C] transition-colors hover:border-[#C9A24B] dark:text-[#D4B05E]"
            >
              Explore Catering Services
            </Link>
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2 text-xs">
            <span className="font-semibold tracking-wide text-muted-foreground uppercase">
              Popular right now:
            </span>
            <Link href="/packages" className="rounded-full border border-border bg-card px-3 py-1.5 font-medium hover:border-[#C9A24B]/60">
              Wedding Catering
            </Link>
            <Link href="/packages" className="rounded-full border border-border bg-card px-3 py-1.5 font-medium hover:border-[#C9A24B]/60">
              Corporate Catering
            </Link>
            <Link href="/ai-assistant" className="rounded-full border border-border bg-card px-3 py-1.5 font-medium hover:border-[#C9A24B]/60">
              Ask AI Assistant
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
