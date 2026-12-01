"use client"

import { motion } from "framer-motion"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { BRAND_IMAGES, withAssetBasePath } from "@/lib/brand-images"

export function FinalCta() {
  return (
    <section className="dark-section py-24 lg:py-32 relative overflow-hidden">
      {/* Background — Higgsfield pool table corner banner */}
      <div
        className="absolute inset-0 opacity-[0.18]"
        style={{
          backgroundImage: `url('${withAssetBasePath(BRAND_IMAGES.poolTableBanner)}')`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#121212]/95 via-[#0d0d0d]/85 to-[#121212]/95" />

      {/* Hand-painted ACE wordmark watermark, large and faint behind the headline */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <img
          src={withAssetBasePath(BRAND_IMAGES.aceLogoLight)}
          alt=""
          aria-hidden="true"
          className="w-[80%] md:w-[60%] max-w-[700px] opacity-[0.06]"
        />
      </div>

      {/* Decorative gold frame lines */}
      <div className="absolute top-10 left-10 right-10 h-px bg-gradient-to-r from-transparent via-[#d4a843]/40 to-transparent" />
      <div className="absolute bottom-10 left-10 right-10 h-px bg-gradient-to-r from-transparent via-[#d4a843]/40 to-transparent" />

      <div className="relative max-w-[1400px] mx-auto px-6 lg:px-10 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.8 }}
        >
          {/* Diamond rail ornament */}
          <div className="flex items-center justify-center gap-3 mb-8 opacity-70">
            {[1, 2, 3, 4, 5].map((i) => (
              <span
                key={i}
                className="w-2 h-2 rotate-45 bg-gradient-to-br from-[#e67e22] to-[#f1c40f] shadow-[0_1px_2px_rgba(0,0,0,0.4)]"
              />
            ))}
          </div>

          <h2 className="font-playfair font-black leading-[0.95] text-[#f5f1ea] mb-10 text-[clamp(3rem,8vw,7rem)]">
            Get a{" "}
            <span
              className="ace-gradient-text italic"
              style={{
                filter:
                  "drop-shadow(0 3px 0 rgba(92, 30, 12, 0.55)) drop-shadow(0 8px 24px rgba(192, 57, 43, 0.3))",
              }}
            >
              free quote.
            </span>
          </h2>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <Link href="/contact" data-quote="" className="btn-primary group">
              Request a Quote
              <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
            <Link
              href="/experience"
              className="inline-flex items-center justify-center gap-2.5 px-8 py-4 bg-transparent text-[#f5f1ea] font-semibold text-sm tracking-[0.1em] uppercase border border-[#f5f1ea]/60 hover:bg-[#f5f1ea] hover:text-[#121212] transition-all duration-[400ms]"
            >
              Visit the Showroom
            </Link>
          </div>

          {/* Trust markers */}
          <div className="flex flex-wrap items-center justify-center gap-6 lg:gap-10 pt-12 border-t border-white/10 max-w-3xl mx-auto">
            <TrustMark label="Free delivery & install" />
            <TrustMark label="Wells Fargo financing" />
            <TrustMark label="Lifetime warranties" />
            <TrustMark label="Price match guarantee" />
          </div>
        </motion.div>
      </div>
    </section>
  )
}

function TrustMark({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-2 text-xs lg:text-sm text-[#a8a198]">
      <span className="w-1.5 h-1.5 rounded-full bg-[#d4a843]" />
      {label}
    </div>
  )
}
