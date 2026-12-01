import { notFound } from "next/navigation"
import Link from "next/link"
import type { Metadata } from "next"
import { Check, Phone } from "lucide-react"
import { ProductGallery } from "@/components/catalog/ProductGallery"
import { ProductTile } from "@/components/catalog/ShopGrid"
import { PRODUCTS, formatPrice, getBrand, getCategory, topCategoryOf, toSlim } from "@/lib/catalog"

interface PageProps {
  params: Promise<{ category: string; slug: string }>
}

const INTEREST: Record<string, string> = {
  billiards: "Billiards",
  games: "Games",
  furniture: "Furniture",
  playsets: "Playsets",
  outdoor: "Outdoor",
}

// The deals running now, shown on the products they apply to.
const DEALS: Record<string, { label: string; perks: string[] }> = {
  "billiards-pool-tables": {
    label: "December deal",
    perks: ["Free ping pong conversion top", "Free accessory kit", "Free delivery"],
  },
  "playsets-playsets": {
    label: "Winter playset sale",
    perks: ["$500 off", "Free delivery", "Free build"],
  },
}

const findProduct = (slug: string) => PRODUCTS.find((p) => p.slug === slug)

export async function generateStaticParams() {
  return PRODUCTS.map((p) => ({ category: topCategoryOf(p.category)?.slug ?? p.category, slug: p.slug }))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const product = findProduct(slug)
  if (!product) return { title: "Product Not Found" }
  const brand = getBrand(product.brand)
  return {
    title: product.name,
    description:
      product.description?.slice(0, 155) ??
      `${brand ? `${brand.name} ` : ""}${product.name} at Ace Game Room Gallery in Fort Wayne, Indiana.`,
    openGraph: product.images[0] ? { images: [product.images[0].url] } : undefined,
  }
}

export default async function ProductPage({ params }: PageProps) {
  const { category, slug } = await params
  const product = findProduct(slug)
  const top = product ? topCategoryOf(product.category) : null
  if (!product || !top || top.slug !== category) notFound()

  const brand = getBrand(product.brand)
  const sub = getCategory(product.category)
  const price = formatPrice(product.priceCents)
  const deal = DEALS[product.category]
  const specs = Object.entries(product.specs ?? {}).filter(([, v]) => v)
  const quote = `/contact?${new URLSearchParams({ interest: INTEREST[top.slug] ?? top.name, about: product.name })}`
  const related = PRODUCTS.filter((p) => p.category === product.category && p.slug !== product.slug && p.images.length).slice(0, 4)

  return (
    <div className="bg-[#faf8f3] min-h-screen">
      <nav aria-label="Breadcrumb" className="max-w-[1400px] mx-auto px-6 lg:px-10 pt-8 pb-4 flex flex-wrap items-center gap-2 text-sm">
        <Link href="/" className="text-[#6b655e] hover:text-[#b8933a]">Home</Link>
        <span className="text-[#a8a198]">/</span>
        <Link href={`/${top.slug}`} className="text-[#6b655e] hover:text-[#b8933a]">{top.name}</Link>
        {sub && sub.slug !== top.slug && sub.name !== top.name && (
          <>
            <span className="text-[#a8a198]">/</span>
            <Link href={`/${top.slug}/?type=${sub.slug}#shop`} className="text-[#6b655e] hover:text-[#b8933a]">{sub.name}</Link>
          </>
        )}
      </nav>

      <section className="max-w-[1400px] mx-auto px-6 lg:px-10 pb-16 lg:pb-24 grid lg:grid-cols-12 gap-8 lg:gap-14">
        <div className="lg:col-span-7">
          <ProductGallery images={product.images} name={product.name} />
        </div>

        <div className="lg:col-span-5">
          {brand && <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#b8933a] mb-3">{brand.name}</p>}
          <h1 className="font-playfair text-3xl lg:text-[2.6rem] font-bold text-[#1a1612] leading-tight mb-3">{product.name}</h1>
          {product.model && <p className="text-sm text-[#6b655e] mb-6">Model {product.model}</p>}

          <p className="text-2xl font-semibold text-[#1a1612] mb-6">
            {price ?? <span className="text-lg font-normal text-[#6b655e]">Price in showroom. Call or request a quote.</span>}
          </p>

          {deal && (
            <div className="mb-6 bg-[#f1c40f] text-[#1a1612] p-5">
              <p className="font-display tracking-[0.2em] text-xs uppercase mb-2">{deal.label}</p>
              <ul className="space-y-1">
                {deal.perks.map((perk) => (
                  <li key={perk} className="flex items-center gap-2 font-medium">
                    <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                    {perk}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 mb-8">
            <Link href={quote} data-quote="" className="btn-primary justify-center">
              Request a quote
            </Link>
            <a
              href="tel:+12604323443"
              className="inline-flex items-center justify-center gap-2 px-6 py-4 border border-[#1a1612]/25 text-[#1a1612] text-sm font-semibold tracking-[0.1em] uppercase hover:border-[#1a1612] transition-colors"
            >
              <Phone className="w-4 h-4" aria-hidden="true" />
              (260) 432-3443
            </a>
          </div>

          <p className="text-sm text-[#6b655e] mb-8">
            See it at our Fort Wayne showroom, 2525 W Jefferson Blvd. Open Monday to Saturday, 10 to 6.
          </p>

          {product.description && (
            <div className="border-t border-[#1a1612]/10 pt-6 mb-6">
              <h2 className="text-xs font-semibold tracking-[0.16em] uppercase text-[#1a1612] mb-3">Details</h2>
              <p className="text-[#4f4a44] leading-relaxed whitespace-pre-line">{product.description}</p>
            </div>
          )}

          {specs.length > 0 && (
            <dl className="border-t border-[#1a1612]/10 pt-6 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
              {specs.map(([key, value]) => (
                <div key={key} className="contents">
                  <dt className="text-[#6b655e]">{key}</dt>
                  <dd className="text-[#1a1612]">{String(value)}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </section>

      {related.length > 0 && (
        <section className="border-t border-[#1a1612]/8 py-14 lg:py-20">
          <div className="max-w-[1400px] mx-auto px-6 lg:px-10">
            <h2 className="font-playfair text-2xl lg:text-3xl font-bold text-[#1a1612] mb-6">More {sub?.name.toLowerCase() ?? top.name.toLowerCase()}</h2>
            <ul className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-5">
              {related.map((p) => (
                <li key={p.slug}>
                  <ProductTile product={toSlim(p)} top={top.slug} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </div>
  )
}
