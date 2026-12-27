interface DashboardPageHeadingProps {
  eyebrow: string
  title: string
  description: string
}

// Small heading used at the top of every dashboard page.
// Keeping it in one file means every page looks the same.
export function DashboardPageHeading({
  eyebrow,
  title,
  description,
}: DashboardPageHeadingProps) {
  return (
    <div>
      <p className="text-xs font-semibold tracking-widest text-[#C9A24B] uppercase">
        {eyebrow}
      </p>
      <h1 className="mt-1 font-serif text-3xl font-bold tracking-tight text-foreground">
        {title}
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">{description}</p>
    </div>
  )
}
