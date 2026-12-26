import Photo from "./Photo"
import { useEffect, useRef } from "react"
import { Link } from "react-router-dom"
import { Send, ChevronRight, Quote, Award, Landmark, FolderOpen } from "lucide-react"
import CountUp from "./CountUp"
import { ServiceIcon } from "./Icons"
import { gsap, reducedMotion } from "../motion/setup"
import { CLIENTS, COUNTERS, TESTIMONIALS } from "../data/dummy"
import { useV2Photos } from "../hooks/useV2Photos"

const CONTACT_BANNER_PHOTO_ID = "db5e1606-1768-42d6-80eb-e5fab00b17cd"

// "Capturing the *moments* that" → the starred words get the sand accent colour.
// Every word sits in its own mask so headings can uncover word by word (see motion/reveals.js).
export function Tone({ as: Tag = "h2", text, className = "" }) {
  let n = 0
  return (
    <Tag className={`v2-title ${className}`}>
      {text.split("*").map((part, i) =>
        part.split(/(\s+)/).map((word, k) =>
          /^\s*$/.test(word) ? (
            word
          ) : (
            <span key={`${i}-${k}`} className={`v2-word ${i % 2 ? "v2-ac" : ""}`}>
              <span style={{ "--n": n++ }}>{word}</span>
            </span>
          )
        )
      )}
    </Tag>
  )
}

export function BookButton({ to = "/contact", children = "Book Now", icon = true, className = "" }) {
  return (
    <Link to={to} className={`v2-btn ${className}`}>
      {icon && <Send size={15} aria-hidden="true" />}
      {children}
    </Link>
  )
}

export function TextLink({ to, children }) {
  return (
    <Link to={to} className="v2-textlink">
      {children} <ChevronRight size={14} aria-hidden="true" />
    </Link>
  )
}

// Image banner at the top of every inner page.
export function PageBanner({ title, subtitle, image, tall = false }) {
  return (
    <section className={`v2-banner ${tall ? "v2-banner--tall" : ""}`}>
      <div className="v2-banner__bg">
        <Photo photo={image} alt="" sizes="100vw" eager />
      </div>
      <div className="v2-banner__wash" />
      <div className="v2-container v2-banner__inner">
        <Tone as="h1" text={title} className="v2-h1" />
        {subtitle && <p className="v2-banner__sub">{subtitle}</p>}
      </div>
    </section>
  )
}

export function Quotes({ items, cols = 2 }) {
  return (
    <div className="v2-quotes" style={{ "--cols": cols }}>
      {items.map((t) => (
        <figure key={t.name} className="v2-quote">
          <Quote className="v2-quote__icon" size={40} fill="currentColor" strokeWidth={0} aria-hidden="true" />
          <div>
            <blockquote>{t.text}</blockquote>
            <figcaption>
              <strong>{t.name}</strong>
              <span>{t.role}</span>
            </figcaption>
          </div>
        </figure>
      ))}
    </div>
  )
}

export function Clients() {
  return (
    <div className="v2-container">
      <ul className="v2-clients" aria-label="Clients we have worked with">
        {CLIENTS.map((c, i) => (
          <li key={c} className={`v2-client v2-client--${i % 3}`}>
            {c}
          </li>
        ))}
      </ul>
    </div>
  )
}

// Testimonials band with the clients panel straddling its lower edge.
export function Testimonials({ title = "What our *clients* say", kicker = "Latest Testimonials", items = TESTIMONIALS.slice(0, 2), clients = true }) {
  return (
    <>
      <section className="v2-testimonials" aria-label="Client testimonials">
        <div className="v2-container">
          <header className="v2-center-title">
            {kicker && <p className="v2-kicker">{kicker}</p>}
            <Tone text={title} />
          </header>
          <Quotes items={items} />
        </div>
        {clients && <Clients />}
      </section>
    </>
  )
}

const COUNTER_ICONS = { award: Award, landmark: Landmark, folder: FolderOpen }

export function Counters({ compact = false }) {
  return (
    <section className={`v2-counters ${compact ? "v2-counters--compact" : ""}`} aria-label="Numbers">
      <div className="v2-container v2-counters__grid">
        {COUNTERS.map((c) => {
          const Icon = COUNTER_ICONS[c.icon]
          return (
            <div key={c.label} className="v2-counter">
              <span className="v2-counter__icon">
                <Icon size={18} aria-hidden="true" />
              </span>
              <p className="v2-counter__num">
                <CountUp value={c.value} />
              </p>
              <h4 className="v2-counter__label">{c.label}</h4>
            </div>
          )
        })}
      </div>
    </section>
  )
}

// Call to action over a photo that drifts slower than the page.
export function Cta({ image, title = "Capturing the *moments* that *captivate* your *heart*", text = "Tell us about your day, your project or just an idea. We will reply within a working day with dates and a clear quote." }) {
  const ref = useRef(null)
  const { photos } = useV2Photos()
  const ctaImage = photos.find((photo) => photo.id === CONTACT_BANNER_PHOTO_ID) ?? image
  useEffect(() => {
    if (reducedMotion() || window.matchMedia("(max-width: 767px)").matches) return // phones show it whole and still
    const ctx = gsap.context(() => {
      gsap.fromTo(".v2-cta__bg", { yPercent: -9 }, { yPercent: 9, ease: "none", scrollTrigger: { trigger: ref.current, start: "top bottom", end: "bottom top", scrub: true } })
    }, ref)
    return () => ctx.revert()
  }, [])

  return (
    <section className="v2-cta" ref={ref}>
      <div className="v2-cta__bg">
        <Photo photo={ctaImage} alt="" sizes="100vw" />
      </div>
      <div className="v2-cta__wash" />
      <div className="v2-container v2-cta__inner">
        <Tone text={title} />
        <p>{text}</p>
        <BookButton />
      </div>
    </section>
  )
}

export function ServiceCards({ items, cols = 3 }) {
  return (
    <ul className="v2-cards" style={{ "--cols": cols }}>
      {items.map((s) => (
        <li key={s.title} className="v2-card">
          <ServiceIcon name={s.icon} />
          <Tone as="h3" text={s.title} className="v2-h3" />
          <p>{s.text}</p>
          <TextLink to={`/services/${s.slug}`}>View Service</TextLink>
        </li>
      ))}
    </ul>
  )
}

export function PricingCards({ plans, pick }) {
  return (
    <ul className="v2-plans">
      {plans.map((p, i) => (
        <li key={p.name} className="v2-plan">
          <div className="v2-plan__body">
            <h3 className="v2-plan__name">{p.name}</h3>
            <p className="v2-plan__price">
              <sup>$</sup>
              {p.price}
            </p>
            <ul className="v2-plan__list">
              {p.items.map((it) => (
                <li key={it}>{it}</li>
              ))}
            </ul>
            <BookButton className="v2-btn--block" />
          </div>
          <Photo photo={pick(i + 3, "portrait")} alt="" loading="lazy" />
        </li>
      ))}
    </ul>
  )
}

export function PostCard({ post, image, variant = "overlay" }) {
  if (variant === "overlay") {
    return (
      <Link to={`/blog/${post.slug}`} className="v2-post" data-expose>
        <Photo photo={image} alt="" sizes="(max-width: 767px) 100vw, 33vw" />
        <span className="v2-post__text">
          <span className="v2-post__cat">{post.category}</span>
          <span className="v2-post__title">{post.title}</span>
        </span>
      </Link>
    )
  }
  return (
    <article className="v2-blogcard">
      <Link to={`/blog/${post.slug}`} className="v2-blogcard__img">
        <Photo photo={image} alt="" sizes="(max-width: 767px) 100vw, 50vw" />
      </Link>
      <div className="v2-blogcard__body">
        <h3>
          <Link to={`/blog/${post.slug}`}>{post.title}</Link>
        </h3>
        <p>{post.excerpt}</p>
        <Link to={`/blog/${post.slug}`} className="v2-readmore">
          Read more…
        </Link>
      </div>
      <footer className="v2-blogcard__meta">
        <span>{post.category}</span>
        <span>{post.date}</span>
      </footer>
    </article>
  )
}
