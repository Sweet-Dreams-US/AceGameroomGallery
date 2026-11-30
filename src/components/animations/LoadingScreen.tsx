"use client"

/**
 * First-visit intro. A cue strikes the cue ball, the ball rolls to the exact
 * center of the screen, and the ACE logo grows out of it. Everything is placed
 * from the center of one stage, so it stays aligned at every screen size.
 * Shown once per browser session; skipped entirely with reduced motion.
 */

import { useEffect, useState, useCallback } from "react"
import { BRAND_IMAGES, withAssetBasePath } from "@/lib/brand-images"

const DURATION_MS = 2600

export default function LoadingScreen() {
  const [phase, setPhase] = useState<"idle" | "playing" | "fading" | "done">("idle")

  useEffect(() => {
    try {
      const seen = sessionStorage.getItem("ace-loaded")
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      if (seen || reducedMotion) {
        setPhase("done")
        return
      }
    } catch {
      setPhase("done")
      return
    }
    setPhase("playing")
  }, [])

  const finish = useCallback(() => {
    try {
      sessionStorage.setItem("ace-loaded", "true")
    } catch {
      /* noop */
    }
    setPhase("fading")
    window.setTimeout(() => setPhase("done"), 500)
  }, [])

  useEffect(() => {
    if (phase !== "playing") return
    const t = window.setTimeout(finish, DURATION_MS)
    return () => window.clearTimeout(t)
  }, [phase, finish])

  if (phase === "idle" || phase === "done") return null

  return (
    <div
      aria-hidden="true"
      className={`ace-intro fixed inset-0 z-[9999] bg-[#faf8f3] flex items-center justify-center transition-opacity duration-500 ease-out ${
        phase === "fading" ? "opacity-0" : "opacity-100"
      }`}
    >
      {/* The stage: every piece is positioned from its center */}
      <div className="ace-stage relative">
        {/* Felt line the ball rolls along */}
        <div className="ace-rail absolute left-0 right-0 top-1/2 h-px" />

        {/* Cue: its tip sits against the ball's left side */}
        <svg className="ace-cue absolute top-1/2" viewBox="0 0 280 14" fill="none">
          <defs>
            <linearGradient id="ace-cue-wood" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#2c2c2c" />
              <stop offset="12%" stopColor="#3d3430" />
              <stop offset="30%" stopColor="#5c3d2e" />
              <stop offset="72%" stopColor="#b8906c" />
              <stop offset="94%" stopColor="#e8d4b8" />
              <stop offset="100%" stopColor="#f5efe6" />
            </linearGradient>
          </defs>
          <path d="M 0 4.5 L 10 3 L 266 5.5 L 274 6 L 274 8 L 266 8.5 L 10 11 L 0 9.5 Z" fill="url(#ace-cue-wood)" />
          <rect x="270" y="5.2" width="4" height="3.6" fill="#f5f1ea" />
          <rect x="274" y="5.6" width="6" height="2.8" rx="0.6" fill="#1e5a8a" />
        </svg>

        {/* Cue ball */}
        <div className="ace-ball absolute top-1/2 left-1/2">
          <div className="w-full h-full rounded-full bg-[radial-gradient(circle_at_35%_32%,#ffffff_0%,#f8f4ec_42%,#e4dcc8_76%,#c8bfa8_100%)] shadow-[0_10px_18px_rgba(92,61,46,0.2),inset_-4px_-4px_8px_rgba(92,61,46,0.08)]" />
        </div>

        {/* Logo, grown from the ball at the center */}
        <img
          src={withAssetBasePath(BRAND_IMAGES.aceLogo)}
          alt=""
          className="ace-logo absolute top-1/2 left-1/2"
        />
      </div>

      {/* Progress */}
      <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#d4a843]/15">
        <div className="ace-progress h-full bg-gradient-to-r from-[#e67e22] to-[#d4a843] origin-left" />
      </div>

      <button
        onClick={finish}
        className="absolute bottom-6 right-6 m-0 font-display tracking-[0.25em] text-xs text-[#8a8580] hover:text-[#1a1612] transition-colors"
        aria-label="Skip intro"
      >
        SKIP &rarr;
      </button>

      <style jsx>{`
        .ace-intro {
          --stage: min(560px, 86vw);
          --ball: 40px;
          /* Where the ball starts, left of center. Scales down on phones so the cue stays on screen. */
          --start: calc(-1 * min(200px, 22vw));
          --cue: min(240px, 24vw);
          --logo: min(320px, 72vw);
        }
        .ace-stage {
          width: var(--stage);
          height: 220px;
        }
        .ace-rail {
          background: linear-gradient(90deg, transparent, rgba(212, 168, 67, 0.35), transparent);
          animation: ace-rail 2.6s ease-out forwards;
        }
        .ace-ball {
          width: var(--ball);
          height: var(--ball);
          margin: calc(var(--ball) / -2) 0 0 calc(var(--ball) / -2);
          animation: ace-ball 2.6s forwards;
        }
        .ace-cue {
          width: var(--cue);
          height: auto;
          /* Right edge (the tip) touches the ball's left edge when both sit at 0 */
          right: calc(50% + var(--ball) / 2 + 2px);
          margin-top: calc(var(--cue) * -0.025);
          animation: ace-cue 2.6s forwards;
        }
        .ace-logo {
          width: var(--logo);
          height: auto;
          max-width: none;
          translate: -50% -50%;
          animation: ace-logo 2.6s forwards;
        }
        .ace-progress {
          animation: ace-progress 2.6s linear forwards;
        }

        @keyframes ace-rail {
          0% { opacity: 0; transform: scaleX(0.4); }
          15%, 62% { opacity: 1; transform: scaleX(1); }
          80%, 100% { opacity: 0; transform: scaleX(1); }
        }
        @keyframes ace-ball {
          0% { transform: translateX(var(--start)); opacity: 0; }
          10%, 34% { transform: translateX(var(--start)); opacity: 1; animation-timing-function: cubic-bezier(0.15, 0.6, 0.25, 1); }
          64% { transform: translateX(0) scale(1); opacity: 1; }
          76% { transform: translateX(0) scale(0.2); opacity: 0; }
          100% { transform: translateX(0) scale(0.2); opacity: 0; }
        }
        @keyframes ace-cue {
          0% { transform: translateX(calc(var(--start) - 90px)); opacity: 0; }
          12% { transform: translateX(calc(var(--start) - 26px)); opacity: 1; }
          28% { transform: translateX(calc(var(--start) - 46px)); opacity: 1; animation-timing-function: cubic-bezier(0.6, 0, 0.9, 0.4); }
          34% { transform: translateX(var(--start)); opacity: 1; }
          52% { transform: translateX(calc(var(--start) - 36px)); opacity: 0.6; }
          64%, 100% { transform: translateX(calc(var(--start) - 80px)); opacity: 0; }
        }
        @keyframes ace-logo {
          0%, 62% { transform: scale(0.15); opacity: 0; filter: blur(6px); }
          80% { transform: scale(1.03); opacity: 1; filter: blur(0); }
          88%, 100% { transform: scale(1); opacity: 1; filter: blur(0); }
        }
        @keyframes ace-progress {
          from { transform: scaleX(0); }
          to { transform: scaleX(1); }
        }
      `}</style>
    </div>
  )
}
