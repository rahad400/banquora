import Link from "next/link"
import { Utensils } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"

interface BrandLogoProps {
  className?: string
  onClick?: () => void
}

export function BrandLogo({ className, onClick }: BrandLogoProps) {
  return (
    <Link
      href="/"
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg",
        className
      )}
    >
      <span
        aria-hidden="true"
        className="flex size-9 items-center justify-center rounded-lg bg-[#541C2C] text-[#C9A24B] shadow-xs"
      >
        <Utensils className="size-[18px]" strokeWidth={2.2} />
      </span>
      <span className="font-serif text-[21px] font-bold tracking-[0.06em] text-[#541C2C] dark:text-[#FAF5ED]">
        BANQUORA
      </span>
    </Link>
  )
}
