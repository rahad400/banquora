import type { Metadata } from "next"
import { CustomerBookingDetailsView } from "@/components/dashboard/customer/CustomerBookingDetailsView"

export const metadata: Metadata = {
  title: "Booking Details | BANQUORA",
}

// Customer Booking Details — Figma layout, server theke real data.
export default async function CustomerBookingDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <CustomerBookingDetailsView bookingId={id} />
}
