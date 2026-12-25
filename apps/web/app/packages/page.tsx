import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Catering Services | BANQUORA",
  description: "BANQUORA catering services.",
}

export default function PackagesPage() {
  return (
    <section className="w-full bg-background py-16 sm:py-20">
      <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
        <h1 className="font-serif text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
          Catering Services
        </h1>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground">
          No catering packages yet.
        </p>
      </div>
    </section>
  )
}
