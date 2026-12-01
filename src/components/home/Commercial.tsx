/**
 * Ace's TV commercial, hosted on Cloudflare Stream. The player loads only when
 * the section scrolls near, and plays with sound when the visitor presses play.
 */

const STREAM = "https://customer-w6h9o08eg118alny.cloudflarestream.com/031f258fd9812d18129951a62a7acf21"

export function Commercial() {
  const poster = encodeURIComponent(`${STREAM}/thumbnails/thumbnail.jpg?time=2s&height=720`)

  return (
    <section className="dark-section py-14 lg:py-20" aria-label="Ace Game Room Gallery commercial">
      <div className="max-w-5xl mx-auto px-6 lg:px-10">
        <div className="relative aspect-video overflow-hidden bg-black shadow-[0_30px_80px_rgba(0,0,0,0.5)]">
          <iframe
            src={`${STREAM}/iframe?poster=${poster}&preload=metadata`}
            title="Ace Game Room Gallery commercial"
            loading="lazy"
            allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            className="absolute inset-0 h-full w-full border-0"
          />
        </div>
      </div>
    </section>
  )
}
