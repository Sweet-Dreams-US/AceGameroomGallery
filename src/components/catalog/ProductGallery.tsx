"use client"

import { useState } from "react"
import Image from "next/image"
import type { CatalogImage } from "@/lib/catalog"

/** Main photo with thumbnails underneath when there's more than one. */
export function ProductGallery({ images, name }: { images: CatalogImage[]; name: string }) {
  const [active, setActive] = useState(0)
  const current = images[active]

  if (!current) {
    return (
      <div className="aspect-[4/3] flex items-center justify-center bg-[#f4efe6] text-xs tracking-[0.2em] uppercase text-[#a8a198]">
        Photo coming soon
      </div>
    )
  }

  return (
    <div>
      <div className="relative aspect-[4/3] overflow-hidden bg-white border border-[#1a1612]/8">
        <Image src={current.url} alt={current.alt ?? name} fill priority sizes="(max-width: 1024px) 100vw, 55vw" className="object-cover" />
      </div>
      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-4 gap-2 lg:gap-3">
          {images.map((img, i) => (
            <button
              key={img.url}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Show photo ${i + 1} of ${images.length}`}
              aria-current={i === active}
              className={`m-0 p-0 relative aspect-[4/3] overflow-hidden bg-white border-2 transition-colors ${
                i === active ? "border-[#1a1612]" : "border-[#1a1612]/8 hover:border-[#1a1612]/30"
              }`}
            >
              <Image src={img.thumb} alt="" fill sizes="160px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
