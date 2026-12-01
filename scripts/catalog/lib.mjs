// Shared helpers for the Ace catalog scripts. Reads .env.local for the
// Supabase URL, the publishable key and the Ace admin token (writes only).
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import sharp from "sharp"

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..")

function loadEnv() {
  const file = path.join(ROOT, ".env.local")
  if (!fs.existsSync(file)) return
  for (const line of fs.readFileSync(file, "utf8").split("\n")) {
    const m = /^([A-Z0-9_]+)=(.*)$/.exec(line.trim())
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2]
  }
}
loadEnv()

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL
export const PUBLIC_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
const ADMIN_TOKEN = process.env.ACE_ADMIN_TOKEN
export const BUCKET = "ace-media"

if (!SUPABASE_URL || !PUBLIC_KEY) throw new Error("Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local")

function headers(extra = {}, admin = false) {
  const h = { apikey: PUBLIC_KEY, Authorization: `Bearer ${PUBLIC_KEY}`, ...extra }
  if (admin) {
    if (!ADMIN_TOKEN) throw new Error("ACE_ADMIN_TOKEN is missing from .env.local")
    h["x-admin-token"] = ADMIN_TOKEN
  }
  return h
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/**
 * fetch with backoff. This Supabase project is shared with other live sites,
 * so on 429 / 5xx we wait and retry rather than push harder.
 */
async function politeFetch(url, init, tries = 6) {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(url, init)
    if ((res.status === 429 || res.status >= 500) && attempt < tries) {
      await sleep(1000 * 2 ** attempt + Math.random() * 500)
      continue
    }
    return res
  }
}

/** PostgREST call. Writes send the admin token. */
export async function rest(method, pathAndQuery, body, extraHeaders = {}) {
  const admin = method !== "GET"
  const res = await politeFetch(`${SUPABASE_URL}/rest/v1/${pathAndQuery}`, {
    method,
    headers: headers({ "Content-Type": "application/json", ...extraHeaders }, admin),
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const text = await res.text()
  if (!res.ok) throw new Error(`${method} ${pathAndQuery}: ${res.status} ${text.slice(0, 300)}`)
  return text ? JSON.parse(text) : null
}

export async function upsert(table, rows, onConflict) {
  if (!rows.length) return []
  return rest("POST", `${table}?on_conflict=${onConflict}`, rows, {
    Prefer: "resolution=merge-duplicates,return=representation",
  })
}

export async function uploadImage(objectPath, buffer) {
  const res = await politeFetch(`${SUPABASE_URL}/storage/v1/object/${BUCKET}/${objectPath}`, {
    method: "POST",
    headers: headers({ "Content-Type": "image/webp", "x-upsert": "true", "Cache-Control": "max-age=31536000" }, true),
    body: buffer,
  })
  if (!res.ok) throw new Error(`upload ${objectPath}: ${res.status} ${(await res.text()).slice(0, 200)}`)
}

export const publicUrl = (objectPath) => `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${objectPath}`

const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36"

export async function download(url) {
  const res = await fetch(url, { headers: { "User-Agent": UA, Accept: "image/avif,image/webp,image/*,*/*;q=0.8" }, redirect: "follow" })
  if (!res.ok) throw new Error(`download ${res.status} ${url}`)
  const type = res.headers.get("content-type") || ""
  if (!type.startsWith("image/")) throw new Error(`not an image (${type}) ${url}`)
  return Buffer.from(await res.arrayBuffer())
}

export const OUT_W = 1600
export const OUT_H = 1200

/**
 * Normalizes a product photo to one 4:3 look.
 * Cutout shots (white or transparent background) are trimmed and centered on
 * white with even padding, so every product sits the same size in its card.
 * Room and lifestyle shots are cropped to 4:3 around the subject.
 */
export async function normalizePhoto(input, { width: OW = OUT_W, height: OH = OUT_H } = {}) {
  const base = sharp(input, { failOn: "none" }).rotate()
  const meta = await base.metadata()
  const flat = await base.clone().flatten({ background: "#ffffff" }).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  const { data, info } = flat
  const at = (x, y) => {
    const i = (Math.min(info.height - 1, y) * info.width + Math.min(info.width - 1, x)) * info.channels
    return [data[i], data[i + 1], data[i + 2]]
  }
  // Sample a ring of edge pixels to decide whether this is a cutout on white.
  const edge = []
  const n = 40
  for (let k = 0; k < n; k++) {
    const t = k / n
    edge.push(at(Math.round(t * (info.width - 1)), 2), at(Math.round(t * (info.width - 1)), info.height - 3))
    edge.push(at(2, Math.round(t * (info.height - 1))), at(info.width - 3, Math.round(t * (info.height - 1))))
  }
  const whiteShare = edge.filter(([r, g, b]) => Math.min(r, g, b) > 232).length / edge.length
  const isCutout = whiteShare > 0.85 || (meta.hasAlpha && whiteShare > 0.6)

  let out
  if (isCutout) {
    let trimmed = await sharp(input, { failOn: "none" }).rotate().flatten({ background: "#ffffff" })
      .trim({ background: "#ffffff", threshold: 18 }).toBuffer({ resolveWithObject: true })
    // Long thin items (cues, cases) would be a sliver on a 4:3 card, so lay
    // them on a diagonal, butt at the lower left, like a cue shop photo.
    const { width: tw, height: th } = trimmed.info
    const long = Math.max(tw, th) / Math.min(tw, th)
    if (long > 4) {
      const horizontal = th > tw ? await sharp(trimmed.data).rotate(90).toBuffer() : trimmed.data
      trimmed = await sharp(horizontal).rotate(-28, { background: "#ffffff" }).flatten({ background: "#ffffff" })
        .trim({ background: "#ffffff", threshold: 18 }).toBuffer({ resolveWithObject: true })
    }
    const padW = Math.round(OW * 0.84), padH = Math.round(OH * 0.8)
    const fitted = await sharp(trimmed.data).resize({ width: padW, height: padH, fit: "inside", withoutEnlargement: false, kernel: "lanczos3" }).toBuffer()
    out = sharp({ create: { width: OW, height: OH, channels: 3, background: "#ffffff" } })
      .composite([{ input: fitted, gravity: "center" }])
  } else {
    out = sharp(input, { failOn: "none" }).rotate().resize({ width: OW, height: OH, fit: "cover", position: sharp.strategy.attention })
  }
  const png = await out.png().toBuffer()
  const buffer = await sharp(png).webp({ quality: 82, effort: 5 }).toBuffer()
  const thumb = await sharp(png).resize({ width: 640, height: 480 }).webp({ quality: 80, effort: 5 }).toBuffer()
  return { buffer, thumb, width: OW, height: OH, isCutout, sourceWidth: meta.width, sourceHeight: meta.height }
}

export const slugify = (s) =>
  s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/&/g, " and ").replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 90)
