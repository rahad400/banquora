"use client"

import * as React from "react"
import { Mail, Send } from "lucide-react"
import { Button } from "@workspace/ui/components/button"

interface ContactFormValues {
  name: string
  email: string
  subject: string
  message: string
}

const INITIAL_VALUES: ContactFormValues = {
  name: "",
  email: "",
  subject: "",
  message: "",
}

export function ContactForm() {
  const [values, setValues] = React.useState<ContactFormValues>(INITIAL_VALUES)
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null)
  const [successMessage, setSuccessMessage] = React.useState<string | null>(
    null
  )

  function handleChange(
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    const { name, value } = event.target
    setValues((prev) => ({ ...prev, [name]: value }))
    if (errorMessage) setErrorMessage(null)
    if (successMessage) setSuccessMessage(null)
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!values.name.trim()) {
      setErrorMessage("Please enter your full name.")
      return
    }
    if (!values.email.trim() || !values.email.includes("@")) {
      setErrorMessage("Please enter a valid email address.")
      return
    }
    if (!values.subject.trim()) {
      setErrorMessage("Please enter a subject for your inquiry.")
      return
    }
    if (values.message.trim().length < 10) {
      setErrorMessage("Please share a few details about your event or inquiry.")
      return
    }

    setErrorMessage(null)
    // No contact backend is connected yet, so do not claim the message
    // was sent. Point the visitor to the concierge email instead.
    setSuccessMessage(
      "Thank you! Your details look good. Online messaging is being connected, so please email hello@banquora.com to send this inquiry and our event specialists will reply within one business day."
    )
    setValues(INITIAL_VALUES)
  }

  return (
    <div className="w-full min-w-0 rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-8">
      <h2 className="font-serif text-2xl font-bold text-foreground sm:text-[26px]">
        Send Us a Message
      </h2>
      <p className="mt-1.5 text-sm text-muted-foreground">
        Our event specialists respond to all inquiries within one business day.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="contact-name"
              className="mb-1.5 block text-xs font-semibold text-foreground"
            >
              Name
            </label>
            <input
              id="contact-name"
              name="name"
              type="text"
              autoComplete="name"
              required
              value={values.name}
              onChange={handleChange}
              placeholder="Enter your full name"
              className="h-11 w-full rounded-lg border border-[#D8CFC0] bg-white px-3.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-[#C9A24B] focus:outline-none focus:ring-2 focus:ring-[#C9A24B]/25 dark:border-input dark:bg-background"
            />
          </div>

          <div>
            <label
              htmlFor="contact-email"
              className="mb-1.5 block text-xs font-semibold text-foreground"
            >
              Email
            </label>
            <div className="relative">
              <Mail
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <input
                id="contact-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={values.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className="h-11 w-full rounded-lg border border-[#D8CFC0] bg-white pr-3.5 pl-10 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-[#C9A24B] focus:outline-none focus:ring-2 focus:ring-[#C9A24B]/25 dark:border-input dark:bg-background"
              />
            </div>
          </div>
        </div>

        <div>
          <label
            htmlFor="contact-subject"
            className="mb-1.5 block text-xs font-semibold text-foreground"
          >
            Subject
          </label>
          <input
            id="contact-subject"
            name="subject"
            type="text"
            required
            value={values.subject}
            onChange={handleChange}
            placeholder="Event inquiry, menu tasting, or partner application"
            className="h-11 w-full rounded-lg border border-[#D8CFC0] bg-white px-3.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-[#C9A24B] focus:outline-none focus:ring-2 focus:ring-[#C9A24B]/25 dark:border-input dark:bg-background"
          />
        </div>

        <div>
          <label
            htmlFor="contact-message"
            className="mb-1.5 block text-xs font-semibold text-foreground"
          >
            Message
          </label>
          <textarea
            id="contact-message"
            name="message"
            rows={5}
            required
            value={values.message}
            onChange={handleChange}
            placeholder="Share your event date, expected guest count, venue area, or catering inquiry details..."
            className="min-h-32 w-full resize-y rounded-lg border border-[#D8CFC0] bg-white p-3.5 text-sm leading-relaxed text-foreground placeholder:text-muted-foreground/70 focus:border-[#C9A24B] focus:outline-none focus:ring-2 focus:ring-[#C9A24B]/25 dark:border-input dark:bg-background"
          />
        </div>

        {errorMessage && (
          <p role="alert" className="text-xs font-medium text-destructive">
            {errorMessage}
          </p>
        )}

        {successMessage && (
          <p
            role="status"
            className="rounded-lg border border-[#C9A24B]/40 bg-[#F5EFE6] px-4 py-3 text-xs font-medium text-[#541C2C] dark:bg-[#2F1921] dark:text-[#D4B05E]"
          >
            {successMessage}
          </p>
        )}

        <div className="flex flex-col gap-4 pt-1 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted-foreground">
            All packages feature transparent USD per-person pricing.
          </p>

          <Button
            type="submit"
            className="h-11 w-full gap-2 rounded-lg bg-[#541C2C] px-6 text-sm font-semibold text-white transition-all duration-150 hover:bg-[#421522] active:scale-[0.98] dark:bg-[#7D2940] dark:text-[#FAF5ED] dark:hover:bg-[#91314B] sm:w-auto"
          >
            <Send aria-hidden="true" className="size-4" />
            <span>Send Message</span>
          </Button>
        </div>
      </form>
    </div>
  )
}
