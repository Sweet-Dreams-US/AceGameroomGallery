// Loads Ace's crawled product inventory into Supabase (categories, brands, products).
// Safe to re-run: rows are matched on slug / ace_product_id.
//   node scripts/catalog/import-products.mjs path/to/ace-inventory.json
import fs from "node:fs"
import { upsert, slugify } from "./lib.mjs"

const file = process.argv[2]
if (!file) throw new Error("usage: import-products.mjs <ace-inventory.json>")
const { products } = JSON.parse(fs.readFileSync(file, "utf8"))

// Ace's top-level store sections, mapped onto the site's sections.
const TOP = {
  Billiards: { slug: "billiards", name: "Billiards", sort: 1 },
  Games: { slug: "games", name: "Games", sort: 2 },
  Furniture: { slug: "furniture", name: "Furniture", sort: 3 },
  "Rainbow Play Systems": { slug: "playsets", name: "Playsets", sort: 4 },
  Outdoor: { slug: "outdoor", name: "Outdoor", sort: 5 },
}
const SUB_RENAMES = {
  "Billiard Tables": "Pool Tables",
  "Rainbow Accessories": "Playset Accessories",
  "Residential Playsets": "Playsets",
  "Darts and Dartboards": "Darts & Dartboards",
  "Poker and Game Tables": "Poker & Game Tables",
}

const categories = new Map()
const brands = new Map()
const rows = []
const usedSlugs = new Set()

for (const p of products) {
  const parts = (p.ace_category || "").split(" > ")
  const top = TOP[parts[0]]
  if (!top) { console.warn("skip, unknown section:", p.ace_category, p.name); continue }
  categories.set(top.slug, { slug: top.slug, name: top.name, parent_slug: null, sort_order: top.sort })

  let categorySlug = top.slug
  if (parts[1]) {
    const name = SUB_RENAMES[parts[1]] ?? parts[1]
    categorySlug = `${top.slug}-${slugify(name)}`
    if (!categories.has(categorySlug)) categories.set(categorySlug, { slug: categorySlug, name, parent_slug: top.slug, sort_order: 100 })
  }

  let brandSlug = null
  if (p.brand) {
    const brandName = p.brand === "Olhausen Billiards" ? "Olhausen" : p.brand === "Presidential" ? "Presidential Billiards" : p.brand
    brandSlug = slugify(brandName)
    if (!brands.has(brandSlug)) brands.set(brandSlug, { slug: brandSlug, name: brandName })
  }

  let slug = slugify(p.name) || `product-${p.ace_product_id}`
  if (usedSlugs.has(slug)) slug = `${slug}-${p.ace_product_id}`
  usedSlugs.add(slug)

  rows.push({
    ace_product_id: String(p.ace_product_id),
    slug,
    name: p.name.trim(),
    brand_slug: brandSlug,
    category_slug: categorySlug,
    model: p.model_or_sku || null,
    description: p.description || null,
    specs: p.specs || {},
    price_cents: typeof p.price === "number" && p.price > 0 ? Math.round(p.price * 100) : null,
    ace_url: p.ace_url || null,
    manufacturer_url: p.manufacturer_url || null,
    is_published: true,
    updated_at: new Date().toISOString(),
  })
}

// Parents first so sub-categories can reference them.
const cats = [...categories.values()].sort((a, b) => (a.parent_slug ? 1 : 0) - (b.parent_slug ? 1 : 0))
await upsert("ace_categories", cats.filter((c) => !c.parent_slug), "slug")
await upsert("ace_categories", cats.filter((c) => c.parent_slug), "slug")
await upsert("ace_brands", [...brands.values()], "slug")
for (let i = 0; i < rows.length; i += 250) await upsert("ace_products", rows.slice(i, i + 250), "ace_product_id")

console.log(`categories ${cats.length}, brands ${brands.size}, products ${rows.length}`)
