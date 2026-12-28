"use client"

// Public floating AI chatbot button.
// Sob public page-e niche-dane thakbe, click korle chat panel khulbe.
// Login lage na — visitor package/budget niye ask korte parbe.

import * as React from "react"
import { usePathname } from "next/navigation"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { MessageCircle, X } from "lucide-react"
import { AiChat } from "./AiChat"

export function AiChatWidget() {
  const pathname = usePathname()
  const shouldReduceMotion = useReducedMotion()
  const [isOpen, setIsOpen] = React.useState(false)

  // AI page-e boro chat already ache, tai widget sekhane dekhabe na.
  if (pathname === "/ai-assistant") return null

  return (
    <div className="fixed right-4 bottom-4 z-40 flex flex-col items-end gap-3 sm:right-6 sm:bottom-6">
      <AnimatePresence>
        {isOpen ? (
          <motion.div
            key="ai-chat-panel"
            initial={
              shouldReduceMotion
                ? false
                : { opacity: 0, y: 24, scale: 0.96 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              shouldReduceMotion
                ? undefined
                : { opacity: 0, y: 16, scale: 0.97 }
            }
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="h-[min(620px,calc(100dvh-7rem))] w-[calc(100vw-2rem)] max-w-[400px] origin-bottom-right shadow-2xl"
            role="dialog"
            aria-label="BANQUORA AI Catering Assistant"
          >
            <AiChat compact />
          </motion.div>
        ) : null}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? "Close AI assistant" : "Open AI assistant"}
        aria-expanded={isOpen}
        whileHover={shouldReduceMotion ? undefined : { scale: 1.05 }}
        whileTap={shouldReduceMotion ? undefined : { scale: 0.94 }}
        className="flex items-center gap-2 rounded-full bg-[#541C2C] py-3 pr-5 pl-4 text-sm font-semibold text-[#FAF5ED] shadow-xl ring-1 ring-[#C9A24B]/50 transition-colors hover:bg-[#421522] dark:bg-[#7D2940] dark:hover:bg-[#91314B]"
      >
        {isOpen ? (
          <X aria-hidden="true" className="size-5" />
        ) : (
          <MessageCircle aria-hidden="true" className="size-5" />
        )}
        {isOpen ? "Close" : "Ask AI"}
      </motion.button>
    </div>
  )
}
