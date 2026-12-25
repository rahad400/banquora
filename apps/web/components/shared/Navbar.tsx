"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu } from "lucide-react"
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
import { BrandLogo } from "./BrandLogo"
import { ThemeToggle } from "./ThemeToggle"

interface NavItem {
  label: string
  href: string
}

const NAV_LINKS: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Catering Services", href: "/packages" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
]

export function Navbar() {
  const pathname = usePathname()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false)
  const [isScrolled, setIsScrolled] = React.useState(false)

  React.useEffect(() => {
    function handleScroll() {
      setIsScrolled(window.scrollY > 12)
    }

    handleScroll()
    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  function isActiveLink(href: string): boolean {
    if (href === "/") {
      return pathname === "/"
    }
    return pathname.startsWith(href)
  }

  function closeMobileMenu() {
    setIsMobileMenuOpen(false)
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
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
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
              </nav>

              <div className="flex flex-col gap-2.5 border-t border-border p-5">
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
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </motion.header>
  )
}
