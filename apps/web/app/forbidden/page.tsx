import type { Metadata } from "next"
import Link from "next/link"
import { Home, Lock } from "lucide-react"
import { Reveal } from "@/components/motion/Reveal"

export const metadata: Metadata = {
  title: "Access Restricted | BANQUORA",
  description: "You do not have permission to view this BANQUORA page.",
}

// 403 page (fig screen 10). Next.js has no automatic 403 route,
// so role guards can redirect here explicitly: redirect("/forbidden").
export default function ForbiddenPage() {
  return (
    <section className="w-full bg-[#F3EBDD] py-16 dark:bg-[#211217] sm:py-24">
      <div className="mx-auto max-w-2xl px-4 text-center sm:px-6">
        <Reveal y={16} duration={0.55}>
          <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-[#541C2C]/10 text-[#541C2C] dark:bg-[#C9A24B]/15 dark:text-[#D4B05E]">
            <Lock aria-hidden="true" className="size-6" />
          </span>
          <p className="mt-5 text-xs font-semibold tracking-[0.16em] text-[#7A5432] uppercase dark:text-[#D4B05E]">
            403 · Access Restricted
          </p>
          <h1 className="mt-2 font-serif text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            This area is for another role
          </h1>
          <p className="mx-auto mt-3 max-w-md text-base leading-relaxed text-muted-foreground">
            Your account does not have permission to view this page. Sign in
            with the right account, or return to the homepage.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              href="/"
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#541C2C] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#421522] dark:bg-[#7D2940] dark:hover:bg-[#91314B]"
            >
              <Home aria-hidden="true" className="size-4" />
              Back to Home
            </Link>
            <Link
              href="/login"
              className="inline-flex h-11 items-center rounded-lg border border-[#541C2C]/40 bg-card px-5 text-sm font-semibold text-[#541C2C] transition-colors hover:border-[#C9A24B] dark:text-[#D4B05E]"
            >
              Sign In
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
