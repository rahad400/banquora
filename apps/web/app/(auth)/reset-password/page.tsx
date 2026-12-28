import { Suspense } from "react"
import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm"
import { IMAGES } from "@/lib/images"

export const metadata: Metadata = {
  title: "Reset Password | BANQUORA",
  description: "Set a new password for your BANQUORA account.",
}

export default function ResetPasswordPage() {
  return (
    <section className="grid min-h-screen w-full grid-cols-1 lg:h-screen lg:grid-cols-2 lg:overflow-hidden">
      <div className="relative hidden overflow-hidden bg-[#3B0F1B] lg:flex lg:h-full lg:flex-col lg:justify-between lg:p-8 xl:p-10">
        <Image
          src={IMAGES.loginBg}
          alt="Elegant BANQUORA banquet dining prepared by culinary partners"
          fill
          priority
          sizes="50vw"
          className="object-cover object-center"
        />

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#3B0F1B]/95 via-[#4A1423]/45 to-[#3B0F1B]/20"
        />

        <div className="relative z-10">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg bg-[#35121E]/75 px-3.5 py-2 text-xs font-medium text-[#FAF5ED] backdrop-blur-xs transition-colors hover:bg-[#35121E]"
          >
            <ArrowLeft aria-hidden="true" className="size-3.5" />
            <span>Back to BANQUORA</span>
          </Link>
        </div>

        <div className="relative z-10 max-w-lg">
          <p className="mb-3 flex items-center gap-3 text-[11px] font-semibold tracking-[0.18em] text-[#CEAD62] uppercase">
            <span
              aria-hidden="true"
              className="inline-block h-[1.5px] w-7 bg-[#CEAD62]"
            />
            <span>Curated Hospitality</span>
          </p>

          <blockquote className="font-serif text-3xl leading-snug font-bold text-[#FAF5ED] italic xl:text-[34px]">
            &ldquo;Every gathering deserves a table remembered long after the
            final course.&rdquo;
          </blockquote>

          <p className="mt-4 text-sm leading-relaxed text-[#FAF5ED]/80">
            Transparent USD per-plate pricing, vetted culinary houses, and
            dedicated coordination for events worldwide.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center overflow-y-auto bg-background px-4 py-6 sm:px-8 lg:h-full lg:py-4">
        <div className="my-auto w-full max-w-[440px]">
          {/* Form URL theke token pore, tai Suspense lagbe. */}
          <Suspense fallback={null}>
            <ResetPasswordForm />
          </Suspense>
        </div>
      </div>
    </section>
  )
}
