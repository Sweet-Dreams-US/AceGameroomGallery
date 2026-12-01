// Pulls the published Ace catalog from Supabase into src/data/catalog.json,
// which the static site reads at build time. Run after any catalog change:
//   node scripts/catalog/sync.mjs
import fs from "node:fs"
import path from "node:path"
import { ROOT, rest, publicUrl } from "./lib.mjs"

// PostgREST returns at most 1000 rows per request, so page through everything.
async function all(query) {
  const rows = []
  for (let from = 0; ; from += 1000) {
    const page = await rest("GET", `${query}&limit=1000&offset=${from}`)
    rows.push(...page)
    if (page.length < 1000) return rows
  }
}

const [categories, brands, products, images] = await Promise.all([
  all("ace_categories?select=slug,name,parent_slug,sort_order&order=sort_order,name"),
  all("ace_brands?select=slug,name,website_url&order=name"),
  all("ace_products?select=id,slug,name,brand_slug,category_slug,model,description,specs,price_cents,is_featured,sort_order&is_published=eq.true&order=sort_order,name,id"),
  all("ace_product_images?select=id,product_id,path,thumb_path,alt,width,height,source,is_primary,sort_order&order=product_id,is_primary.desc,sort_order,id"),
])

const imagesByProduct = new Map()
for (const img of images) {
  const list = imagesByProduct.get(img.product_id) ?? []
  list.push({ url: publicUrl(img.path), thumb: img.thumb_path ? publicUrl(img.thumb_path) : publicUrl(img.path), alt: img.alt, width: img.width, height: img.height, source: img.source })
  imagesByProduct.set(img.product_id, list)
}

const catalog = {
  syncedAt: new Date().toISOString(),
  categories: categories.map((c) => ({ slug: c.slug, name: c.name, parent: c.parent_slug, order: c.sort_order })),
  brands: brands.map((b) => ({ slug: b.slug, name: b.name, website: b.website_url })),
  products: products.map((p) => ({
    slug: p.slug,
    name: p.name,
    brand: p.brand_slug,
    category: p.category_slug,
    model: p.model,
    description: p.description,
    specs: p.specs ?? {},
    priceCents: p.price_cents,
    featured: p.is_featured,
    images: (imagesByProduct.get(p.id) ?? []).slice(0, 4),
  })),
}

// Default shop order: sub-category order (big items first), then products with
// supplier photos, then price high to low.
const catOrder = new Map(categories.map((c) => [c.slug, c.sort_order]))
const score = (p) => [catOrder.get(p.category) ?? 999, p.images[0]?.source === "supplier" ? 0 : 1, -(p.priceCents ?? -1)]
catalog.products.sort((a, b) => {
  const x = score(a), y = score(b)
  for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return x[i] - y[i]
  return a.name.localeCompare(b.name)
})
catalog.categories.forEach((c) => (c.order = catOrder.get(c.slug) ?? 999))

// Slim lists the shop grids and search load in the browser, one per section.
const parentOf = new Map(catalog.categories.map((c) => [c.slug, c.parent]))
const topOf = (slug) => { let s = slug; while (parentOf.get(s)) s = parentOf.get(s); return s }
const brandName = new Map(catalog.brands.map((b) => [b.slug, b.name]))
const slim = (p) => ({ s: p.slug, n: p.name, b: p.brand ? brandName.get(p.brand) : null, c: p.category, p: p.priceCents, t: p.images[0]?.thumb ?? null })
const publicDir = path.join(ROOT, "public/catalog")
fs.rmSync(publicDir, { recursive: true, force: true })
fs.mkdirSync(publicDir, { recursive: true })
for (const top of catalog.categories.filter((c) => !c.parent)) {
  const list = catalog.products.filter((p) => topOf(p.category) === top.slug).map(slim)
  fs.writeFileSync(path.join(publicDir, `${top.slug}.json`), JSON.stringify(list))
}
fs.writeFileSync(path.join(publicDir, "search.json"), JSON.stringify(catalog.products.map((p) => ({ ...slim(p), k: topOf(p.category) }))))

const out = path.join(ROOT, "src/data/catalog.json")
fs.mkdirSync(path.dirname(out), { recursive: true })
fs.writeFileSync(out, JSON.stringify(catalog, null, 2) + "\n")
console.log(`synced ${catalog.products.length} products, ${catalog.categories.length} categories, ${catalog.brands.length} brands`)
