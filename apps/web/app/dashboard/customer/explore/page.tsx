import type { Metadata } from "next"
import { Compass } from "lucide-react"
import { DashboardPageHeading } from "@/components/dashboard/DashboardPageHeading"
import { EmptyState } from "@/components/dashboard/EmptyState"

export const metadata: Metadata = {
  title: "Explore Packages | BANQUORA",
}

// Packages come from the server later. Until then this page is honest:
// no fake package cards, just a clear empty state and helpful links.
export default function CustomerExplorePage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeading
        eyebrow="Customer Portal"
        title="Explore Packages"
        description="Curated catering packages with transparent USD per-guest pricing. Pay only after your event is completed."
      />
      <EmptyState
        icon={Compass}
        title="No packages published yet"
        description="Catering partners are preparing their menus. Meanwhile, ask the AI assistant for menu and budget ideas, or contact our concierge."
        actionLabel="Ask AI Assistant"
        actionHref="/ai-assistant"
      />
    </div>
  )
}
