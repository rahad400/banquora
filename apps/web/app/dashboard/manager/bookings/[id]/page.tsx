import type { Metadata } from "next"
import { ManagerBookingDetails } from "@/components/dashboard/manager/ManagerBookingDetails"

export const metadata: Metadata = {
  title: "Booking Details | BANQUORA",
}

// Manager booking details (Figma layout, real data)
export default async function ManagerBookingDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <ManagerBookingDetails bookingId={id} />
}
