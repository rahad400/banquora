"use client"

// Admin dashboard-er shared UI — Figma frame 27-34 er common ongsho.
// Heading, KPI card, status pill, table shell, pagination, dialog
// ek jaygay thakle 8 ta admin page ek-i rokom dekhabe.

import * as React from "react"
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  MoreHorizontal,
  X,
} from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"

// ------------------------------------------------------------
// Chhoto helper: taka, date, naam-er initials
// ------------------------------------------------------------

export function formatMoney(amount: number): string {
  return `$${Math.round(amount).toLocaleString("en-US")}`
}

export function formatDate(value?: string | null): string {
  if (!value) return "—"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "—"
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
}

export function getInitials(name?: string | null): string {
  if (!name) return "?"
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "?"
  if (parts.length === 1) return (parts[0] ?? "?").slice(0, 2).toUpperCase()
  return `${parts[0]?.[0] ?? ""}${parts[parts.length - 1]?.[0] ?? ""}`.toUpperCase()
}

// ------------------------------------------------------------
// Page heading: eyebrow + boro serif title + description + right badge/button
// ------------------------------------------------------------

export function AdminHeading({
  eyebrow,
  title,
  description,
  right,
}: {
  eyebrow: string
  title: string
  description: string
  right?: React.ReactNode
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0">
        <p className="text-xs font-bold tracking-[0.2em] text-[#A8843C] uppercase dark:text-[#C8A46A]">
          {eyebrow}
        </p>
        <h1 className="mt-1 font-serif text-3xl font-bold tracking-tight sm:text-4xl">
          {title}
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">
          {description}
        </p>
      </div>
      {right}
    </div>
  )
}

// Heading-er dan pasher chhoto pill badge (Figma-te prottek page-e ache)
export function AdminBadge({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-xl border border-[#E5D8C8] bg-card px-4 py-2.5 text-xs font-semibold dark:border-border">
      {children}
    </span>
  )
}

// ------------------------------------------------------------
// KPI card: label + icon box + boro number + chhoto subtext
// ------------------------------------------------------------

export function AdminKpiCard({
  label,
  value,
  subtext,
  icon: Icon,
  tone = "cream",
}: {
  label: string
  value: string
  subtext?: string
  icon: React.ComponentType<{ className?: string }>
  tone?: "cream" | "rose" | "burgundy"
}) {
  return (
    <div className="rounded-2xl border border-[#E5D8C8] bg-card p-5 shadow-[0_1px_2px_rgba(53,18,30,0.05)] dark:border-border">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
          {label}
        </p>
        <span
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-lg",
            tone === "burgundy"
              ? "bg-[#541C2C] text-[#E5C77B]"
              : tone === "rose"
                ? "bg-[#F7E3E6] text-[#541C2C] dark:bg-[#541C2C]/40 dark:text-[#E5C77B]"
                : "bg-[#F3EBDD] text-[#541C2C] dark:bg-[#35121E] dark:text-[#E5C77B]"
          )}
        >
          <Icon className="size-4" />
        </span>
      </div>
      <p className="mt-2 font-serif text-3xl font-bold">{value}</p>
      {subtext ? (
        <p className="mt-1 text-xs text-muted-foreground">{subtext}</p>
      ) : null}
    </div>
  )
}

// ------------------------------------------------------------
// Status pill: booking/payment/user status-er rong ek jaygay
// ------------------------------------------------------------

const PILL_STYLES: Record<string, string> = {
  Completed: "bg-[#541C2C] text-[#FAF5ED]",
  Confirmed:
    "bg-[#F7E3E6] text-[#7D2940] dark:bg-[#541C2C]/50 dark:text-[#F0C9D2]",
  Pending:
    "bg-[#FBEED3] text-[#8A6A1F] dark:bg-[#C8A46A]/20 dark:text-[#E5C77B]",
  "Pending Approval":
    "bg-[#FBEED3] text-[#8A6A1F] dark:bg-[#C8A46A]/20 dark:text-[#E5C77B]",
  Preparation: "bg-[#35121E] text-[#E5C77B]",
  "In Progress": "bg-[#35121E] text-[#E5C77B]",
  Rejected: "bg-[#F3E4E4] text-[#9B2C2C] dark:bg-red-950/60 dark:text-red-300",
  Cancelled: "bg-muted text-muted-foreground",
  Paid: "bg-[#F7E3E6] text-[#7D2940] dark:bg-[#541C2C]/50 dark:text-[#F0C9D2]",
  Successful:
    "bg-[#F7E3E6] text-[#7D2940] dark:bg-[#541C2C]/50 dark:text-[#F0C9D2]",
  "Awaiting Payment":
    "bg-[#FBEED3] text-[#8A6A1F] dark:bg-[#C8A46A]/20 dark:text-[#E5C77B]",
  "Not Due": "border border-border bg-transparent text-muted-foreground",
  Failed: "bg-[#B91C1C] text-white",
  Refunded: "bg-muted text-muted-foreground",
  Active:
    "bg-[#F7E3E6] text-[#7D2940] dark:bg-[#541C2C]/50 dark:text-[#F0C9D2]",
  Published:
    "bg-[#F7E3E6] text-[#7D2940] dark:bg-[#541C2C]/50 dark:text-[#F0C9D2]",
  Hidden:
    "bg-[#FBEED3] text-[#8A6A1F] dark:bg-[#C8A46A]/20 dark:text-[#E5C77B]",
  Deactivated: "bg-muted text-muted-foreground",
  Admin: "bg-[#35121E] text-[#E5C77B]",
  "Platform Admin":
    "bg-[#FBEED3] text-[#8A6A1F] dark:bg-[#C8A46A]/20 dark:text-[#E5C77B]",
  Customer:
    "bg-[#F7E3E6] text-[#7D2940] dark:bg-[#541C2C]/50 dark:text-[#F0C9D2]",
  "Catering Manager":
    "bg-[#FBEED3] text-[#8A6A1F] dark:bg-[#C8A46A]/20 dark:text-[#E5C77B]",
}

export function StatusPill({ label }: { label: string }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap",
        PILL_STYLES[label] ?? "bg-muted text-muted-foreground"
      )}
    >
      {label}
    </span>
  )
}

// ------------------------------------------------------------
// Avatar: photo thakle photo, na thakle initials (Rahad-er rule)
// ------------------------------------------------------------

export function AdminAvatar({
  name,
  imageUrl,
  size = "md",
}: {
  name?: string | null
  imageUrl?: string | null
  size?: "md" | "lg"
}) {
  const [imageFailed, setImageFailed] = React.useState(false)
  const sizeClass = size === "lg" ? "size-16 text-lg" : "size-10 text-xs"

  if (imageUrl && !imageFailed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={imageUrl}
        alt={name ?? "User"}
        onError={() => setImageFailed(true)}
        className={cn(
          "shrink-0 rounded-full border border-[#E5D8C8] object-cover dark:border-border",
          sizeClass
        )}
      />
    )
  }
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full border border-[#E5D8C8] bg-[#F3EBDD] font-bold text-[#541C2C] dark:border-border dark:bg-[#35121E] dark:text-[#E5C77B]",
        sizeClass
      )}
    >
      {getInitials(name)}
    </span>
  )
}

// ------------------------------------------------------------
// Table card: table sobsomoy card-er vitore, mobile-e card-er
// vitorei scroll hobe (page scroll hobe na)
// ------------------------------------------------------------

export function AdminTable({
  columns,
  children,
  emptyTitle,
  emptyDescription,
  isEmpty,
}: {
  columns: string[]
  children?: React.ReactNode
  emptyTitle: string
  emptyDescription: string
  isEmpty: boolean
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#E5D8C8] bg-card dark:border-border">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead>
            <tr className="border-b border-[#E5D8C8] bg-[#FAF5ED] dark:border-border dark:bg-white/5">
              {columns.map((column, index) => (
                <th
                  key={column}
                  className={cn(
                    "px-4 py-3 text-[11px] font-bold tracking-wider whitespace-nowrap text-muted-foreground uppercase",
                    index === columns.length - 1 && "text-right"
                  )}
                >
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFE6D8] dark:divide-border">
            {isEmpty ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-14 text-center">
                  <p className="font-serif text-lg font-semibold">
                    {emptyTitle}
                  </p>
                  <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
                    {emptyDescription}
                  </p>
                </td>
              </tr>
            ) : (
              children
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ------------------------------------------------------------
// Tab chip row (All / Pending / Active ...)
// ------------------------------------------------------------

export function AdminTabs({
  tabs,
  active,
  onChange,
}: {
  tabs: { value: string; label: string; count?: number }[]
  active: string
  onChange: (value: string) => void
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          onClick={() => onChange(tab.value)}
          className={cn(
            "rounded-lg border px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition",
            active === tab.value
              ? "border-[#541C2C] bg-[#541C2C] text-[#FAF5ED]"
              : "border-[#E5D8C8] bg-card hover:border-[#C8A46A] dark:border-border"
          )}
        >
          {tab.label}
          {typeof tab.count === "number" ? ` (${tab.count})` : ""}
        </button>
      ))}
    </div>
  )
}

// ------------------------------------------------------------
// Row action dropdown (⋯) — max 2 visible action rule:
// ekta main button + ei dropdown-e baki gula
// ------------------------------------------------------------

export function RowMenu({
  items,
}: {
  items: {
    label: string
    onClick: () => void
    danger?: boolean
    disabled?: boolean
  }[]
}) {
  const [isOpen, setIsOpen] = React.useState(false)
  const menuRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (!isOpen) return
    function handleClick(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClick)
    return () => document.removeEventListener("mousedown", handleClick)
  }, [isOpen])

  return (
    <div ref={menuRef} className="relative inline-block">
      <button
        type="button"
        aria-label="More actions"
        onClick={() => setIsOpen((open) => !open)}
        className="flex size-8 items-center justify-center rounded-lg border border-[#E5D8C8] bg-[#FAF5ED] transition hover:border-[#C8A46A] dark:border-border dark:bg-white/5"
      >
        <MoreHorizontal className="size-4" />
      </button>
      {isOpen ? (
        <div className="absolute right-0 z-30 mt-1.5 w-48 overflow-hidden rounded-xl border border-[#E5D8C8] bg-card py-1.5 shadow-lg dark:border-border">
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              disabled={item.disabled}
              onClick={() => {
                setIsOpen(false)
                item.onClick()
              }}
              className={cn(
                "block w-full px-4 py-2 text-left text-sm transition hover:bg-[#FAF5ED] disabled:opacity-50 dark:hover:bg-white/5",
                item.danger && "text-red-700 dark:text-red-300"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}

// Row-er main chhoto button (View Details / Approve ...)
export function RowButton({
  children,
  onClick,
  variant = "soft",
  disabled,
}: {
  children: React.ReactNode
  onClick?: () => void
  variant?: "soft" | "solid"
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition disabled:opacity-50",
        variant === "solid"
          ? "bg-[#541C2C] text-[#FAF5ED] hover:bg-[#6B2438]"
          : "border border-[#E5D8C8] bg-[#FAF5ED] hover:border-[#C8A46A] dark:border-border dark:bg-white/5"
      )}
    >
      {children}
    </button>
  )
}

// ------------------------------------------------------------
// Pagination: "Showing 1–5 of 8" + Previous / page / Next
// ------------------------------------------------------------

export function AdminPagination({
  page,
  pageSize,
  total,
  itemLabel,
  onPageChange,
}: {
  page: number
  pageSize: number
  total: number
  itemLabel: string
  onPageChange: (page: number) => void
}) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  if (total === 0) return null
  const first = (page - 1) * pageSize + 1
  const last = Math.min(page * pageSize, total)

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E5D8C8] bg-card px-4 py-3 dark:border-border">
      <p className="text-sm text-muted-foreground">
        Showing {first}–{last} of {total} {itemLabel}
      </p>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="inline-flex items-center gap-1 rounded-lg border border-[#E5D8C8] px-3 py-1.5 text-xs font-semibold disabled:opacity-40 dark:border-border"
        >
          <ChevronLeft className="size-3.5" /> Previous
        </button>
        {Array.from({ length: totalPages }, (_, index) => index + 1)
          .filter(
            (pageNumber) =>
              pageNumber === 1 ||
              pageNumber === totalPages ||
              Math.abs(pageNumber - page) <= 1
          )
          .map((pageNumber) => (
            <button
              key={pageNumber}
              type="button"
              onClick={() => onPageChange(pageNumber)}
              className={cn(
                "size-8 rounded-lg text-xs font-bold",
                pageNumber === page
                  ? "bg-[#541C2C] text-[#FAF5ED]"
                  : "border border-[#E5D8C8] dark:border-border"
              )}
            >
              {pageNumber}
            </button>
          ))}
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="inline-flex items-center gap-1 rounded-lg border border-[#E5D8C8] px-3 py-1.5 text-xs font-semibold disabled:opacity-40 dark:border-border"
        >
          Next <ChevronRight className="size-3.5" />
        </button>
      </div>
    </div>
  )
}

// ------------------------------------------------------------
// Loading / error state — sob admin page-e ek-i rokom
// ------------------------------------------------------------

export function AdminLoading() {
  return (
    <div className="space-y-4" aria-label="Loading">
      <div className="h-24 animate-pulse rounded-2xl bg-muted" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <div key={item} className="h-32 animate-pulse rounded-2xl bg-muted" />
        ))}
      </div>
      <div className="h-72 animate-pulse rounded-2xl bg-muted" />
    </div>
  )
}

export function AdminError({
  message,
  onRetry,
}: {
  message: string
  onRetry: () => void
}) {
  return (
    <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-6 text-center dark:border-red-900 dark:bg-red-950/50">
      <p className="font-serif text-lg font-semibold text-red-900 dark:text-red-200">
        Could not load this page
      </p>
      <p className="mx-auto mt-1 max-w-md text-sm text-red-800 dark:text-red-300">
        {message}
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 rounded-lg bg-[#541C2C] px-5 py-2.5 text-sm font-semibold text-[#FAF5ED]"
      >
        Try Again
      </button>
    </div>
  )
}

// ------------------------------------------------------------
// Details dialog: View Details click korle majhkhane khule
// ------------------------------------------------------------

export function AdminDialog({
  title,
  subtitle,
  onClose,
  children,
}: {
  title: string
  subtitle?: string
  onClose: () => void
  children: React.ReactNode
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-card p-6 shadow-xl sm:rounded-3xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="font-serif text-xl font-bold break-words">
              {title}
            </h2>
            {subtitle ? (
              <p className="mt-0.5 text-sm text-muted-foreground">{subtitle}</p>
            ) : null}
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-[#E5D8C8] dark:border-border"
          >
            <X className="size-4" />
          </button>
        </div>
        <div className="mt-5">{children}</div>
      </div>
    </div>
  )
}

// Dialog-er vitore label + value row
export function DetailRow({
  label,
  value,
}: {
  label: string
  value: React.ReactNode
}) {
  return (
    <div className="flex items-start justify-between gap-6 border-b border-[#EFE6D8] py-2.5 text-sm last:border-0 dark:border-border">
      <span className="shrink-0 text-muted-foreground">{label}</span>
      <span className="text-right font-medium break-words">{value}</span>
    </div>
  )
}

// ------------------------------------------------------------
// Search input + select — filter bar-er common style
// ------------------------------------------------------------

export const adminInputClass =
  "h-11 w-full rounded-lg border border-[#E5D8C8] bg-[#FAF5ED] px-3.5 text-sm outline-none transition placeholder:text-muted-foreground/70 focus:border-[#C8A46A] focus:ring-2 focus:ring-[#C8A46A]/25 dark:border-border dark:bg-white/5"

export function SavingSpinner() {
  return <Loader2 className="size-4 animate-spin" />
}
