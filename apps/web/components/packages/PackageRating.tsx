import { Star } from "lucide-react"

// Package card-er rating line.
// Server averageRating + totalReviews pathay (review theke hisab kora).
// Rating thakle gold star + number + review count, na thakle "No rating yet".
export function PackageRating({
  averageRating,
  totalReviews,
}: {
  averageRating?: number
  totalReviews?: number
}) {
  const hasRating = Boolean(averageRating && averageRating > 0 && totalReviews)

  if (!hasRating) {
    return (
      <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
        <Star className="size-4 text-[#C8A46A]" aria-hidden="true" />
        No rating yet
      </span>
    )
  }

  return (
    <span className="flex items-center gap-1.5 text-sm font-semibold text-[#7A5A24] dark:text-[#E5C77B]">
      <Star className="size-4 fill-[#C8A46A] text-[#C8A46A]" aria-hidden="true" />
      {averageRating?.toFixed(1)}
      <span className="font-normal text-muted-foreground">
        ({totalReviews} {totalReviews === 1 ? "review" : "reviews"})
      </span>
    </span>
  )
}
