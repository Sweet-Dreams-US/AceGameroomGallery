"use client"

import { useEffect, useMemo, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { Search } from "lucide-react"
import { withAssetBasePath } from "@/lib/brand-images"
import type { SlimProduct } from "@/lib/catalog"

type Sub = { slug: string; name: string; count: number }
type Sort = "featured" | "price-asc" | "price-desc" | "name"

const PAGE = 24
const money = (cents: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(cents / 100)

/**
 * Every product in one section, with type chips, brand filter, sort and search.
 * The first page is rendered on the server; the full list loads as JSON.
 */
export function ShopGrid({ top, subs, initial, total }: { top: string; subs: Sub[]; initial: SlimProduct[]; total: number }) {
  const [all, setAll] = useState<SlimProduct[] | null>(null)
  const [sub, setSub] = useState<string>("all")
  const [brand, setBrand] = useState<string>("all")
  const [sort, setSort] = useState<Sort>("featured")
  const [query, setQuery] = useState("")
  const [shown, setShown] = useState(PAGE)

  useEffect(() => {
    let live = true
    fetch(withAssetBasePath(`/catalog/${top}.json`))
      .then((r) => r.json())
      .then((list: SlimProduct[]) => {
        if (!live) return
        setAll(list)
        // Open on a type when the URL asks for one, e.g. /billiards/?type=billiards-cues
        const type = new URLSearchParams(window.location.search).get("type")
        if (type) setSub(type)
      })
      .catch(() => {})
    return () => {
      live = false
    }
  }, [top])

  const source = all ?? initial
  const inSub = useMemo(() => (sub === "all" ? source : source.filter((p) => p.c === sub)), [source, sub])
  const brands = useMemo(() => {
    const counts = new Map<string, number>()
    for (const p of inSub) if (p.b) counts.set(p.b, (counts.get(p.b) ?? 0) + 1)
    return [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0]))
  }, [inSub])

  const results = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean)
    let list = inSub.filter(
      (p) => (brand === "all" || p.b === brand) && words.every((w) => `${p.n} ${p.b ?? ""}`.toLowerCase().includes(w)),
    )
    if (sort === "price-asc") list = [...list].sort((a, b) => (a.p ?? Infinity) - (b.p ?? Infinity))
    if (sort === "price-desc") list = [...list].sort((a, b) => (b.p ?? -1) - (a.p ?? -1))
    if (sort === "name") list = [...list].sort((a, b) => a.n.localeCompare(b.n))
    return list
  }, [inSub, brand, query, sort])

  const pick = (next: string) => {
    setSub(next)
    setBrand("all")
    setShown(PAGE)
    const url = new URL(window.location.href)
    if (next === "all") url.searchParams.delete("type")
    else url.searchParams.set("type", next)
    window.history.replaceState(null, "", url)
  }

  const loading = !all && (sub !== "all" || brand !== "all" || query !== "" || sort !== "featured" || shown > PAGE)

  return (
    <section id="shop" className="max-w-[1400px] mx-auto px-6 lg:px-10 py-10 lg:py-14 scroll-mt-24">
      {/* Type chips */}
      <div className="flex gap-2 overflow-x-auto pb-2 -mx-6 px-6 lg:mx-0 lg:px-0 lg:flex-wrap [scrollbar-width:none]">
        {[{ slug: "all", name: "All", count: total }, ...subs].map((s) => (
          <button
            key={s.slug}
            type="button"
            onClick={() => pick(s.slug)}
            aria-pressed={sub === s.slug}
            className={`m-0 shrink-0 px-4 py-2 rounded-full border text-sm normal-case tracking-normal transition-colors ${
              sub === s.slug
                ? "bg-[#1a1612] border-[#1a1612] text-[#f5efe6]"
                : "bg-white border-[#1a1612]/15 text-[#1a1612] hover:border-[#1a1612]/40"
            }`}
          >
            {s.name} <span className={sub === s.slug ? "text-[#f5efe6]/60" : "text-[#a8a198]"}>{s.count}</span>
          </button>
        ))}
      </div>

      {/* Search, brand and sort */}
      <div className="mt-4 mb-6 grid grid-cols-2 gap-3 sm:grid-cols-[1fr_auto_auto] items-center">
        <label className="relative block col-span-2 sm:col-span-1">
          <span className="sr-only">Search</span>
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#a8a198]" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setShown(PAGE)
            }}
            placeholder="Search by name, brand or model"
            className="w-full h-11 pl-9 pr-3 bg-white border border-[#1a1612]/15 rounded-lg text-base sm:text-sm text-[#1a1612] placeholder:text-[#a8a198] focus:outline-none focus:border-[#1a1612]/50"
          />
        </label>
        <select
          value={brand}
          onChange={(e) => {
            setBrand(e.target.value)
            setShown(PAGE)
          }}
          aria-label="Brand"
          className="h-11 min-w-0 px-3 bg-white border border-[#1a1612]/15 rounded-lg text-base sm:text-sm text-[#1a1612]"
        >
          <option value="all">All brands</option>
          {brands.map(([name, count]) => (
            <option key={name} value={name}>
              {name} ({count})
            </option>
          ))}
        </select>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as Sort)}
          aria-label="Sort"
          className="h-11 min-w-0 px-3 bg-white border border-[#1a1612]/15 rounded-lg text-base sm:text-sm text-[#1a1612]"
        >
          <option value="featured">Featured</option>
          <option value="price-desc">Price: high to low</option>
          <option value="price-asc">Price: low to high</option>
          <option value="name">Name</option>
        </select>
      </div>

      <p className="text-sm text-[#6b655e] mb-4" aria-live="polite">
        {loading ? "Loading…" : `${results.length} ${results.length === 1 ? "product" : "products"}`}
      </p>

      <ul className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 lg:gap-5">
        {results.slice(0, shown).map((p) => (
          <li key={p.s}>
            <ProductTile product={p} top={top} />
          </li>
        ))}
      </ul>

      {!loading && results.length === 0 && (
        <p className="py-16 text-center text-[#6b655e]">Nothing matches that. Try another search, or call us at (260) 432-3443.</p>
      )}

      {results.length > shown && (
        <div className="mt-8 text-center">
          <button type="button" onClick={() => setShown((n) => n + PAGE * 2)} className="btn-secondary m-0">
            Show more ({results.length - shown} left)
          </button>
        </div>
      )}
    </section>
  )
}

export function ProductTile({ product, top }: { product: SlimProduct; top: string }) {
  return (
    <Link
      href={`/${top}/${product.s}`}
      className="group flex h-full flex-col bg-white border border-[#1a1612]/8 hover:border-[#1a1612]/25 hover:shadow-[0_12px_30px_rgba(26,22,18,0.08)] transition-all duration-300"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-white">
        {product.t ? (
          <Image
            src={product.t}
            alt=""
            fill
            sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-[#f4efe6] text-[11px] tracking-[0.2em] uppercase text-[#a8a198]">
            Photo coming soon
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3 lg:p-4 border-t border-[#1a1612]/6">
        {product.b && <p className="text-[10px] lg:text-[11px] font-semibold tracking-[0.14em] uppercase text-[#b8933a]">{product.b}</p>}
        <h3 className="text-sm lg:text-[15px] font-medium leading-snug text-[#1a1612] line-clamp-2 group-hover:text-[#c0392b] transition-colors">
          {product.n}
        </h3>
        <p className="mt-auto pt-1.5 text-sm font-semibold text-[#1a1612]">
          {product.p != null ? money(product.p) : <span className="font-normal text-[#6b655e]">Price in showroom</span>}
        </p>
      </div>
    </Link>
  )
}
