import { HeroStory } from "@/components/home/HeroStory"
import { Mantra } from "@/components/home/Mantra"
import { Commercial } from "@/components/home/Commercial"
import { Offerings } from "@/components/home/Offerings"
import { Collection } from "@/components/home/Collection"
import { Testimonials } from "@/components/home/Testimonials"
import { ShowroomCta } from "@/components/home/ShowroomCta"
import { FinalCta } from "@/components/home/FinalCta"

/**
 * Homepage section sequence, with each block carrying its own mood:
 *
 *   HeroStory     — scroll film: showroom → felt → playset, with the two current deals
 *   Mantra        — slim felt-green word rail tied to scroll
 *   Commercial    — dark, Ace's TV spot from Cloudflare Stream
 *   Offerings     — CRIMSON. Big type index of Ace's services, with a large photo
 *   Collection    — cream, six category tiles that fit one screen
 *   Testimonials  — black, scrolling band of Google review summaries
 *   ShowroomCta   — warm paper, looping location video and visit info
 *   FinalCta      — dark, hand-painted ACE watermark
 */
export default function HomePage() {
  return (
    <>
      <HeroStory />
      <Mantra />
      <Commercial />
      <Offerings />
      <Collection />
      <Testimonials />
      <ShowroomCta />
      <FinalCta />
    </>
  )
}
