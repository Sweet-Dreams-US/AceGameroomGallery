"use client"

import { motion } from "framer-motion"
import Link from "next/link"
import { MapPin, Clock, Phone, ArrowUpRight } from "lucide-react"
import { withAssetBasePath } from "@/lib/brand-images"
import { LoopVideo } from "@/components/media/LoopVideo"

// Placeholder loop cut from the showroom film. Swap in the drone shot here
// when it arrives (muted, no audio track needed, ideally under 3MB).
const LOCATION_VIDEO = "/videos/location-placeholder.mp4"
const LOCATION_POSTER = "/videos/location-placeholder-poster.webp"

export function ShowroomCta() {
  return (
    <section className="bg-[#faf8f3] py-20 lg:py-28 relative overflow-hidden">
      <div className="max-w-[1600px] mx-auto px-6 lg:px-10">
        <div className="grid grid-cols-12 gap-6 lg:gap-12 items-center">
          {/* Looping showroom video */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.8, ease: [0.23, 1, 0.32, 1] }}
            className="col-span-12 lg:col-span-7"
          >
            <div className="relative aspect-[16/11] overflow-hidden bg-[#1a1612]">
              <LoopVideo
                src={withAssetBasePath(LOCATION_VIDEO)}
                poster={withAssetBasePath(LOCATION_POSTER)}
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute bottom-6 left-6 lg:bottom-10 lg:left-10 scarcity-badge">
                10,000+ SQ FT · FORT WAYNE
              </div>
            </div>
          </motion.div>

          {/* Content */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.8, ease: [0.23, 1, 0.32, 1], delay: 0.15 }}
            className="col-span-12 lg:col-span-5"
          >
            <h2 className="font-playfair text-4xl lg:text-6xl font-bold text-[#1a1612] leading-[1.05] mb-8 lg:mb-10">
              Visit the showroom
            </h2>

            <div className="space-y-5 mb-10">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-[#d4a843]/10 border border-[#d4a843]/30 flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-4 h-4 text-[#b8933a]" />
                </div>
                <div>
                  <p className="text-xs eyebrow mb-1">Location</p>
                  <p className="text-[#1a1612]">2525 W Jefferson Blvd</p>
                  <p className="text-sm text-[#6b655e]">Fort Wayne, IN 46802</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-[#d4a843]/10 border border-[#d4a843]/30 flex items-center justify-center flex-shrink-0">
                  <Clock className="w-4 h-4 text-[#b8933a]" />
                </div>
                <div>
                  <p className="text-xs eyebrow mb-1">Hours</p>
                  <p className="text-[#1a1612]">Monday to Saturday</p>
                  <p className="text-sm text-[#6b655e]">10:00 AM to 6:00 PM · Sunday Closed</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-[#d4a843]/10 border border-[#d4a843]/30 flex items-center justify-center flex-shrink-0">
                  <Phone className="w-4 h-4 text-[#b8933a]" />
                </div>
                <div>
                  <p className="text-xs eyebrow mb-1">Call</p>
                  <a
                    href="tel:+12604323443"
                    className="text-[#1a1612] hover:text-[#b8933a] transition-colors"
                  >
                    (260) 432-3443
                  </a>
                  <p className="text-sm text-[#6b655e]">Ask for Bret.</p>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <a
                href="https://maps.google.com/?q=2525+W+Jefferson+Blvd,+Fort+Wayne,+IN+46802"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary group"
              >
                Get Directions
                <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
              <Link href="/contact" data-quote="" className="btn-secondary">
                Request a Quote
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
