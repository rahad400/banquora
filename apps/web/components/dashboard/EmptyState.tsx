import Link from "next/link"
import type { LucideIcon } from "lucide-react"
import { Inbox } from "lucide-react"

interface EmptyStateProps {
  title: string
  description: string
  icon?: LucideIcon
  actionLabel?: string
  actionHref?: string
}

// Reusable empty state: use it when a list has no real data yet.
// Never put fake bookings, payments, or numbers here.
export function EmptyState({
  title,
  description,
  icon: Icon = Inbox,
  actionLabel,
  actionHref,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-[#541C2C]/10 text-[#541C2C] dark:bg-[#C9A24B]/15 dark:text-[#D4B05E]">
        <Icon aria-hidden="true" className="size-5" />
      </span>
      <h2 className="mt-4 font-serif text-xl font-semibold text-foreground">
        {title}
      </h2>
      <p className="mt-1 max-w-md text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>
      {actionLabel && actionHref ? (
        <Link
          href={actionHref}
          className="mt-5 inline-flex h-10 items-center rounded-lg bg-[#541C2C] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#421522] dark:bg-[#7D2940] dark:hover:bg-[#91314B]"
        >
          {actionLabel}
        </Link>
      ) : null}
    </div>
  )
}
