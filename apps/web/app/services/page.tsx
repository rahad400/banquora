import type { Metadata } from "next"
import { ServicesExplorer } from "@/components/services/ServicesExplorer"

export const metadata: Metadata = {
  title: "Catering Services | BANQUORA",
  description:
    "Explore BANQUORA catering packages with transparent per-person pricing.",
}

export default function ServicesPage() {
  return <ServicesExplorer />
}
