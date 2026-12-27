import type { Metadata } from "next"
import { CreateServiceForm } from "@/components/dashboard/manager/CreateServiceForm"

export const metadata: Metadata = {
  title: "Edit Catering Package | BANQUORA",
}

// Edit page: create form-tai edit mode-e use kori, menu item photo shoho.
export default async function ManagerEditServicePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <CreateServiceForm serviceId={id} />
}
