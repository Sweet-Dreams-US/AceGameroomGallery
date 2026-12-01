"use client"

import { useEffect, useMemo, useState } from "react"
import { Search } from "lucide-react"
import { withAssetBasePath } from "@/lib/brand-images"
import type { SlimProduct } from "@/lib/catalog"
import { ProductTile } from "./ShopGrid"

/** Search across every product. The index loads the first time the box is used. */
export function CatalogSearch() {
  const [index, setIndex] = useState<SlimProduct[] | null>(null)
  const [query, setQuery] = useState("")
  const [wanted, setWanted] = useState(false)

  useEffect(() => {
    if (!wanted || index) return
    fetch(withAssetBasePath("/catalog/search.json"))
      .then((r) => r.json())
      .then(setIndex)
      .catch(() => {})
  }, [wanted, index])

  const results = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean)
    if (!index || !words.length) return []
    return index.filter((p) => words.every((w) => `${p.n} ${p.b ?? ""}`.toLowerCase().includes(w))).slice(0, 24)
  }, [index, query])

  return (
    <div>
      <label className="relative block max-w-2xl">
        <span className="sr-only">Search all products</span>
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#a8a198]" aria-hidden="true" />
        <input
          type="search"
          value={query}
          onFocus={() => setWanted(true)}
          onChange={(e) => {
            setWanted(true)
            setQuery(e.target.value)
          }}
          placeholder="Search every product: “Olhausen”, “McDermott G”, “bar stool”"
          className="w-full h-14 pl-12 pr-4 bg-white border border-[#1a1612]/15 rounded-xl text-base text-[#1a1612] placeholder:text-[#a8a198] focus:outline-none focus:border-[#1a1612]/50"
        />
      </label>
      {query.trim() && (
        <div className="mt-6">
          <p className="text-sm text-[#6b655e] mb-4" aria-live="polite">
            {!index ? "Loading…" : results.length === 24 ? "Top 24 matches" : `${results.length} ${results.length === 1 ? "match" : "matches"}`}
          </p>
          <ul className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 lg:gap-5">
            {results.map((p) => (
              <li key={p.s}>
                <ProductTile product={p} top={p.k ?? ""} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
