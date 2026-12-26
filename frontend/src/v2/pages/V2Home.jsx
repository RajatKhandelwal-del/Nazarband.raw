import Photo from "../components/Photo"
import { useCallback, useEffect, useRef, useState } from "react"
import { Link } from "react-router-dom"
import { ArrowLeft, ArrowRight, ChevronRight } from "lucide-react"
import V2Layout from "../components/V2Layout"
import Lightbox from "../components/Lightbox"
import LensIntro from "../components/LensIntro"
import HeroStage from "../components/HeroStage"
import DawnStory from "../components/DawnStory"
import PanStrip from "../components/PanStrip"
import {
  Tone,
  TextLink,
  ServiceCards,
  Testimonials,
  Counters,
  Cta,
  PostCard,
} from "../components/Blocks"
import { usePhotoPool } from "../hooks/useV2Photos"
import { gsap, getLenis, reducedMotion, whileVisible } from "../motion/setup"
import { MARQUEE_WORDS, SERVICES, POSTS } from "../data/dummy"

// Thumbnail strip along the bottom of the hero (6.5 photos visible).
function ThumbStrip({ photos }) {
  const [offset, setOffset] = useState(0)
  const [open, setOpen] = useState(null)
  const trackRef = useRef(null)
  const close = useCallback(() => setOpen(null), [])
  const max = Math.max(0, photos.length - 6)
  const go = (d) => setOffset((o) => (d > 0 ? (o >= max ? 0 : o + 1) : o <= 0 ? max : o - 1))

  return (
    <div className="v2-strip">
      <div ref={trackRef} className="v2-strip__track" style={{ transform: `translateX(calc(${offset} * -100% / 6.5))` }}>
        {photos.map((p, i) => (
          <button key={i} type="button" className="v2-strip__item" data-lb={i} onClick={() => setOpen(i)} aria-label={`View photo ${i + 1} larger`}>
            <Photo photo={p} sizes="(max-width: 767px) 40vw, 16vw" />
          </button>
        ))}
      </div>
      <button type="button" className="v2-strip__arrow v2-strip__arrow--prev" onClick={() => go(-1)} aria-label="Previous photos">
        <ArrowLeft size={36} strokeWidth={1.2} />
      </button>
      <button type="button" className="v2-strip__arrow v2-strip__arrow--next" onClick={() => go(1)} aria-label="Next photos">
        <ArrowRight size={36} strokeWidth={1.2} />
      </button>
      {open !== null && <Lightbox photos={photos} index={open} onClose={close} onChange={setOpen} origins={trackRef} />}
    </div>
  )
}

// Photos stacked diagonally; arrows bring the next one to the front.
function CardStack({ photos }) {
  const [active, setActive] = useState(0)
  const n = photos.length
  const step = (d) => setActive((a) => (a + d + n) % n)

  // swipe or drag the pile, as well as the arrows
  const start = useRef(null)
  const down = (e) => (start.current = e.clientX)
  const up = (e) => {
    if (start.current === null) return
    const dx = e.clientX - start.current
    start.current = null
    if (Math.abs(dx) > 36) step(dx < 0 ? 1 : -1)
  }

  return (
    <div className="v2-stack__cards" data-expose onPointerDown={down} onPointerUp={up} onPointerCancel={() => (start.current = null)}>
      {photos.map((p, i) => {
        const pos = (i - active + n) % n
        return (
          <div
            key={i}
            className="v2-stack__card"
            style={{
              "--pos": pos,
              zIndex: n - pos,
              opacity: pos < 3 ? 1 : 0,
            }}
          >
            <Photo photo={p} alt={pos === 0 ? p.title || "Featured photograph" : ""} sizes="(max-width: 767px) 80vw, 490px" />
          </div>
        )
      })}
      <div className="v2-stack__arrows">
        <button type="button" onClick={() => step(-1)} aria-label="Previous photo">
          <ArrowLeft size={30} strokeWidth={1.2} />
        </button>
        <button type="button" onClick={() => step(1)} aria-label="Next photo">
          <ArrowRight size={30} strokeWidth={1.2} />
        </button>
      </div>
    </div>
  )
}

// The outlined words. They drift on their own, and scrolling pushes them: faster, and leaning into it.
function Marquee() {
  const ref = useRef(null)
  useEffect(() => {
    if (reducedMotion()) return
    const track = ref.current
    let x = 0
    let push = 0
    const setX = gsap.quickSetter(track, "x", "px")
    const setSkew = gsap.quickSetter(track, "skewX", "deg")
    return whileVisible(track.parentElement, (_, dt) => {
      const v = gsap.utils.clamp(-60, 60, getLenis()?.velocity ?? 0)
      push += (v - push) * (1 - Math.exp(-dt * 6))
      const half = track.scrollWidth / 2
      x = gsap.utils.wrap(-half, 0, x - (75 + push * 16) * dt)
      setX(x)
      setSkew(push * -0.28)
    })
  }, [])
  return (
    <div className="v2-marquee" aria-hidden="true">
      <div className="v2-marquee__track" ref={ref}>
        {[0, 1].map((copy) =>
          MARQUEE_WORDS.map((w) => (
            <span key={`${copy}-${w}`} className="v2-marquee__item">
              {w}
            </span>
          ))
        )}
      </div>
    </div>
  )
}

// The two frames of the same tomb, by file name in the Supabase "Photos" bucket.
const DAWN = { dark: "5f553a57-4d84-49af-a2f1-ebdf8b86724f", lit: "0798b3fc-46f3-4719-8102-55c95ff20ef1" }

export default function V2Home() {
  const { pick, loading, hero, spread, lineup, byFile } = usePhotoPool()

  const slides = hero ?? [0, 1, 2, 3, 4].map((i) => pick(i, "landscape", "hero"))
  const strip = lineup(9, "strip", 5) ?? Array.from({ length: 9 }, (_, i) => pick(i + 5, "square", "strip"))
  const stack = lineup(5, "featured", 2) ?? Array.from({ length: 5 }, (_, i) => pick(i + 2, "square", "featured"))
  const row = spread(8, "grid")
  const grid = row.length ? row : Array.from({ length: 6 }, (_, i) => pick(i + 1, "portrait", "grid"))
  const [dark, lit] = [byFile(DAWN.dark), byFile(DAWN.lit)]

  return (
    <V2Layout>
      <LensIntro />
      {/* ───────── Hero ───────── */}
      <section className="v2-hero" aria-label="Introduction">
        <HeroStage slides={slides} />
        <div className="v2-hero__wash" />
        <div className="v2-hero__content">
          <Tone as="h1" text="*Memories* in a *snap*" />
          <p className="v2-hero__sub">Photography moments captured…naturally</p>
        </div>
        <ThumbStrip photos={strip} />
      </section>

      {/* ───────── Story ───────── */}
      {!loading && <DawnStory pair={dark && lit ? { dark, lit } : null} />}

      {/* ───────── Marquee ───────── */}
      <Marquee />

      {/* ───────── Stacked photos + text ───────── */}
      <section className="v2-stack">
        <div className="v2-container v2-stack__grid">
          <CardStack photos={stack} />
          <div className="v2-stack__text">
            <Tone text="Capturing the *moments* that *captivate* your *heart*" />
            <p>
              Every frame starts with a conversation. We learn what matters to you, then wait patiently for the light and the
              moment to arrive together. The result is a set of photographs that feel like you, on your best and most honest day.
            </p>
            <TextLink to="/about">About Us</TextLink>
          </div>
        </div>
      </section>

      {/* ───────── Services ───────── */}
      <section className="v2-section">
        <div className="v2-container">
          <header className="v2-center-title">
            <Tone text="Our *services*" />
          </header>
          <ServiceCards items={SERVICES.slice(0, 3)} />
          <Link to="/services" className="v2-btn v2-allservices">
            View All Services <ChevronRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* ───────── Panning photo row ───────── */}
      <PanStrip photos={grid} />

      <Testimonials />
      <Counters />
      <Cta image={pick(3, "landscape", "banner")} />

      {/* ───────── Recent posts ───────── */}
      <section className="v2-posts">
        <div className="v2-container">
          <header className="v2-center-title">
            <Tone text="Recent *posts*" />
          </header>
          <div className="v2-posts__grid">
            {POSTS.slice(0, 3).map((p, i) => (
              <PostCard key={p.slug} post={p} image={pick(i + 3, "portrait")} />
            ))}
          </div>
        </div>
      </section>
    </V2Layout>
  )
}
