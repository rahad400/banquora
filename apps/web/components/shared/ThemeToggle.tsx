"use client"

import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import { Button } from "@workspace/ui/components/button"

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()

  function handleToggleTheme() {
    setTheme(resolvedTheme === "dark" ? "light" : "dark")
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      onClick={handleToggleTheme}
      aria-label="Toggle color theme"
      className="size-10 rounded-lg border-border bg-white text-foreground hover:bg-secondary/60 dark:bg-card dark:text-[#FAF5ED] dark:hover:bg-secondary"
    >
      <Moon className="size-[18px] block dark:hidden" />
      <Sun className="size-[18px] hidden dark:block text-[#D4B05E]" />
    </Button>
  )
}
