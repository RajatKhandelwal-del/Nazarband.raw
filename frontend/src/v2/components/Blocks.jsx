import { useCallback, useState } from "react"
import { Link } from "react-router-dom"
import { Send, ChevronRight, Quote, Award, Landmark, FolderOpen } from "lucide-react"
import CountUp from "./CountUp"
import Lightbox from "./Lightbox"
import { ServiceIcon } from "./Icons"
import { CLIENTS, COUNTERS, TESTIMONIALS } from "../data/dummy"

// "Capturing the *moments* that" → the starred words get the sand accent colour.
export function Tone({ as: Tag = "h2", text, className = "" }) {
  return (
    <Tag className={`v2-title ${className}`}>
      {text.split("*").map((part, i) =>
        i % 2 ? (
          <span key={i} className="v2-ac">
            {part}
          </span>
        ) : (
          part
        )
      )}
    </Tag>
  )
}

export function BookButton({ to = "/v2/contact", children = "Book Now", icon = true, className = "" }) {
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
      <div className="v2-banner__bg" style={{ backgroundImage: `url("${image}")` }} />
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

// Fixed-background call to action ("parallax").
export function Cta({ image, title = "Capturing the *moments* that *captivate* your *heart*", text = "Tell us about your day, your project or just an idea. We will reply within a working day with dates and a clear quote." }) {
  return (
    <section className="v2-cta">
      <div className="v2-cta__bg" style={{ backgroundImage: `url("${image}")` }} />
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
          <TextLink to={`/v2/services/${s.slug}`}>View Service</TextLink>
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
          <img src={pick(i + 3, "portrait").url} alt="" loading="lazy" />
        </li>
      ))}
    </ul>
  )
}

export function PostCard({ post, image, variant = "overlay" }) {
  if (variant === "overlay") {
    return (
      <Link to={`/v2/blog/${post.slug}`} className="v2-post">
        <img src={image} alt="" loading="lazy" />
        <span className="v2-post__text">
          <span className="v2-post__cat">{post.category}</span>
          <span className="v2-post__title">{post.title}</span>
        </span>
      </Link>
    )
  }
  return (
    <article className="v2-blogcard">
      <Link to={`/v2/blog/${post.slug}`} className="v2-blogcard__img">
        <img src={image} alt="" loading="lazy" />
      </Link>
      <div className="v2-blogcard__body">
        <h3>
          <Link to={`/v2/blog/${post.slug}`}>{post.title}</Link>
        </h3>
        <p>{post.excerpt}</p>
        <Link to={`/v2/blog/${post.slug}`} className="v2-readmore">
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

// 9:16 photo grid with hover overlay and lightbox (used on the home page).
export function PhotoGrid({ photos, cols = 6 }) {
  const [open, setOpen] = useState(null)
  const close = useCallback(() => setOpen(null), [])
  return (
    <>
      <ul className="v2-photogrid" style={{ "--cols": cols }}>
        {photos.map((p, i) => (
          <li key={i}>
            <button type="button" onClick={() => setOpen(i)} aria-label={`View ${p.title || "photo"} larger`}>
              <img src={p.url} alt={p.title || "Photograph"} loading="lazy" />
              <span className="v2-photogrid__veil" />
            </button>
          </li>
        ))}
      </ul>
      {open !== null && <Lightbox photos={photos} index={open} onClose={close} onChange={setOpen} />}
    </>
  )
}
