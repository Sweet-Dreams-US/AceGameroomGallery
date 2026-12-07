"use client"

import { motion, useScroll, useSpring, useTransform } from "framer-motion"

// Pool table rail sights sit at eighths of the rail, so the bar uses the same marks.
const SIGHTS = [1, 2, 3, 4, 5, 6, 7]

/**
 * Scroll progress under the nav, drawn as a walnut table rail: the ACE
 * gradient fills it as the page scrolls, a cue ball rides the leading edge,
 * and the diamond sights light up as the fill passes them.
 */
export function RailProgress() {
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 26, mass: 0.3 })
  const ballLeft = useTransform(progress, (v) => `${Math.min(Math.max(v, 0), 1) * 100}%`)

  return (
    <div
      className="absolute left-0 right-0 bottom-0 translate-y-full h-[7px] bg-[#2a1d14] pointer-events-none"
      role="progressbar"
      aria-label="Page scroll progress"
    >
      {/* Brand fill */}
      <motion.div
        className="absolute inset-y-0 left-0 w-full origin-left"
        style={{
          scaleX: progress,
          background: "linear-gradient(90deg, #c0392b 0%, #e67e22 55%, #d4a843 100%)",
        }}
      />

      {/* Rail sights */}
      {SIGHTS.map((n) => (
        <RailSight key={n} at={n / 8} progress={progress} />
      ))}

      {/* Cue ball on the leading edge */}
      <motion.span
        className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-[13px] h-[13px] rounded-full"
        style={{
          left: ballLeft,
          background: "radial-gradient(circle at 35% 30%, #ffffff 0%, #f5f1ea 55%, #c9c1b4 100%)",
          boxShadow: "0 1px 3px rgba(26,22,18,0.45)",
        }}
      />
    </div>
  )
}

function RailSight({ at, progress }: { at: number; progress: ReturnType<typeof useSpring> }) {
  const color = useTransform(progress, (v) => (v >= at ? "#faf8f3" : "#d4a843"))
  return (
    <motion.span
      className="absolute top-1/2 w-[5px] h-[5px] -translate-x-1/2 -translate-y-1/2 rotate-45"
      style={{ left: `${at * 100}%`, backgroundColor: color }}
    />
  )
}
