/**
 * Ace's real product catalog. The source of truth is Supabase (FreeWebsites
 * project, ace_* tables, photos in bucket ace-media). `scripts/catalog/sync.mjs`
 * snapshots it into src/data/catalog.json, which this static site reads at
 * build time. Run the sync after any catalog change, then rebuild.
 */
import data from "@/data/catalog.json"

export type CatalogImage = {
  url: string
  thumb: string
  alt: string | null
  width: number | null
  height: number | null
  source: "ace" | "supplier" | "upload"
}

export type CatalogProduct = {
  slug: string
  name: string
  brand: string | null
  category: string
  model: string | null
  description: string | null
  specs: Record<string, string>
  priceCents: number | null
  featured: boolean
  images: CatalogImage[]
}

export type CatalogCategory = { slug: string; name: string; parent: string | null; order: number }
export type CatalogBrand = { slug: string; name: string; website: string | null }

const catalog = data as {
  syncedAt: string | null
  categories: CatalogCategory[]
  brands: CatalogBrand[]
  products: CatalogProduct[]
}

export const CATEGORIES = catalog.categories
export const PRODUCTS = catalog.products

const brandsBySlug = new Map(catalog.brands.map((b) => [b.slug, b]))
const categoriesBySlug = new Map(catalog.categories.map((c) => [c.slug, c]))

export const getBrand = (slug: string | null) => (slug ? brandsBySlug.get(slug) ?? null : null)
export const getCategory = (slug: string) => categoriesBySlug.get(slug) ?? null

/** The top-level section a category belongs to: billiards, games, furniture, playsets or outdoor. */
export function topCategoryOf(slug: string): CatalogCategory | null {
  let current = categoriesBySlug.get(slug) ?? null
  while (current?.parent) current = categoriesBySlug.get(current.parent) ?? null
  return current
}

export const TOP_CATEGORIES = catalog.categories.filter((c) => !c.parent)

export const subcategoriesOf = (topSlug: string) =>
  catalog.categories.filter((c) => c.parent === topSlug).sort((a, b) => a.order - b.order)

export function productsIn(topSlug: string) {
  return catalog.products.filter((p) => topCategoryOf(p.category)?.slug === topSlug)
}

export const productHref = (p: CatalogProduct) => `/${topCategoryOf(p.category)?.slug ?? p.category}/${p.slug}`

export function formatPrice(cents: number | null) {
  if (cents == null) return null
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(cents / 100)
}

/** The compact shape the shop grid and search load as JSON (public/catalog/*.json). */
export type SlimProduct = { s: string; n: string; b: string | null; c: string; p: number | null; t: string | null; k?: string }

export function toSlim(p: CatalogProduct): SlimProduct {
  return { s: p.slug, n: p.name, b: getBrand(p.brand)?.name ?? null, c: p.category, p: p.priceCents, t: p.images[0]?.thumb ?? null }
}
