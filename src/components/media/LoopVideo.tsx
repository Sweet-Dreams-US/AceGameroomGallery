"use client"

import { useEffect, useRef } from "react"

/**
 * A silent video that loops like a GIF: no controls, always playing while it's
 * on screen. It pauses offscreen to save battery, and shows only the poster for
 * people who asked for reduced motion.
 */
export function LoopVideo({ src, poster, className }: { src: string; poster: string; className?: string }) {
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    // Load the file only once the section is close, then play and pause with visibility.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (!video.src) video.src = src
          video.play().catch(() => {
            // Low Power Mode can refuse autoplay. The poster stays visible instead.
          })
        } else {
          video.pause()
        }
      },
      { rootMargin: "200px" },
    )
    observer.observe(video)
    return () => observer.disconnect()
  }, [src])

  return (
    <video
      ref={videoRef}
      poster={poster}
      className={className}
      muted
      loop
      playsInline
      preload="none"
      disablePictureInPicture
      aria-hidden="true"
    />
  )
}
