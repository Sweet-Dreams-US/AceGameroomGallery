// Downloads each product's photos, normalizes them to one 4:3 look, uploads
// them to the ace-media bucket and records them in ace_product_images.
//
//   node scripts/catalog/import-photos.mjs <ace-inventory.json> [supplier-output.json ...] [--only-supplier] [--force]
//
// Supplier photos (from manufacturer sites) win over Ace's own small photos.
// Without --force, products that already have photos from the same source are skipped.
import fs from "node:fs"
import { rest, uploadImage, download, normalizePhoto } from "./lib.mjs"

const args = process.argv.slice(2)
const flags = new Set(args.filter((a) => a.startsWith("--")))
const [inventoryFile, ...supplierFiles] = args.filter((a) => !a.startsWith("--"))
const inventory = JSON.parse(fs.readFileSync(inventoryFile, "utf8")).products

const supplier = {}
for (const f of supplierFiles) if (fs.existsSync(f)) Object.assign(supplier, JSON.parse(fs.readFileSync(f, "utf8")))

// Current DB state: product ids and which source their photos came from.
const dbProducts = []
for (let from = 0; ; from += 1000) {
  const page = await rest("GET", `ace_products?select=id,slug,name,ace_product_id&order=ace_product_id&limit=1000&offset=${from}`)
  dbProducts.push(...page)
  if (page.length < 1000) break
}
const existing = new Map()
for (let from = 0; ; from += 1000) {
  const page = await rest("GET", `ace_product_images?select=product_id,source&limit=1000&offset=${from}`)
  for (const r of page) existing.set(r.product_id, r.source)
  if (page.length < 1000) break
}
const byAceId = new Map(dbProducts.map((p) => [p.ace_product_id, p]))

const jobs = []
for (const item of inventory) {
  const product = byAceId.get(String(item.ace_product_id))
  if (!product) continue
  const sup = supplier[String(item.ace_product_id)]
  const source = sup?.images?.length ? "supplier" : "ace"
  if (flags.has("--only-supplier") && source !== "supplier") continue
  if (!flags.has("--force") && existing.get(product.id) === source) continue
  if (!flags.has("--force") && existing.get(product.id) === "supplier" && source === "ace") continue
  const urls = source === "supplier" ? sup.images.map((i) => i.url) : item.ace_image_urls || []
  jobs.push({ product, source, urls: urls.slice(0, 4), sourcePage: source === "supplier" ? sup.source_page : item.ace_url })
}
console.log(`${jobs.length} products to process (${jobs.filter((j) => j.source === "supplier").length} with supplier photos)`)

let done = 0, failed = 0
async function run(job) {
  const rows = []
  for (const [i, url] of job.urls.entries()) {
    try {
      const raw = await download(url)
      const size = job.source === "supplier" ? { width: 1600, height: 1200 } : { width: 1200, height: 900 }
      const photo = await normalizePhoto(raw, size)
      const base = `products/${job.product.slug}/${job.source}-${i + 1}`
      await uploadImage(`${base}.webp`, photo.buffer)
      await uploadImage(`${base}-sm.webp`, photo.thumb)
      rows.push({
        product_id: job.product.id, path: `${base}.webp`, thumb_path: `${base}-sm.webp`, alt: job.product.name,
        width: photo.width, height: photo.height, source_url: url, source: job.source,
        is_primary: rows.length === 0, sort_order: rows.length,
      })
    } catch (e) {
      console.warn(`  ${job.product.slug} image ${i + 1}: ${e.message}`)
    }
  }
  if (rows.length) {
    await rest("DELETE", `ace_product_images?product_id=eq.${job.product.id}`)
    await rest("POST", "ace_product_images", rows, { Prefer: "return=minimal" })
  } else failed++
  if (++done % 50 === 0) console.log(`${done}/${jobs.length} (${failed} without photos)`)
}

const CONCURRENCY = Number(process.env.CONCURRENCY || 2)
const queue = [...jobs]
await Promise.all(Array.from({ length: CONCURRENCY }, async () => { while (queue.length) await run(queue.shift()) }))
console.log(`done: ${done} products, ${failed} without any usable photo`)
