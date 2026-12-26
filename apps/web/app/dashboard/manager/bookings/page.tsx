import type { Metadata } from "next"
import { ManagerBookingsView } from "@/components/dashboard/manager/ManagerBookingsView"

export const metadata: Metadata = {
  title: "Booking Requests | BANQUORA",
}

export default function ManagerBookingRequestsPage() {
  return <ManagerBookingsView />
}
