"use client"

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react"
import { Phone } from "lucide-react"
import { saveInquiry } from "@/lib/inquiries"

/**
 * The bottom form dock: a bar along the bottom with the first question, and a
 * sheet that slides up with the quote form. Built from the Sweet Dreams form
 * dock (docs/BOTTOM-FORM-DOCK.md in the Sweet Dreams website repo).
 *
 * Opens from: a bar answer, any <a href="#start">, any link with a data-quote
 * attribute (its ?interest= and ?about= are read), or arriving with #start.
 * Closes on the handle, the dimmed page, or Escape. Typed answers stay until
 * reload. After a request is sent, the bar is hidden for the rest of the visit.
 */

const CHOICES = [
  { label: "Billiards", interest: "Billiards" },
  { label: "Games", interest: "Games" },
  { label: "Furniture", interest: "Furniture" },
  { label: "Playsets", interest: "Playsets" },
  { label: "Outdoor", interest: "Outdoor" },
  { label: "Service", interest: "Services" },
]

const SENT_KEY = "ace-dock-sent"
const SENT_EVENT = "ace-dock-sent"

function subscribeToSent(onChange: () => void) {
  window.addEventListener(SENT_EVENT, onChange)
  return () => window.removeEventListener(SENT_EVENT, onChange)
}

function wasSentThisVisit() {
  try {
    return window.sessionStorage.getItem(SENT_KEY) === "1"
  } catch {
    return false
  }
}

type OpenOptions = { interest?: string | null; about?: string | null }
type Errors = { name?: string; contact?: string }

const inputClass =
  "w-full bg-white border border-[#1a1612]/15 px-4 py-3 text-base text-[#1a1612] placeholder:text-[#a8a198] focus:outline-none focus:border-[#d4a843] focus:ring-2 focus:ring-[#d4a843]/30"

export function QuoteDock() {
  const sentThisVisit = useSyncExternalStore(subscribeToSent, wasSentThisVisit, () => false)

  const [isOpen, setIsOpen] = useState(false)
  const [isSent, setIsSent] = useState(false)
  const [interest, setInterest] = useState("")
  const [message, setMessage] = useState("")
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [email, setEmail] = useState("")
  const [errors, setErrors] = useState<Errors>({})

  const firstFieldRef = useRef<HTMLTextAreaElement>(null)
  const returnFocusRef = useRef<Element | null>(null)

  const openDock = useCallback((options?: OpenOptions) => {
    if (options?.interest) setInterest(options.interest)
    const about = options?.about
    if (about) {
      setMessage((current) => current.trim() || `I'd like to know more about ${about.toLowerCase()}.`)
    }
    returnFocusRef.current = document.activeElement
    setIsOpen(true)
  }, [])

  const closeDock = useCallback(() => {
    setIsOpen(false)
    if (window.location.hash === "#start") {
      window.history.replaceState(null, "", window.location.pathname + window.location.search)
    }
  }, [])

  // Any quote button on the page opens the dock instead of leaving for /contact.
  // Capture phase, so this runs before Next's <Link> navigates.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const link = (event.target as Element | null)?.closest?.<HTMLAnchorElement>(
        'a[href="#start"], a[data-quote]',
      )
      if (!link) return
      event.preventDefault()
      const url = new URL(link.href, window.location.href)
      openDock({ interest: url.searchParams.get("interest"), about: url.searchParams.get("about") })
    }
    const onHashChange = () => {
      if (window.location.hash === "#start") openDock()
    }
    document.addEventListener("click", onClick, true)
    window.addEventListener("hashchange", onHashChange)
    onHashChange()
    return () => {
      document.removeEventListener("click", onClick, true)
      window.removeEventListener("hashchange", onHashChange)
    }
  }, [openDock])

  // While open: lock the page behind, move focus in, and close on Escape.
  useEffect(() => {
    if (!isOpen) return
    const root = document.documentElement
    const previousOverflow = root.style.overflow
    root.style.overflow = "hidden"
    const focusTimer = window.setTimeout(() => firstFieldRef.current?.focus({ preventScroll: true }), 350)
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeDock()
    }
    document.addEventListener("keydown", onKey)
    return () => {
      root.style.overflow = previousOverflow
      window.clearTimeout(focusTimer)
      document.removeEventListener("keydown", onKey)
      const returnTo = returnFocusRef.current
      if (returnTo instanceof HTMLElement) returnTo.focus({ preventScroll: true })
    }
  }, [isOpen, closeDock])

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    const nextErrors: Errors = {}
    if (!name.trim()) nextErrors.name = "Please add your name."
    const emailValue = email.trim()
    if (!emailValue && !phone.trim()) nextErrors.contact = "Add a phone number or email so we can reach you."
    else if (emailValue && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue))
      nextErrors.contact = "That email doesn't look right."
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    saveInquiry({
      name,
      email,
      phone,
      interest: interest || "Not sure yet",
      message: message.trim() || (interest ? `Interested in ${interest.toLowerCase()}.` : "Requested a quote."),
    })
    setIsSent(true)
    try {
      window.sessionStorage.setItem(SENT_KEY, "1")
    } catch {
      // Without storage the bar simply stays for this visit.
    }
    window.dispatchEvent(new Event(SENT_EVENT))
  }

  return (
    <>
      {/* The bar */}
      {!sentThisVisit && (
        <div
          className="fixed z-[35] inset-x-0 bottom-0 bg-[#f1c40f] text-[#1a1612] rounded-t-2xl shadow-[0_-8px_30px_rgba(0,0,0,0.25)] px-4 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] lg:left-1/2 lg:right-auto lg:bottom-4 lg:w-[760px] lg:-translate-x-1/2 lg:rounded-2xl lg:px-5 lg:py-3 lg:flex lg:items-center lg:gap-4"
          inert={isOpen}
          aria-hidden={isOpen}
        >
          <p className="text-[13px] lg:text-sm font-semibold mb-1.5 lg:mb-0 lg:shrink-0">What are you shopping for?</p>
          <div className="grid grid-cols-3 gap-1.5 lg:gap-2 lg:flex lg:flex-1 lg:justify-end">
            {CHOICES.map((choice) => (
              <button
                key={choice.label}
                type="button"
                onClick={() => openDock({ interest: choice.interest })}
                className="m-0 px-2 py-1.5 lg:py-2 lg:px-3 text-[13px] leading-tight normal-case border border-[#1a1612]/30 rounded-lg text-[#1a1612] bg-[#f1c40f] hover:bg-[#1a1612] hover:border-[#1a1612] hover:text-[#f1c40f] transition-colors"
              >
                {choice.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* The dimmed page behind the sheet */}
      <div
        className={`fixed inset-0 z-[10010] bg-[#0a0a0a]/55 transition-opacity duration-300 motion-reduce:transition-none ${
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={closeDock}
        aria-hidden="true"
      />

      {/* The sheet */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="quote-dock-title"
        inert={!isOpen}
        aria-hidden={!isOpen}
        className={`fixed z-[10020] inset-x-0 bottom-0 max-h-[90svh] overflow-y-auto overscroll-contain bg-[#faf8f3] rounded-t-2xl shadow-[0_-12px_40px_rgba(0,0,0,0.3)] transition-[transform,visibility] duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none lg:left-1/2 lg:right-auto lg:w-[560px] lg:-translate-x-1/2 ${
          isOpen ? "visible translate-y-0" : "invisible translate-y-full"
        }`}
      >
        <button
          type="button"
          onClick={closeDock}
          className="m-0 w-full flex justify-center pt-3 pb-2"
          aria-label="Close the quote form"
        >
          <span className="block w-12 h-1.5 rounded-full bg-[#1a1612]/20" />
        </button>

        <div className="px-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] lg:px-8 lg:pb-8">
          {isSent ? (
            <div className="py-8 text-center">
              <h2 id="quote-dock-title" className="font-playfair text-3xl font-bold text-[#1a1612] mb-3">
                Thanks, {name.trim().split(" ")[0]}.
              </h2>
              <p className="text-[#4f4a44] mb-8">
                Your request is in. We&apos;ll get back to you soon.
              </p>
              <button type="button" onClick={closeDock} className="btn-secondary m-0">
                Back to the site
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              <h2 id="quote-dock-title" className="font-playfair text-2xl lg:text-3xl font-bold text-[#1a1612] mb-1">
                Get a free quote
              </h2>
              <p className="text-sm text-[#6b655e] mb-5">
                Tell us what you&apos;re after and someone from the showroom will reach out.
              </p>

              <fieldset className="mb-4">
                <legend className="text-sm font-medium text-[#1a1612] mb-2">What are you shopping for?</legend>
                <div className="grid grid-cols-3 gap-2">
                  {CHOICES.map((choice) => {
                    const isPicked = interest === choice.interest
                    return (
                      <button
                        key={choice.label}
                        type="button"
                        aria-pressed={isPicked}
                        onClick={() => setInterest(isPicked ? "" : choice.interest)}
                        className={`m-0 px-2 py-2.5 text-sm normal-case rounded-lg border transition-colors ${
                          isPicked
                            ? "bg-[#1a1612] border-[#1a1612] text-[#f5efe6]"
                            : "bg-white border-[#1a1612]/15 text-[#1a1612] hover:border-[#d4a843]"
                        }`}
                      >
                        {choice.label}
                      </button>
                    )
                  })}
                </div>
              </fieldset>

              <label className="block mb-4">
                <span className="block text-sm font-medium text-[#1a1612] mb-2">
                  Anything we should know? <span className="font-normal text-[#a8a198]">(optional)</span>
                </span>
                <textarea
                  ref={firstFieldRef}
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Room size, the model you saw, your timeline..."
                  className={`${inputClass} resize-none`}
                />
              </label>

              <label className="block mb-4">
                <span className="block text-sm font-medium text-[#1a1612] mb-2">Your name</span>
                <input
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  aria-invalid={Boolean(errors.name)}
                  className={inputClass}
                />
                {errors.name && <span className="block mt-1 text-sm text-[#c0392b]">{errors.name}</span>}
              </label>

              <div className="grid sm:grid-cols-2 gap-4 mb-1">
                <label className="block">
                  <span className="block text-sm font-medium text-[#1a1612] mb-2">Phone</span>
                  <input
                    type="tel"
                    autoComplete="tel"
                    inputMode="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    aria-invalid={Boolean(errors.contact)}
                    className={inputClass}
                  />
                </label>
                <label className="block">
                  <span className="block text-sm font-medium text-[#1a1612] mb-2">Email</span>
                  <input
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    aria-invalid={Boolean(errors.contact)}
                    className={inputClass}
                  />
                </label>
              </div>
              {errors.contact && <p className="mt-1 text-sm text-[#c0392b]">{errors.contact}</p>}

              <button type="submit" className="btn-primary m-0 w-full justify-center mt-6">
                Send my request
              </button>

              <a
                href="tel:+12604323443"
                className="mt-4 flex items-center justify-center gap-2 text-sm text-[#6b655e] hover:text-[#c0392b] transition-colors"
              >
                <Phone className="w-4 h-4" aria-hidden="true" />
                Rather call? (260) 432-3443
              </a>
            </form>
          )}
        </div>
      </div>
    </>
  )
}
