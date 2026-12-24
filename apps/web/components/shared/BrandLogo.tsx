import Link from "next/link"
import { Utensils } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"

interface BrandLogoProps {
  className?: string
  tone?: "default" | "light"
  onClick?: () => void
}

export function BrandLogo({
  className,
  tone = "default",
  onClick,
}: BrandLogoProps) {
  return (
    <Link
      href="/"
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "flex size-9 items-center justify-center rounded-lg bg-[#541C2C] text-[#C9A24B] shadow-xs",
          tone === "light" && "border border-[#C9A24B]/20"
        )}
      >
        <Utensils className="size-[18px]" strokeWidth={2.2} />
      </span>
      <span
        className={cn(
          "font-serif text-[21px] font-bold tracking-[0.06em]",
          tone === "light"
            ? "text-[#FAF5ED]"
            : "text-[#541C2C] dark:text-[#FAF5ED]"
        )}
      >
        BANQUORA
      </span>
    </Link>
  )
}
