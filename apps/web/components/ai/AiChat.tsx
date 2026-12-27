"use client"

import * as React from "react"
import { Send, Sparkles } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"

interface ChatMessage {
  id: number
  role: "assistant" | "user"
  text: string
}

const SUGGESTIONS: string[] = [
  "Wedding menu for 200 guests",
  "Corporate lunch ideas",
  "What budget per person do I need?",
  "How does payment work?",
]

const WELCOME_MESSAGE: ChatMessage = {
  id: 0,
  role: "assistant",
  text: "Welcome to BANQUORA. Tell me your event type, guest count, and budget in USD — I will help you plan the menu and per-guest price.",
}

// Honest reply until the Gemini backend is connected.
// We never pretend a canned answer came from real AI.
function getAssistantReply(userText: string): string {
  const text = userText.toLowerCase()
  if (text.includes("payment") || text.includes("pay")) {
    return "BANQUORA needs no advance payment. You pay in full via Secure Checkout only after your event is completed."
  }
  if (text.includes("budget") || text.includes("price") || text.includes("cost")) {
    return "Our per-guest tiers are $12, $20, $32, and $45. Total = per-guest price x guest count. Tell me your guest count and I will estimate the total."
  }
  return "Thank you. The live AI assistant (Gemini) is being connected, so I cannot give a full menu plan yet. Meanwhile, explore Catering Services or contact our concierge at hello@banquora.com and we will help you personally."
}

export function AiChat() {
  const [messages, setMessages] = React.useState<ChatMessage[]>([WELCOME_MESSAGE])
  const [input, setInput] = React.useState("")
  const [isTyping, setIsTyping] = React.useState(false)
  const nextId = React.useRef(1)
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  React.useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  function sendMessage(rawText: string) {
    const text = rawText.trim()
    if (!text || isTyping) return

    const userMessage: ChatMessage = { id: nextId.current++, role: "user", text }
    setMessages((prev) => [...prev, userMessage])
    setInput("")
    setIsTyping(true)

    // Small delay so the typing indicator feels natural.
    timerRef.current = setTimeout(() => {
      const reply: ChatMessage = {
        id: nextId.current++,
        role: "assistant",
        text: getAssistantReply(text),
      }
      setMessages((prev) => [...prev, reply])
      setIsTyping(false)
    }, 700)
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    sendMessage(input)
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
      <div className="flex items-center gap-3 bg-[#35121E] px-5 py-4">
        <span className="flex size-10 items-center justify-center rounded-full bg-[#C9A24B] text-[#35121E]">
          <Sparkles aria-hidden="true" className="size-5" />
        </span>
        <div>
          <p className="font-serif text-base font-semibold text-[#FAF5ED]">
            BANQUORA Assistant
          </p>
          <p className="text-xs text-[#FAF5ED]/75">
            Catering Concierge · Gemini connection in progress
          </p>
        </div>
      </div>

      <div className="max-h-[480px] space-y-3 overflow-y-auto bg-[#FAF5ED] px-4 py-5 dark:bg-background sm:px-5">
        {messages.map((message) => (
          <div
            key={message.id}
            className={cn(
              "flex",
              message.role === "user" ? "justify-end" : "justify-start"
            )}
          >
            <p
              className={cn(
                "max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed sm:max-w-[75%]",
                message.role === "user"
                  ? "rounded-br-md bg-[#541C2C] text-white"
                  : "rounded-bl-md border border-border bg-card text-foreground"
              )}
            >
              {message.text}
            </p>
          </div>
        ))}
        {isTyping ? (
          <p className="text-xs text-muted-foreground" role="status">
            Assistant is typing...
          </p>
        ) : null}
      </div>

      <div className="border-t border-border px-4 py-3 sm:px-5">
        <div className="flex flex-wrap gap-2">
          {SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => sendMessage(suggestion)}
              className="rounded-full border border-border bg-background px-3.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-[#C9A24B]/60 hover:text-[#541C2C] dark:hover:text-[#D4B05E]"
            >
              {suggestion}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="mt-3 flex items-center gap-2">
          <label htmlFor="ai-chat-input" className="sr-only">
            Ask about packages, budgets, or menus
          </label>
          <input
            id="ai-chat-input"
            type="text"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Ask about packages, budgets, or menus..."
            className="h-11 min-w-0 flex-1 rounded-lg border border-input bg-background px-3.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-[#C9A24B] focus:outline-none focus:ring-2 focus:ring-[#C9A24B]/25"
          />
          <button
            type="submit"
            disabled={isTyping || input.trim().length === 0}
            aria-label="Send message"
            className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-[#541C2C] text-white transition-colors hover:bg-[#421522] disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#7D2940] dark:hover:bg-[#91314B]"
          >
            <Send aria-hidden="true" className="size-4" />
          </button>
        </form>
      </div>
    </div>
  )
}
