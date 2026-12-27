import type { Metadata } from "next"
import { ManagerPackageDetails } from "@/components/dashboard/manager/ManagerPackageDetails"

export const metadata: Metadata = {
  title: "Package Details | BANQUORA",
}

// Manager package details (Figma layout). Edit hobe [id]/edit route-e.
export default async function ManagerPackageDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <ManagerPackageDetails serviceId={id} />
}
