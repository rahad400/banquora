import type { Metadata } from "next"
import { CreateServiceForm } from "@/components/dashboard/manager/CreateServiceForm"

export const metadata: Metadata = {
  title: "Create Catering Service | BANQUORA",
}

export default function ManagerCreateServicePage() {
  return <CreateServiceForm />
}
