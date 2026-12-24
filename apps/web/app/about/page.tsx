import type { Metadata } from "next"
import { AboutHero } from "@/components/about/AboutHero"
import { AboutStory } from "@/components/about/AboutStory"
import { AboutTeam } from "@/components/about/AboutTeam"
import { AboutValues } from "@/components/about/AboutValues"

export const metadata: Metadata = {
  title: "About | BANQUORA",
  description:
    "Discover the story, culinary standards, and leadership team behind BANQUORA.",
}

export default function AboutPage() {
  return (
    <>
      <AboutHero />
      <AboutStory />
      <AboutValues />
      <AboutTeam />
    </>
  )
}
