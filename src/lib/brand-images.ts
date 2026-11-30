/**
 * Custom-generated brand imagery for Ace Game Room Gallery.
 * Created with Higgsfield Soul Location + nano_banana_2, optimized to webp/png.
 *
 * Use these in preference to stock photography wherever possible — they're
 * cohesive, on-brand, and have the same warm cinematic light across every page.
 *
 * basePath note:
 *   GitHub Pages serves the site at username.github.io/AceGameroomGallery/,
 *   so every static asset URL needs the /AceGameroomGallery prefix in
 *   production. Next.js's `<Image>` component DOES NOT auto-apply basePath
 *   when `unoptimized: true` is set in next.config (the static export mode
 *   we use), so we bake the basePath into the strings here. This works for
 *   `<Image>`, raw `<img>`, and CSS `background-image: url()` alike.
 */

const BASE_PATH =
  process.env.NODE_ENV === "production" ? "/AceGameroomGallery" : ""
const BASE = `${BASE_PATH}/images/brand`

export const BRAND_IMAGES = {
  // Wide cinematic showroom shot — perfect for hero
  heroShowroom: `${BASE}/hero-showroom.webp`,
  // Macro pool table corner with rack
  poolTableDetail: `${BASE}/pool-table-detail.webp`,
  // Pinball + arcade glow
  pinballArcade: `${BASE}/pinball-arcade.webp`,
  // Bar / furniture lifestyle
  barFurniture: `${BASE}/bar-furniture.webp`,
  // Cedar playset in golden hour
  playsetCedar: `${BASE}/playset-cedar.webp`,
  // 22ft shuffleboard
  shuffleboard: `${BASE}/shuffleboard.webp`,
  // Trampoline + basketball outdoor
  outdoorRecreation: `${BASE}/outdoor-recreation.webp`,
  // McDermott cue display
  cuesDisplay: `${BASE}/cues-display.webp`,
  // Foosball + air hockey neon glow
  gamesFoosball: `${BASE}/games-foosball.webp`,
  // Hand-painted ACE wordmark — for the loading screen reveal + decorative accents
  aceMarkPainted: `${BASE}/ace-mark.png`,
  // Full ACE GAME ROOM GALLERY hand-painted logo on cream
  aceLogoFull: `${BASE}/ace-logo-full.png`,
  // Cinematic pool-table corner banner — moody amber light, gold balls
  poolTableBanner: `${BASE}/pool-table-banner.webp`,
  // ACE wordmark on green billiard felt — for green-section banners
  aceLogoFelt: `${BASE}/ace-logo-felt.png`,
  // ACE single-word mark centered on green felt — for square placements
  aceMarkFelt: `${BASE}/ace-mark-felt.png`,
  // ACE wordmark on dark wood — for crimson/dark sections
  aceMarkDark: `${BASE}/ace-mark-dark.png`,
  // The real ACE logo, redrawn as a transparent SVG. Dark tagline, for light backgrounds.
  aceLogo: `${BASE}/ace-logo.svg`,
  // Same logo with a cream tagline, for dark backgrounds.
  aceLogoLight: `${BASE}/ace-logo-light.svg`,

  // ===== Per-page hero headers =====
  // About — heritage / family-business / patina-of-decades feel
  headerAbout: `${BASE}/header-about.webp`,
  // Contact — welcoming entrance, golden-hour doorway
  headerContact: `${BASE}/header-contact.webp`,
  // Services — service workshop, restoration tools laid out
  headerServices: `${BASE}/header-services.webp`,
  // FAQ — quiet contemplative reading nook
  headerFaq: `${BASE}/header-faq.webp`,

  // ===== Per-category product hero shots =====
  productPinball: `${BASE}/product-pinball.webp`,
  productArcade: `${BASE}/product-arcade.webp`,
  productFoosball: `${BASE}/product-foosball.webp`,
  productAirHockey: `${BASE}/product-air-hockey.webp`,
  productPingPong: `${BASE}/product-ping-pong.webp`,
  productDarts: `${BASE}/product-darts.webp`,
  productJukebox: `${BASE}/product-jukebox.webp`,
  productBarStool: `${BASE}/product-bar-stool.webp`,
  productPoker: `${BASE}/product-poker.webp`,
  productNeon: `${BASE}/product-neon.webp`,
  productBasketball: `${BASE}/product-basketball.webp`,
} as const

/**
 * Pass-through helper kept for backwards compatibility. BRAND_IMAGES values
 * already include the basePath, so this is a no-op. Use it when you want to
 * make the basePath dependency explicit at the call site.
 */
export function withAssetBasePath(path: string): string {
  // If the path already starts with the base path, don't double-prefix.
  if (path.startsWith(BASE_PATH)) return path
  return `${BASE_PATH}${path}`
}
