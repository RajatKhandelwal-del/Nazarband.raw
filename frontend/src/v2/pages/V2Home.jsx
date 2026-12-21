import { useCallback, useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { ArrowLeft, ArrowRight, ChevronRight } from "lucide-react"
import V2Layout from "../components/V2Layout"
import Lightbox from "../components/Lightbox"
import {
  Tone,
  TextLink,
  ServiceCards,
  PhotoGrid,
  Testimonials,
  Counters,
  Cta,
  PostCard,
} from "../components/Blocks"
import { usePhotoPool } from "../hooks/useV2Photos"
import { MARQUEE_WORDS, STORY_TEXT, WORKS, SERVICES, POSTS } from "../data/dummy"

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

// Fading full-screen slideshow (4s per slide, 2.5s cross-fade, slow zoom).
function HeroSlides({ slides }) {
  const [active, setActive] = useState(0)

  useEffect(() => {
    if (reducedMotion() || slides.length < 2) return
    const id = window.setInterval(() => setActive((a) => (a + 1) % slides.length), 4000)
    return () => window.clearInterval(id)
  }, [slides.length])

  return (
    <div className="v2-hero__slides" aria-hidden="true">
      {slides.map((s, i) => (
        <div key={i} className={`v2-hero__slide ${i === active ? "is-active" : ""}`}>
          <img src={s.url} alt="" fetchPriority={i === 0 ? "high" : "low"} />
        </div>
      ))}
    </div>
  )
}

// Thumbnail strip along the bottom of the hero (6.5 photos visible).
function ThumbStrip({ photos }) {
  const [offset, setOffset] = useState(0)
  const [open, setOpen] = useState(null)
  const close = useCallback(() => setOpen(null), [])
  const max = Math.max(0, photos.length - 6)
  const go = (d) => setOffset((o) => (d > 0 ? (o >= max ? 0 : o + 1) : o <= 0 ? max : o - 1))

  return (
    <div className="v2-strip">
      <div className="v2-strip__track" style={{ transform: `translateX(calc(${offset} * -100% / 6.5))` }}>
        {photos.map((p, i) => (
          <button key={i} type="button" className="v2-strip__item" onClick={() => setOpen(i)} aria-label={`View photo ${i + 1} larger`}>
            <img src={p.url} alt={p.title || ""} loading="lazy" />
          </button>
        ))}
      </div>
      <button type="button" className="v2-strip__arrow v2-strip__arrow--prev" onClick={() => go(-1)} aria-label="Previous photos">
        <ArrowLeft size={36} strokeWidth={1.2} />
      </button>
      <button type="button" className="v2-strip__arrow v2-strip__arrow--next" onClick={() => go(1)} aria-label="Next photos">
        <ArrowRight size={36} strokeWidth={1.2} />
      </button>
      {open !== null && <Lightbox photos={photos} index={open} onClose={close} onChange={setOpen} />}
    </div>
  )
}

// Photos stacked diagonally; arrows bring the next one to the front.
function CardStack({ photos }) {
  const [active, setActive] = useState(0)
  const n = photos.length
  const step = (d) => setActive((a) => (a + d + n) % n)

  return (
    <div className="v2-stack__cards">
      {photos.map((p, i) => {
        const pos = (i - active + n) % n
        return (
          <div
            key={i}
            className="v2-stack__card"
            style={{
              transform: `translate(${pos * 40}px, ${-pos * 40}px)`,
              zIndex: n - pos,
              opacity: pos < 3 ? 1 : 0,
            }}
          >
            <img src={p.url} alt={pos === 0 ? p.title || "Featured photograph" : ""} loading="lazy" />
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

export default function V2Home() {
  const { pick } = usePhotoPool()

  const slides = [0, 1, 2, 3, 4].map((i) => pick(i, "landscape", "hero"))
  const strip = Array.from({ length: 9 }, (_, i) => pick(i + 5, "square", "strip"))
  const stack = Array.from({ length: 5 }, (_, i) => pick(i + 2, "square", "featured"))
  const grid = Array.from({ length: 6 }, (_, i) => pick(i + 1, "portrait", "grid"))

  return (
    <V2Layout>
      {/* ───────── Hero ───────── */}
      <section className="v2-hero" aria-label="Introduction">
        <HeroSlides slides={slides} />
        <div className="v2-hero__wash" />
        <div className="v2-hero__content">
          <Tone as="h1" text="*Memories* in a *snap*" />
          <p className="v2-hero__sub">Photography moments captured…naturally</p>
        </div>
        <ThumbStrip photos={strip} />
      </section>

      {/* ───────── Story ───────── */}
      <section className="v2-story">
        <div className="v2-container v2-story__grid">
          <Tone text="A *photographic* story…" />
          <div className="v2-story__cols">
            {STORY_TEXT.map((t) => (
              <p key={t}>{t}</p>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── Three works ───────── */}
      <section className="v2-works3" aria-label="Featured series">
        {WORKS.map((w, i) => (
          <article key={w.title} className="v2-bcard">
            <div className="v2-bcard__text">
              <p className="v2-bcard__eyebrow">{w.eyebrow}</p>
              <h3 className="v2-h3">{w.title}</h3>
              <p>{w.text}</p>
              <div>
                <TextLink to={`/v2/portfolio/${w.slug}`}>View Work</TextLink>
              </div>
            </div>
            <img src={pick(i + 4, "square").url} alt="" loading="lazy" />
          </article>
        ))}
      </section>

      {/* ───────── Marquee ───────── */}
      <div className="v2-marquee" aria-hidden="true">
        <div className="v2-marquee__track">
          {[0, 1].map((copy) =>
            MARQUEE_WORDS.map((w) => (
              <span key={`${copy}-${w}`} className="v2-marquee__item">
                {w}
              </span>
            ))
          )}
        </div>
      </div>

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
            <TextLink to="/v2/about">About Us</TextLink>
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
          <Link to="/v2/services" className="v2-btn v2-allservices">
            View All Services <ChevronRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* ───────── 6-up photo grid ───────── */}
      <PhotoGrid photos={grid} />

      <Testimonials />
      <Counters />
      <Cta image={pick(7, "landscape", "banner").url} />

      {/* ───────── Recent posts ───────── */}
      <section className="v2-posts">
        <div className="v2-container">
          <header className="v2-center-title">
            <Tone text="Recent *posts*" />
          </header>
          <div className="v2-posts__grid">
            {POSTS.slice(0, 3).map((p, i) => (
              <PostCard key={p.slug} post={p} image={pick(i + 3, "portrait").url} />
            ))}
          </div>
        </div>
      </section>
    </V2Layout>
  )
}
