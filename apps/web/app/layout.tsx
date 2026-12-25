import type { Metadata } from "next"
import { Geist_Mono, Inter, Playfair_Display } from "next/font/google"

import "@workspace/ui/globals.css"
import { MotionProvider } from "@/components/motion/MotionProvider"
import { PublicShell } from "@/components/shared/PublicShell"
import { ToastProvider } from "@/components/shared/toast"
import { ThemeProvider } from "@/components/theme-provider"
import { cn } from "@workspace/ui/lib/utils"

const fontSans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
})

const fontSerif = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-serif",
})

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

export const metadata: Metadata = {
  title: "BANQUORA — Where Every Event Becomes a Banquet",
  description:
    "Worldwide catering platform for weddings, corporate galas, and private celebrations.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "antialiased font-sans",
        fontSans.variable,
        fontSerif.variable,
        fontMono.variable
      )}
    >
      <body className="flex min-h-screen flex-col bg-background text-foreground">
        <ThemeProvider>
          <MotionProvider>
            <ToastProvider>
              <PublicShell>{children}</PublicShell>
            </ToastProvider>
          </MotionProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
