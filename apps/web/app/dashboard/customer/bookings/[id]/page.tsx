import type { Metadata } from "next"
import { ClipboardList } from "lucide-react"
import { DashboardPageHeading } from "@/components/dashboard/DashboardPageHeading"
import { EmptyState } from "@/components/dashboard/EmptyState"

export const metadata: Metadata = {
  title: "Booking Details | BANQUORA",
}

// Detail page shell. Real data will load from the server API by id
// (see dosc/API_CONNECTION.md). Until then this honest empty state shows,
// instead of fake details.
export default async function CustomerBookingDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  return (
    <div className="space-y-6">
      <DashboardPageHeading
        eyebrow="Customer Portal"
        title="Booking Details"
        description={`Reference: ${id}`}
      />
      <EmptyState
        icon={ClipboardList}
        title="Details not loaded yet"
        description="This page will show the full details once the server API is connected."
        actionLabel="Back to My Bookings"
        actionHref="/dashboard/customer/bookings"
      />
    </div>
  )
}
