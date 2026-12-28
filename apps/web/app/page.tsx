import { Hero } from "@/components/home/Hero"
import { HowItWorks } from "@/components/home/HowItWorks"
import { PackageShowcase } from "@/components/home/PackageShowcase"
import { PartnerCta } from "@/components/home/PartnerCta"
import { TrustedHosts } from "@/components/home/TrustedHosts"
import { WhyChooseUs } from "@/components/home/WhyChooseUs"

export default function HomePage() {
  return (
    <>
      <Hero />
      <PackageShowcase />
      <HowItWorks />
      <WhyChooseUs />
      <TrustedHosts />
      <PartnerCta />
    </>
  )
}
