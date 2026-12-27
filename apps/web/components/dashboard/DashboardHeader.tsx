"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  Bell,
  ChevronDown,
  Home,
  Loader2,
  LogOut,
  Search,
  User,
  X,
} from "lucide-react"
import { SidebarTrigger } from "@workspace/ui/components/sidebar"
import { cn } from "@workspace/ui/lib/utils"
import { ThemeToggle } from "@/components/shared/ThemeToggle"
import { useToast } from "@/components/shared/toast"
import { signOut } from "@/lib/auth-client"
import { useQueryFilters } from "@/lib/use-query-filters"
import type { DashboardPortalConfig } from "@/lib/dashboard-nav"

export interface DashboardUser {
  name?: string | null
  email?: string | null
  image?: string | null
  role?: string | null
}

interface DashboardHeaderProps {
  config: DashboardPortalConfig
  user: DashboardUser
}

function getInitials(name?: string | null, email?: string | null): string {
  const source = name?.trim() || email?.trim() || "U"
  const parts = source.split(/\s+/).filter(Boolean)
  if (parts.length >= 2) {
    return `${parts[0]?.[0] ?? ""}${parts[1]?.[0] ?? ""}`.toUpperCase()
  }
  return source.slice(0, 2).toUpperCase()
}

function HeaderAvatar({
  name,
  email,
  image,
}: {
  name?: string | null
  email?: string | null
  image?: string | null
}) {
  const [hasError, setHasError] = React.useState(false)

  React.useEffect(() => {
    setHasError(false)
  }, [image])

  if (image && !hasError) {
    return (
      <span className="relative inline-flex size-8 shrink-0 overflow-hidden rounded-full border border-[#C9A24B]/60 bg-[#541C2C]/10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={image}
          alt={name ? `${name}'s avatar` : "User avatar"}
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className="size-full object-cover"
        />
      </span>
    )
  }

  return (
    <span
      aria-hidden="true"
      className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-[#C9A24B]/70 bg-[#541C2C] text-xs font-semibold text-[#FAF5ED] dark:bg-[#7D2940]"
    >
      {getInitials(name, email)}
    </span>
  )
}

export function DashboardHeader({ config, user }: DashboardHeaderProps) {
  const pathname = usePathname()
  const router = useRouter()
  const toast = useToast()

  // Header search-o URL query-te thake: ?search=... (page filter-er sathe sync)
  const { values: filters, setValue: setFilter } = useQueryFilters({
    search: "",
  })
  const searchValue = filters.search
  const setSearchValue = (value: string) => setFilter("search", value)
  const [isMobileSearchOpen, setIsMobileSearchOpen] = React.useState(false)
  const [isUserMenuOpen, setIsUserMenuOpen] = React.useState(false)
  const [isNotificationsOpen, setIsNotificationsOpen] = React.useState(false)
  const [isSigningOut, setIsSigningOut] = React.useState(false)

  const userMenuRef = React.useRef<HTMLDivElement>(null)
  const notificationsRef = React.useRef<HTMLDivElement>(null)
  const mobileSearchInputRef = React.useRef<HTMLInputElement>(null)

  React.useEffect(() => {
    setIsUserMenuOpen(false)
    setIsNotificationsOpen(false)
    setIsMobileSearchOpen(false)
  }, [pathname])

  React.useEffect(() => {
    if (isMobileSearchOpen) {
      mobileSearchInputRef.current?.focus()
    }
  }, [isMobileSearchOpen])

  React.useEffect(() => {
    if (!isUserMenuOpen && !isNotificationsOpen) return

    function handleMouseDown(event: MouseEvent) {
      const target = event.target as Node
      if (userMenuRef.current && !userMenuRef.current.contains(target)) {
        setIsUserMenuOpen(false)
      }
      if (
        notificationsRef.current &&
        !notificationsRef.current.contains(target)
      ) {
        setIsNotificationsOpen(false)
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsUserMenuOpen(false)
        setIsNotificationsOpen(false)
      }
    }

    document.addEventListener("mousedown", handleMouseDown)
    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("mousedown", handleMouseDown)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [isUserMenuOpen, isNotificationsOpen])

  async function handleSignOut() {
    if (isSigningOut) return
    setIsSigningOut(true)

    try {
      const result = await signOut()
      if (result?.error) {
        toast.error(
          result.error.message ?? "Could not sign out. Please try again."
        )
        return
      }
      setIsUserMenuOpen(false)
      toast.success("Signed out successfully.")
      router.push("/login")
      router.refresh()
    } catch {
      toast.error("Could not sign out. Please try again.")
    } finally {
      setIsSigningOut(false)
    }
  }

  return (
    <header className="sticky top-0 z-30 shrink-0 border-b border-border bg-card/90 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <SidebarTrigger className="size-9 shrink-0 rounded-lg border border-border bg-background text-foreground hover:bg-secondary/70" />

          <div className="relative hidden max-w-md flex-1 sm:block">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <input
              type="search"
              value={searchValue}
              onChange={(event) => setSearchValue(event.target.value)}
              placeholder={config.searchPlaceholder}
              aria-label={config.searchPlaceholder}
              className="h-9 w-full rounded-lg border border-border bg-background pr-3 pl-9 text-sm text-foreground placeholder:text-muted-foreground focus:border-[#C9A24B] focus:outline-none focus:ring-2 focus:ring-[#C9A24B]/20"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5">
          <button
            type="button"
            onClick={() => {
              setIsMobileSearchOpen((prev) => !prev)
              setIsNotificationsOpen(false)
              setIsUserMenuOpen(false)
            }}
            aria-label={isMobileSearchOpen ? "Close search" : "Open search"}
            aria-expanded={isMobileSearchOpen}
            className={cn(
              "inline-flex size-9 items-center justify-center rounded-lg border border-border bg-background text-foreground transition-colors hover:bg-secondary/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A24B] sm:hidden",
              isMobileSearchOpen &&
                "border-[#C9A24B] bg-[#541C2C]/10 text-[#541C2C] dark:text-[#D4B05E]"
            )}
          >
            {isMobileSearchOpen ? (
              <X aria-hidden="true" className="size-4" />
            ) : (
              <Search aria-hidden="true" className="size-4" />
            )}
          </button>

          <div ref={notificationsRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setIsNotificationsOpen((prev) => !prev)
              setIsUserMenuOpen(false)
            }}
            aria-label="Notifications"
            aria-expanded={isNotificationsOpen}
            className="inline-flex size-9 items-center justify-center rounded-lg border border-border bg-background text-foreground transition-colors hover:bg-secondary/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A24B]"
          >
            <Bell aria-hidden="true" className="size-4" />
          </button>

          {isNotificationsOpen && (
            <div className="absolute right-0 mt-2 w-72 rounded-xl border border-border bg-card p-4 shadow-lg">
              <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Notifications
              </p>
              <p className="mt-2 text-sm text-foreground">
                You are all caught up.
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Booking updates and payment receipts will appear here.
              </p>
            </div>
          )}
        </div>

        <ThemeToggle />

        <div ref={userMenuRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setIsUserMenuOpen((prev) => !prev)
              setIsNotificationsOpen(false)
            }}
            aria-expanded={isUserMenuOpen}
            aria-haspopup="menu"
            aria-label="Open account menu"
            className="inline-flex h-10 items-center gap-2 rounded-full border border-border bg-background pr-3 pl-1 text-left transition-colors hover:bg-secondary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A24B]"
          >
            <HeaderAvatar
              name={user.name}
              email={user.email}
              image={user.image}
            />
            <span className="hidden max-w-[140px] truncate text-sm font-medium text-foreground md:inline">
              {user.name || config.roleBadge}
            </span>
            <ChevronDown
              aria-hidden="true"
              className={cn(
                "size-4 text-muted-foreground transition-transform duration-150",
                isUserMenuOpen && "rotate-180"
              )}
            />
          </button>

          {isUserMenuOpen && (
            <div
              role="menu"
              aria-label="Account menu"
              className="absolute right-0 mt-2 w-60 overflow-hidden rounded-xl border border-border bg-card shadow-lg"
            >
              <div className="border-b border-border px-4 py-3">
                <p className="truncate text-sm font-semibold text-foreground">
                  {user.name || "BANQUORA Member"}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {user.email}
                </p>
                <span className="mt-2 inline-flex rounded-full bg-[#541C2C]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#541C2C] dark:bg-[#C9A24B]/15 dark:text-[#D4B05E]">
                  {config.roleBadge}
                </span>
              </div>

              <div className="p-1.5">
                <Link
                  href={config.profilePath}
                  role="menuitem"
                  onClick={() => setIsUserMenuOpen(false)}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary/70 hover:text-[#541C2C] dark:hover:text-[#D4B05E]"
                >
                  <User aria-hidden="true" className="size-4" />
                  <span>Profile</span>
                </Link>
                <Link
                  href="/"
                  role="menuitem"
                  onClick={() => setIsUserMenuOpen(false)}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary/70 hover:text-[#541C2C] dark:hover:text-[#D4B05E]"
                >
                  <Home aria-hidden="true" className="size-4" />
                  <span>Back to Website</span>
                </Link>
                <button
                  type="button"
                  role="menuitem"
                  disabled={isSigningOut}
                  onClick={handleSignOut}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10 disabled:opacity-60"
                >
                  {isSigningOut ? (
                    <Loader2
                      aria-hidden="true"
                      className="size-4 animate-spin"
                    />
                  ) : (
                    <LogOut aria-hidden="true" className="size-4" />
                  )}
                  <span>{isSigningOut ? "Signing out..." : "Sign Out"}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      </div>

      {isMobileSearchOpen && (
        <div className="border-t border-border bg-card px-4 py-2.5 sm:hidden">
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <input
              ref={mobileSearchInputRef}
              type="search"
              value={searchValue}
              onChange={(event) => setSearchValue(event.target.value)}
              placeholder={config.searchPlaceholder}
              aria-label={config.searchPlaceholder}
              className="h-10 w-full rounded-lg border border-border bg-background pr-9 pl-9 text-sm text-foreground placeholder:text-muted-foreground focus:border-[#C9A24B] focus:outline-none focus:ring-2 focus:ring-[#C9A24B]/20"
            />
            {searchValue && (
              <button
                type="button"
                onClick={() => setSearchValue("")}
                aria-label="Clear search"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-muted-foreground hover:text-foreground"
              >
                <X aria-hidden="true" className="size-3.5" />
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
