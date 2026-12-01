import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { CatalogSearch } from "@/components/catalog/CatalogSearch"
import { PRODUCTS, TOP_CATEGORIES, productsIn, subcategoriesOf } from "@/lib/catalog"

export const metadata: Metadata = {
  title: "Shop All Products",
  description: `Browse ${PRODUCTS.length.toLocaleString()} products at Ace Game Room Gallery in Fort Wayne: pool tables, cues, lighting, games, darts, bar furniture, playsets and outdoor.`,
}

export default function CollectionPage() {
  return (
    <div className="bg-[#faf8f3] min-h-screen">
      <section className="max-w-[1400px] mx-auto px-6 lg:px-10 pt-10 lg:pt-16 pb-10">
        <h1 className="font-playfair text-4xl lg:text-6xl font-bold text-[#1a1612] mb-3">Shop all products</h1>
        <p className="text-[#6b655e] mb-8">{PRODUCTS.length.toLocaleString()} products in stock or ready to order.</p>
        <CatalogSearch />
      </section>

      <section className="max-w-[1400px] mx-auto px-6 lg:px-10 pb-20 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {TOP_CATEGORIES.map((top) => {
          const products = productsIn(top.slug)
          const cover = products.find((p) => p.images[0]?.source === "supplier")?.images[0] ?? products[0]?.images[0]
          const subs = subcategoriesOf(top.slug)
            .map((s) => ({ ...s, count: products.filter((p) => p.category === s.slug).length }))
            .filter((s) => s.count > 0)
          return (
            <article key={top.slug} className="bg-white border border-[#1a1612]/8 flex flex-col">
              <Link href={`/${top.slug}`} className="group relative block aspect-[4/3] overflow-hidden">
                {cover && (
                  <Image src={cover.url} alt="" fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                )}
              </Link>
              <div className="p-5 lg:p-6 flex flex-col flex-1">
                <div className="flex items-baseline justify-between gap-4 mb-4">
                  <h2 className="font-playfair text-2xl lg:text-3xl font-bold text-[#1a1612]">
                    <Link href={`/${top.slug}`} className="hover:text-[#c0392b] transition-colors">{top.name}</Link>
                  </h2>
                  <span className="text-sm text-[#6b655e]">{products.length}</span>
                </div>
                <ul className="flex flex-wrap gap-2 mb-5">
                  {subs.map((s) => (
                    <li key={s.slug}>
                      <Link
                        href={`/${top.slug}/?type=${s.slug}#shop`}
                        className="inline-block px-3 py-1.5 rounded-full border border-[#1a1612]/15 text-sm text-[#1a1612] hover:border-[#1a1612]/40"
                      >
                        {s.name} <span className="text-[#a8a198]">{s.count}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link href={`/${top.slug}`} className="mt-auto inline-flex items-center gap-2 text-sm font-semibold text-[#1a1612] hover:text-[#c0392b]">
                  Shop {top.name.toLowerCase()}
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </article>
          )
        })}
      </section>
    </div>
  )
}
