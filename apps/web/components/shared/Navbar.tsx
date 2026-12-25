"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { ChevronDown, LayoutDashboard, Loader2, LogOut, Menu } from "lucide-react"
import { motion } from "motion/react"
import { Button, buttonVariants } from "@workspace/ui/components/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@workspace/ui/components/sheet"
import { cn } from "@workspace/ui/lib/utils"
import { signOut, useSession } from "@/lib/auth-client"
import { BrandLogo } from "./BrandLogo"
import { ThemeToggle } from "./ThemeToggle"
import { useToast } from "./toast"

interface NavItem {
  label: string
  href: string
}

const NAV_LINKS: NavItem[] = [
  { label: "Home", href: "/" },
  { label: " Services", href: "/packages" },
  { label: "About Us", href: "/about" },
  { label: "Contact Us", href: "/contact" },
]

function getDashboardHref(role?: string | null): string {
  const normalized = role?.toLowerCase()
  if (normalized === "admin") return "/dashboard/admin"
  if (normalized === "manager") return "/dashboard/manager"
  return "/dashboard/customer"
}

function getRoleLabel(role?: string | null): string {
  const normalized = role?.toLowerCase()
  if (normalized === "admin") return "Admin"
  if (normalized === "manager") return "Manager"
  return "Customer"
}

function getUserInitials(name?: string | null, email?: string | null): string {
  const source = name?.trim() || email?.trim() || "U"
  const parts = source.split(/\s+/).filter(Boolean)
  if (parts.length >= 2) {
    return `${parts[0]?.[0] ?? ""}${parts[1]?.[0] ?? ""}`.toUpperCase()
  }
  return source.slice(0, 2).toUpperCase()
}

interface UserAvatarProps {
  name?: string | null
  email?: string | null
  image?: string | null
  sizeClassName?: string
}

function UserAvatar({
  name,
  email,
  image,
  sizeClassName = "size-9",
}: UserAvatarProps) {
  const [hasImageError, setHasImageError] = React.useState(false)

  React.useEffect(() => {
    setHasImageError(false)
  }, [image])

  const initials = getUserInitials(name, email)
  const altText = name ? `${name}'s avatar` : "User avatar"

  if (image && !hasImageError) {
    return (
      <span
        className={cn(
          "relative inline-flex shrink-0 overflow-hidden rounded-full border border-[#C8A46A]/60 bg-[#541C2C]/10",
          sizeClassName
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={image}
          alt={altText}
          referrerPolicy="no-referrer"
          onError={() => setHasImageError(true)}
          className="size-full object-cover"
        />
      </span>
    )
  }

  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full border border-[#C8A46A]/70 bg-[#541C2C] text-xs font-semibold tracking-wide text-[#FAF5ED] dark:bg-[#7D2940]",
        sizeClassName
      )}
    >
      {initials}
    </span>
  )
}

export function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const toast = useToast()
  const { data: session, isPending } = useSession()

  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false)
  const [isUserMenuOpen, setIsUserMenuOpen] = React.useState(false)
  const [isSigningOut, setIsSigningOut] = React.useState(false)
  const [isScrolled, setIsScrolled] = React.useState(false)

  const userMenuRef = React.useRef<HTMLDivElement>(null)

  const user = session?.user
  const dashboardHref = getDashboardHref(user?.role)
  const roleLabel = getRoleLabel(user?.role)

  React.useEffect(() => {
    function handleScroll() {
      setIsScrolled(window.scrollY > 12)
    }

    handleScroll()
    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  React.useEffect(() => {
    setIsUserMenuOpen(false)
  }, [pathname])

  React.useEffect(() => {
    if (!isUserMenuOpen) return

    function handleClickOutside(event: MouseEvent) {
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(event.target as Node)
      ) {
        setIsUserMenuOpen(false)
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsUserMenuOpen(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [isUserMenuOpen])

  function isActiveLink(href: string): boolean {
    if (href === "/") {
      return pathname === "/"
    }
    return pathname.startsWith(href)
  }

  function closeMobileMenu() {
    setIsMobileMenuOpen(false)
  }

  async function handleSignOut() {
    if (isSigningOut) return
    setIsSigningOut(true)

    try {
      const result = await signOut()
      if (result?.error) {
        toast.error(result.error.message ?? "Could not sign out. Please try again.")
        return
      }
      setIsUserMenuOpen(false)
      setIsMobileMenuOpen(false)
      toast.success("Signed out successfully.")
      router.push("/")
      router.refresh()
    } catch {
      toast.error("Could not sign out. Please try again.")
    } finally {
      setIsSigningOut(false)
    }
  }

  return (
    <motion.header
      initial={{ opacity: 0, y: -24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "sticky top-0 z-40 w-full border-b border-border transition-[background-color,box-shadow] duration-200",
        isScrolled
          ? "bg-background/90 shadow-xs backdrop-blur-md"
          : "bg-background"
      )}
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <BrandLogo />

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-8 md:flex"
        >
          {NAV_LINKS.map((item) => {
            const active = isActiveLink(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative py-1 text-[15px] font-medium transition-colors duration-200",
                  active
                    ? "font-semibold text-[#541C2C] dark:text-[#D4B05E]"
                    : "text-[#3F3633] hover:text-[#541C2C] dark:text-[#E5DACF] dark:hover:text-[#D4B05E]"
                )}
              >
                {item.label}
                {active && (
                  <motion.span
                    layoutId="navbar-active-underline"
                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-x-0 -bottom-1 h-[2px] bg-[#541C2C] dark:bg-[#D4B05E]"
                  />
                )}
              </Link>
            )
          })}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <ThemeToggle />

          {isPending ? (
            <div
              aria-hidden="true"
              className="h-10 w-36 animate-pulse rounded-lg bg-secondary/70"
            />
          ) : user ? (
            <>
              <Link
                href={dashboardHref}
                aria-current={isActiveLink(dashboardHref) ? "page" : undefined}
                className={cn(
                  buttonVariants({ variant: "default" }),
                  "h-10 gap-2 rounded-lg bg-[#541C2C] px-4 text-sm font-semibold text-white transition-transform duration-150 hover:bg-[#421522] active:scale-[0.98] dark:bg-[#7D2940] dark:text-[#FAF5ED] dark:hover:bg-[#91314B]"
                )}
              >
                <LayoutDashboard aria-hidden="true" className="size-4" />
                <span>Dashboard</span>
              </Link>

              <div ref={userMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setIsUserMenuOpen((prev) => !prev)}
                  aria-expanded={isUserMenuOpen}
                  aria-haspopup="menu"
                  aria-label="Open account menu"
                  className="inline-flex h-10 items-center gap-2 rounded-full border border-border bg-white pr-2.5 pl-1 text-left transition-colors hover:bg-secondary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A46A] dark:bg-card dark:hover:bg-secondary"
                >
                  <UserAvatar
                    name={user.name}
                    email={user.email}
                    image={user.image}
                    sizeClassName="size-8"
                  />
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
                      <div className="flex items-center gap-2.5">
                        <UserAvatar
                          name={user.name}
                          email={user.email}
                          image={user.image}
                          sizeClassName="size-9"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-foreground">
                            {user.name || "BANQUORA Member"}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {user.email}
                          </p>
                        </div>
                      </div>
                      <span className="mt-2 inline-flex rounded-full bg-[#541C2C]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#541C2C] dark:bg-[#C8A46A]/15 dark:text-[#D4B05E]">
                        {roleLabel}
                      </span>
                    </div>

                    <div className="p-1.5">

                      <button
                        type="button"
                        role="menuitem"
                        disabled={isSigningOut}
                        onClick={handleSignOut}
                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10 disabled:opacity-60"
                      >
                        {isSigningOut ? (
                          <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                        ) : (
                          <LogOut aria-hidden="true" className="size-4" />
                        )}
                        <span>{isSigningOut ? "Signing out..." : "Sign Out"}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "h-10 rounded-lg border-border bg-white px-5 text-sm font-semibold text-[#541C2C] transition-transform duration-150 hover:bg-secondary/60 hover:text-[#541C2C] active:scale-[0.98] dark:bg-card dark:text-[#FAF5ED] dark:hover:bg-secondary"
                )}
              >
                Login
              </Link>
              <Link
                href="/register"
                className={cn(
                  buttonVariants({ variant: "default" }),
                  "h-10 rounded-lg bg-[#541C2C] px-6 text-sm font-semibold text-white transition-transform duration-150 hover:bg-[#421522] active:scale-[0.98] dark:bg-[#7D2940] dark:text-[#FAF5ED] dark:hover:bg-[#91314B]"
                )}
              >
                Register
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          {user && (
            <Link
              href={dashboardHref}
              aria-label="Go to Dashboard"
              className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A46A]"
            >
              <UserAvatar
                name={user.name}
                email={user.email}
                image={user.image}
                sizeClassName="size-9"
              />
            </Link>
          )}
          <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
            <SheetTrigger
              render={
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label="Open navigation menu"
                  className="size-10 rounded-lg border-border bg-white text-[#541C2C] dark:bg-card dark:text-[#FAF5ED]"
                />
              }
            >
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent
              side="right"
              className="flex w-[300px] flex-col bg-background p-0 sm:w-[340px]"
            >
              <SheetHeader className="border-b border-border px-6 py-5 text-left">
                <SheetTitle className="sr-only">Navigation menu</SheetTitle>
                <BrandLogo onClick={closeMobileMenu} />
              </SheetHeader>

              <nav
                aria-label="Mobile navigation"
                className="flex flex-1 flex-col gap-1 px-4 py-5"
              >
                {NAV_LINKS.map((item) => {
                  const active = isActiveLink(item.href)
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={closeMobileMenu}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "rounded-lg px-3.5 py-2.5 text-base font-medium transition-colors",
                        active
                          ? "bg-[#541C2C]/10 font-semibold text-[#541C2C] dark:bg-[#D4B05E]/15 dark:text-[#D4B05E]"
                          : "text-foreground/85 hover:bg-secondary/70 hover:text-[#541C2C] dark:hover:text-[#D4B05E]"
                      )}
                    >
                      {item.label}
                    </Link>
                  )
                })}

                {user && (
                  <Link
                    href={dashboardHref}
                    onClick={closeMobileMenu}
                    aria-current={isActiveLink(dashboardHref) ? "page" : undefined}
                    className={cn(
                      "mt-1 flex items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-base font-medium transition-colors",
                      isActiveLink(dashboardHref)
                        ? "bg-[#541C2C]/10 font-semibold text-[#541C2C] dark:bg-[#D4B05E]/15 dark:text-[#D4B05E]"
                        : "text-foreground/85 hover:bg-secondary/70 hover:text-[#541C2C] dark:hover:text-[#D4B05E]"
                    )}
                  >
                    <LayoutDashboard aria-hidden="true" className="size-4" />
                    <span>Dashboard</span>
                  </Link>
                )}
              </nav>

              <div className="flex flex-col gap-2.5 border-t border-border p-5">
                {isPending ? (
                  <div
                    aria-hidden="true"
                    className="h-20 w-full animate-pulse rounded-lg bg-secondary/70"
                  />
                ) : user ? (
                  <>
                    <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-3">
                      <UserAvatar
                        name={user.name}
                        email={user.email}
                        image={user.image}
                        sizeClassName="size-10"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {user.name || "BANQUORA Member"}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {user.email}
                        </p>
                      </div>
                    </div>
                    <Link
                      href={dashboardHref}
                      onClick={closeMobileMenu}
                      className={cn(
                        buttonVariants({ variant: "default" }),
                        "h-10 w-full gap-2 rounded-lg bg-[#541C2C] text-sm font-semibold text-white hover:bg-[#421522] dark:bg-[#7D2940] dark:text-[#FAF5ED]"
                      )}
                    >
                      <LayoutDashboard aria-hidden="true" className="size-4" />
                      <span>Dashboard</span>
                    </Link>
                    <Button
                      type="button"
                      variant="outline"
                      disabled={isSigningOut}
                      onClick={handleSignOut}
                      className="h-10 w-full gap-2 rounded-lg border-border text-sm font-semibold text-destructive hover:bg-destructive/10 hover:text-destructive"
                    >
                      {isSigningOut ? (
                        <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                      ) : (
                        <LogOut aria-hidden="true" className="size-4" />
                      )}
                      <span>{isSigningOut ? "Signing out..." : "Sign Out"}</span>
                    </Button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      onClick={closeMobileMenu}
                      className={cn(
                        buttonVariants({ variant: "outline" }),
                        "h-10 w-full rounded-lg border-border bg-white text-sm font-semibold text-[#541C2C] hover:bg-secondary/60 dark:bg-card dark:text-[#FAF5ED]"
                      )}
                    >
                      Login
                    </Link>
                    <Link
                      href="/register"
                      onClick={closeMobileMenu}
                      className={cn(
                        buttonVariants({ variant: "default" }),
                        "h-10 w-full rounded-lg bg-[#541C2C] text-sm font-semibold text-white hover:bg-[#421522] dark:bg-[#7D2940] dark:text-[#FAF5ED]"
                      )}
                    >
                      Register
                    </Link>
                  </>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </motion.header>
  )
}
