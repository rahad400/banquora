import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { RegisterForm } from "@/components/auth/RegisterForm"
import { IMAGES } from "@/lib/images"

export const metadata: Metadata = {
  title: "Create Your Account | BANQUORA",
  description:
    "Create a BANQUORA customer account to book curated catering packages and manage your events.",
}

export default function RegisterPage() {
  return (
    <section className="grid min-h-screen w-full grid-cols-1 lg:h-screen lg:grid-cols-2 lg:overflow-hidden">
      <div className="relative hidden overflow-hidden bg-[#3B0F1B] lg:flex lg:h-full lg:flex-col lg:justify-between lg:p-8 xl:p-10">
        <Image
          src={IMAGES.authBg}
          alt="Overhead luxury banquet spread prepared by BANQUORA culinary partners"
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
            <span>Host With Confidence</span>
          </p>

          <blockquote className="font-serif text-3xl font-bold leading-snug italic text-[#FAF5ED] xl:text-[34px]">
            &ldquo;From intimate family dinners to grand receptions, every
            detail is served with grace.&rdquo;
          </blockquote>

          <p className="mt-4 text-sm leading-relaxed text-[#FAF5ED]/80">
            No advance payment required &mdash; reserve your catering package
            today and pay in full only after event completion.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center overflow-y-auto bg-background px-4 py-6 sm:px-8 lg:h-full lg:py-4">
        <div className="my-auto w-full max-w-[440px]">
          <RegisterForm />
        </div>
      </div>
    </section>
  )
}
