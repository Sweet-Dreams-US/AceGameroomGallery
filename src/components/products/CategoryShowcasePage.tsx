import Image from "next/image"
import Link from "next/link"
import { ArrowRight, Check, Clock, MapPin, Phone } from "lucide-react"
import type { CategoryShowcase } from "@/lib/showcase"

function quoteHref(interest: string, about?: string) {
  const params = new URLSearchParams({ interest })
  if (about) params.set("about", about)
  return `/contact?${params.toString()}`
}

/**
 * A category page: a short photo hero, the shop grid of every product Ace
 * carries in it (passed in as children), then services and the showroom.
 */
export function CategoryShowcasePage({
  name,
  showcase,
  children,
}: {
  name: string
  showcase: CategoryShowcase
  children?: React.ReactNode
}) {
  return (
    <div className="bg-[#faf8f3] min-h-screen">
      {/* Hero */}
      <section className="relative min-h-[420px] h-[52vh] flex items-end overflow-hidden pt-28">
        <Image
          src={showcase.heroImage}
          alt={showcase.heroImageAlt}
          fill
          className="object-cover"
          style={{ objectPosition: showcase.heroImagePosition }}
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/60 to-[#0a0a0a]/10" />

        {/* Bottom padding keeps the buttons clear of the form dock */}
        <div className="relative max-w-[1400px] mx-auto px-6 lg:px-10 pb-12 lg:pb-16 w-full">
          <nav aria-label="Breadcrumb" className="flex items-center gap-3 text-sm mb-6">
            <Link href="/" className="text-white/70 hover:text-[#d4a843] transition-colors">
              Home
            </Link>
            <span className="text-white/40">/</span>
            <span className="text-white">{name}</span>
          </nav>

          <h1 className="hero-headline text-white mb-8">{name}</h1>
          <div className="flex flex-col sm:flex-row gap-4">
            <Link href={quoteHref(showcase.interest)} data-quote="" className="btn-primary">
              Request a Quote
            </Link>
            <a
              href="tel:+12604323443"
              className="inline-flex items-center justify-center gap-2.5 px-8 py-4 text-white border border-white/40 hover:bg-white hover:text-[#1a1612] transition-all duration-300 text-sm font-semibold tracking-[0.1em] uppercase"
            >
              <Phone className="w-4 h-4" aria-hidden="true" />
              (260) 432-3443
            </a>
          </div>
        </div>
      </section>

      {children}

      {/* Services */}
      {showcase.services && (
        <section className="bg-[#f4efe6] border-y border-[#1a1612]/8 py-16 lg:py-20">
          <div className="max-w-[1200px] mx-auto px-6 lg:px-10 grid lg:grid-cols-2 gap-8 lg:gap-16 items-center">
            <div>
              <p className="section-number mb-3">Services</p>
              <h2 className="font-playfair text-3xl lg:text-4xl font-bold text-[#1a1612] mb-5 leading-tight">
                {showcase.services.heading}
              </h2>
              <Link href="/services" className="btn-ghost group">
                See all services
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
            <ul className="space-y-4">
              {showcase.services.items.map((item) => (
                <li key={item} className="flex items-start gap-3 text-lg text-[#1a1612]">
                  <Check className="w-5 h-5 mt-1 shrink-0 text-[#b8933a]" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Visit */}
      <section className="dark-section py-20 lg:py-28">
        <div className="max-w-[1200px] mx-auto px-6 lg:px-10 grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          <div>
            <p className="eyebrow mb-4">Visit the showroom</p>
            <h2 className="font-playfair text-4xl lg:text-5xl font-bold text-[#f5f1ea] mb-6 leading-[1.1]">
              Not sure what you need?{" "}
              <span className="ace-gradient-text italic">Ask us.</span>
            </h2>
            <Link href={quoteHref(showcase.interest)} data-quote="" className="btn-primary">
              Request a Quote
            </Link>
          </div>
          <ul className="space-y-5 text-[#f5f1ea]">
            <li className="flex items-start gap-4">
              <MapPin className="w-5 h-5 mt-0.5 shrink-0 text-[#d4a843]" aria-hidden="true" />
              2525 W Jefferson Blvd, Fort Wayne, IN 46802
            </li>
            <li className="flex items-start gap-4">
              <Clock className="w-5 h-5 mt-0.5 shrink-0 text-[#d4a843]" aria-hidden="true" />
              Monday to Saturday, 10:00 AM to 6:00 PM. Closed Sunday.
            </li>
            <li className="flex items-start gap-4">
              <Phone className="w-5 h-5 mt-0.5 shrink-0 text-[#d4a843]" aria-hidden="true" />
              <a href="tel:+12604323443" className="hover:text-[#d4a843] transition-colors">
                (260) 432-3443
              </a>
            </li>
          </ul>
        </div>
      </section>
    </div>
  )
}
