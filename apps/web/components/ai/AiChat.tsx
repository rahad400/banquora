"use client"

// BANQUORA public AI chatbot.
// - Public visitor login charai chat korte parbe.
// - Reply ashe server theke: POST /api/ai/chat (Gemini + real packages).
// - Gemini na thakle server database theke real package diye reply dey,
//   tai chat kokhono dead hobe na. Source badge-e sotyi ta dekhano hoy.

import * as React from "react"
import Link from "next/link"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { ArrowRight, Send, Sparkles, Users } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"
import {
  sendAiMessage,
  type AiRecommendedPackage,
} from "@/lib/services/ai-api"
import { useToast } from "@/components/shared/toast"

interface ChatMessage {
  id: number
  role: "assistant" | "user"
  text: string
  packages?: AiRecommendedPackage[]
  source?: "gemini" | "database"
}

const SUGGESTIONS: string[] = [
  "Wedding for 100 guests, budget $4000",
  "Corporate lunch for 50 guests",
  "Birthday party package under $1000",
  "How does payment work?",
]

const WELCOME_MESSAGE: ChatMessage = {
  id: 0,
  role: "assistant",
  text: "Welcome to BANQUORA. Tell me your event type, guest count, and budget in USD — I will recommend real packages from our catalog. You pay only after your event is completed.",
}

// Message theke event type bujhar simple helper.
function findEventType(text: string): string | undefined {
  const lowerText = text.toLowerCase()
  if (lowerText.includes("wedding")) return "Wedding"
  if (lowerText.includes("corporate") || lowerText.includes("office")) {
    return "Corporate"
  }
  if (lowerText.includes("birthday")) return "Birthday"
  if (
    lowerText.includes("outdoor") ||
    lowerText.includes("picnic") ||
    lowerText.includes("garden") ||
    lowerText.includes("rooftop")
  ) {
    return "Outdoor"
  }
  if (lowerText.includes("family")) return "Family"
  return undefined
}

// Message theke guest count bujhar simple helper.
// Example: "100 guests", "for 50 people"
function findGuestCount(text: string): number | undefined {
  const match = text.match(/(\d+)\s*(guests?|people|persons?|pax)/i)
  if (!match?.[1]) return undefined
  const guests = Number(match[1])
  return guests > 0 ? guests : undefined
}

// Message theke budget bujhar simple helper.
// Example: "budget $4000", "under 1000 USD"
function findBudget(text: string): number | undefined {
  const dollarMatch = text.match(/\$\s*(\d[\d,]*)/)
  const plainMatch = text.match(
    /(?:budget|under|within|max|up to)\s*(?:of\s*)?(\d[\d,]*)/i
  )
  const rawValue = dollarMatch?.[1] ?? plainMatch?.[1]
  if (!rawValue) return undefined
  const budget = Number(rawValue.replaceAll(",", ""))
  return budget > 0 ? budget : undefined
}

interface AiChatProps {
  // Floating widget-e choto height, page-e boro height.
  compact?: boolean
}

export function AiChat({ compact = false }: AiChatProps) {
  const toast = useToast()
  const shouldReduceMotion = useReducedMotion()
  const [messages, setMessages] = React.useState<ChatMessage[]>([
    WELCOME_MESSAGE,
  ])
  const [input, setInput] = React.useState("")
  const [isTyping, setIsTyping] = React.useState(false)
  const nextId = React.useRef(1)
  const scrollRef = React.useRef<HTMLDivElement | null>(null)

  // Notun message ashle chat auto niche scroll hobe.
  React.useEffect(() => {
    const scrollBox = scrollRef.current
    if (scrollBox) {
      scrollBox.scrollTo({
        top: scrollBox.scrollHeight,
        behavior: shouldReduceMotion ? "auto" : "smooth",
      })
    }
  }, [messages, isTyping, shouldReduceMotion])

  async function sendMessage(rawText: string) {
    const text = rawText.trim()
    if (!text || isTyping) return

    const userMessage: ChatMessage = {
      id: nextId.current++,
      role: "user",
      text,
    }
    setMessages((prev) => [...prev, userMessage])
    setInput("")
    setIsTyping(true)

    try {
      // Step 1: message theke event, guests, budget ber kori.
      // Step 2: server-e pathai, server Gemini + real package diye reply dey.
      const result = await sendAiMessage({
        message: text,
        eventType: findEventType(text),
        guests: findGuestCount(text),
        budget: findBudget(text),
      })

      const reply: ChatMessage = {
        id: nextId.current++,
        role: "assistant",
        text: result.reply,
        packages: result.recommendedPackages,
        source: result.source,
      }
      setMessages((prev) => [...prev, reply])
    } catch (error) {
      const errorText =
        error instanceof Error
          ? error.message
          : "Assistant is unavailable right now. Please try again."
      toast.error(errorText)
      const reply: ChatMessage = {
        id: nextId.current++,
        role: "assistant",
        text: "Sorry, I could not reach the assistant right now. Please try again, or browse our packages and contact hello@banquora.com.",
      }
      setMessages((prev) => [...prev, reply])
    } finally {
      setIsTyping(false)
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void sendMessage(input)
  }

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
      <div className="flex shrink-0 items-center gap-3 bg-[#35121E] px-5 py-4">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#C9A24B] text-[#35121E]">
          <Sparkles aria-hidden="true" className="size-5" />
        </span>
        <div className="min-w-0">
          <p className="font-serif text-base font-semibold text-[#FAF5ED]">
            BANQUORA Assistant
          </p>
          <p className="truncate text-xs text-[#FAF5ED]/75">
            AI Catering Concierge · Real packages · Pay after completion
          </p>
        </div>
        <span className="ml-auto flex shrink-0 items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-medium text-[#FAF5ED]">
          <span
            aria-hidden="true"
            className="size-1.5 animate-pulse rounded-full bg-emerald-400"
          />
          Online
        </span>
      </div>

      <div
        ref={scrollRef}
        className={cn(
          "min-h-0 flex-1 space-y-3 overflow-y-auto bg-[#FAF5ED] px-4 py-5 dark:bg-background sm:px-5",
          compact ? "max-h-none" : "max-h-[520px]"
        )}
        aria-live="polite"
      >
        <AnimatePresence initial={false}>
          {messages.map((message) => (
            <motion.div
              key={message.id}
              initial={
                shouldReduceMotion ? false : { opacity: 0, y: 10, scale: 0.98 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className={cn(
                "flex",
                message.role === "user" ? "justify-end" : "justify-start"
              )}
            >
              <div
                className={cn(
                  "max-w-[88%] sm:max-w-[78%]",
                  message.role === "user" ? "" : "w-full sm:w-auto"
                )}
              >
                <p
                  className={cn(
                    "rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line",
                    message.role === "user"
                      ? "rounded-br-md bg-[#541C2C] text-white"
                      : "rounded-bl-md border border-border bg-card text-foreground"
                  )}
                >
                  {message.text}
                </p>

                {message.packages && message.packages.length > 0 ? (
                  <div className="mt-2 space-y-2">
                    {message.packages.map((item, index) => (
                      <motion.div
                        key={item._id}
                        initial={
                          shouldReduceMotion ? false : { opacity: 0, y: 8 }
                        }
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.3,
                          delay: Math.min(index, 3) * 0.07,
                          ease: "easeOut",
                        }}
                      >
                        <Link
                          href={`/packages/${item._id}`}
                          className="group flex items-center gap-3 rounded-xl border border-border bg-card p-2.5 transition-all hover:-translate-y-0.5 hover:border-[#C9A24B]/70 hover:shadow-md"
                        >
                          {item.imageUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={item.imageUrl}
                              alt={item.serviceName}
                              loading="lazy"
                              className="size-14 shrink-0 rounded-lg object-cover"
                            />
                          ) : (
                            <span className="flex size-14 shrink-0 items-center justify-center rounded-lg bg-[#541C2C]/10 font-serif text-lg font-bold text-[#541C2C] dark:text-[#D4B05E]">
                              {item.serviceName.charAt(0)}
                            </span>
                          )}
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold text-foreground">
                              {item.serviceName}
                            </span>
                            <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
                              <span>{item.category}</span>
                              <span className="inline-flex items-center gap-1">
                                <Users aria-hidden="true" className="size-3" />
                                Min {item.minGuests}
                              </span>
                            </span>
                            <span className="mt-0.5 block text-xs font-semibold text-[#541C2C] dark:text-[#D4B05E]">
                              ${item.pricePerPerson}/person
                              {item.totalForGuests
                                ? ` · $${item.totalForGuests.toLocaleString()} total`
                                : ""}
                            </span>
                          </span>
                          <ArrowRight
                            aria-hidden="true"
                            className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-[#C9A24B]"
                          />
                        </Link>
                      </motion.div>
                    ))}
                  </div>
                ) : null}

                {message.source ? (
                  <p className="mt-1.5 text-[11px] text-muted-foreground">
                    {message.source === "gemini"
                      ? "Answered by Gemini AI with real BANQUORA packages"
                      : "Recommended from real BANQUORA packages"}
                  </p>
                ) : null}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {isTyping ? (
          <div className="flex justify-start" role="status">
            <p className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-border bg-card px-4 py-3">
              <span className="sr-only">Assistant is typing</span>
              {[0, 1, 2].map((dot) => (
                <motion.span
                  key={dot}
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-[#C9A24B]"
                  animate={
                    shouldReduceMotion
                      ? undefined
                      : { y: [0, -4, 0], opacity: [0.5, 1, 0.5] }
                  }
                  transition={{
                    duration: 0.7,
                    repeat: Infinity,
                    delay: dot * 0.15,
                    ease: "easeInOut",
                  }}
                />
              ))}
            </p>
          </div>
        ) : null}
      </div>

      <div className="shrink-0 border-t border-border px-4 py-3 sm:px-5">
        <div className="flex flex-wrap gap-2">
          {SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              disabled={isTyping}
              onClick={() => void sendMessage(suggestion)}
              className="rounded-full border border-border bg-background px-3.5 py-1.5 text-xs font-medium text-foreground transition-all hover:-translate-y-px hover:border-[#C9A24B]/60 hover:text-[#541C2C] disabled:cursor-not-allowed disabled:opacity-50 dark:hover:text-[#D4B05E]"
            >
              {suggestion}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="mt-3 flex items-center gap-2">
          <label
            htmlFor={compact ? "ai-chat-input-widget" : "ai-chat-input"}
            className="sr-only"
          >
            Ask about packages, budgets, or menus
          </label>
          <input
            id={compact ? "ai-chat-input-widget" : "ai-chat-input"}
            type="text"
            value={input}
            maxLength={1000}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Ask about packages, budgets, or menus..."
            className="h-11 min-w-0 flex-1 rounded-lg border border-input bg-background px-3.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-[#C9A24B] focus:outline-none focus:ring-2 focus:ring-[#C9A24B]/25"
          />
          <motion.button
            type="submit"
            disabled={isTyping || input.trim().length === 0}
            aria-label="Send message"
            whileTap={shouldReduceMotion ? undefined : { scale: 0.92 }}
            className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-[#541C2C] text-white transition-colors hover:bg-[#421522] disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#7D2940] dark:hover:bg-[#91314B]"
          >
            <Send aria-hidden="true" className="size-4" />
          </motion.button>
        </form>
      </div>
    </div>
  )
}
