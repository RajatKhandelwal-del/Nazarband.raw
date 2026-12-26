import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { Link, NavLink, useLocation } from "react-router-dom"
import { Send, ChevronRight, ChevronDown, Menu, X, Mail, Phone, MapPin } from "lucide-react"
import { SocialIcon } from "./Icons"
import { Tone } from "./Blocks"
import { BRAND, NAV, SOCIALS, FOOTER_LINKS } from "../data/dummy"
import { gsap, getLenis, reducedMotion, ScrollTrigger, startSmoothScroll } from "../motion/setup"
import { startReveals } from "../motion/reveals"
import "../v2.css"
import "../motion.css"
import "../mobile.css"

export function Logo() {
  return (
    <Link to="/" className="v2-logo" aria-label={`${BRAND.name} home`}>
      <img src={globalThis.__photos?.logo ?? `${import.meta.env.BASE_URL}watermark-690.webp`} width="690" height="460" alt={BRAND.name} />
    </Link>
  )
}

function Header() {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  // Steps aside while reading down, comes back (with a solid ground) on the way up.
  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      if (Math.abs(y - last) < 6) return
      const el = ref.current
      if (!el) return // the page is being replaced
      el.toggleAttribute("data-solid", y > 140)
      el.toggleAttribute("data-away", y > last && y > 260 && !el.contains(document.activeElement))
      last = y
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <header className="v2-header" ref={ref} data-open={open || undefined}>
      <div className="v2-container v2-header__inner">
        <Logo />

        <nav id="v2-nav" className={`v2-nav ${open ? "is-open" : ""}`} aria-label="Main">
          <ul className="v2-nav__list" onClick={(e) => e.target.closest("a") && setOpen(false)}>
            {NAV.map((item) => (
              <li key={item.label} className={`v2-nav__item ${item.children ? "has-sub" : ""}`}>
                {item.to && !item.children ? (
                  <NavLink to={item.to} end className={({ isActive }) => `v2-nav__link ${isActive ? "is-active" : ""}`}>
                    {item.label}
                  </NavLink>
                ) : item.to ? (
                  <Link to={item.to} className="v2-nav__link" aria-haspopup="true">
                    {item.label} <ChevronDown size={14} aria-hidden="true" />
                  </Link>
                ) : (
                  <button type="button" className="v2-nav__link" aria-haspopup="true">
                    {item.label} <ChevronDown size={14} aria-hidden="true" />
                  </button>
                )}
                {item.children && (
                  <ul className="v2-sub">
                    {item.children.map((c) => (
                      <li key={c.label}>
                        <Link to={c.to}>{c.label}</Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
          <Link to="/contact" className="v2-btn v2-nav__book" onClick={() => setOpen(false)}>
            <Send size={15} aria-hidden="true" /> Book Now
          </Link>
        </nav>

        <button
          type="button"
          className="v2-menu-toggle"
          aria-expanded={open}
          aria-controls="v2-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>
    </header>
  )
}

function Footer() {
  const [email, setEmail] = useState("")
  const [done, setDone] = useState(false)

  // Front-end only for now: there's no newsletter backend yet.
  const subscribe = (e) => {
    e.preventDefault()
    setDone(true)
    setEmail("")
  }

  return (
    <footer className="v2-footer">
      <section className="v2-newsletter">
        <div className="v2-container">
          <Tone text="Subscribe to our newsletter" className="v2-newsletter__title" />
          <p>Sign up to see new photos, tips and stories. We will never spam you.</p>
          <form className="v2-newsletter__form" onSubmit={subscribe}>
            <label htmlFor="v2-news-email" className="v2-sr">
              Email address
            </label>
            <input
              id="v2-news-email"
              type="email"
              required
              placeholder="Email address…"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                setDone(false)
              }}
            />
            <button type="submit" className="v2-btn">
              Subscribe
            </button>
          </form>
          <p className="v2-newsletter__status" role="status">
            {done ? "Thanks — you're on the list." : ""}
          </p>
        </div>
      </section>

      <div className="v2-container v2-footer__grid">
        <div>
          <Logo />
          <p className="v2-footer__blurb">{BRAND.footerBlurb}</p>
        </div>

        <div>
          <h3 className="v2-h3">Contact Info</h3>
          <ul className="v2-iconlist">
            <li>
              <Mail size={15} aria-hidden="true" />
              <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a>
            </li>
            <li>
              <Phone size={15} aria-hidden="true" />
              <a href={BRAND.phoneHref}>{BRAND.phone}</a>
            </li>
            <li>
              <MapPin size={15} aria-hidden="true" />
              <span>{BRAND.address}</span>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="v2-h3">Other Info</h3>
          <ul className="v2-iconlist">
            {FOOTER_LINKS.map((l) => (
              <li key={l.label}>
                <ChevronRight size={15} aria-hidden="true" />
                <a href={l.href}>{l.label}</a>
              </li>
            ))}
            <li>
              <ChevronRight size={15} aria-hidden="true" />
              <Link to="/contact">Contact Us</Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="v2-h3">Follow Us</h3>
          <ul className="v2-socialrow">
            {SOCIALS.map((s) => (
              <li key={s.label}>
                <a href={s.href} aria-label={s.label} target="_blank" rel="noreferrer">
                  <SocialIcon name={s.icon} />
                </a>
              </li>
            ))}
          </ul>
          <p className="v2-footer__copy">© 2026 {BRAND.name}. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}

// Focal-plane shutter: after the first page, each new one is uncovered by a curtain running down
// the frame. It never blocks clicks and never delays the page underneath.
let visited = null
function ShutterCurtain({ pathname }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const first = visited === null || visited === pathname
    visited = pathname
    if (first || reducedMotion()) return
    const t = gsap.fromTo(ref.current, { yPercent: 0, autoAlpha: 1 }, { yPercent: 101, duration: 0.62, ease: "expo.inOut", onComplete: () => gsap.set(ref.current, { autoAlpha: 0 }) })
    return () => t.progress(1)
  }, [pathname])
  return <div ref={ref} className="v2-curtain" aria-hidden="true" />
}

export default function V2Layout({ children }) {
  const rootRef = useRef(null)
  // new page → start at the top (unless the URL points at a section)
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1))
      if (el) {
        el.scrollIntoView({ behavior: "smooth" })
        return
      }
    }
    window.scrollTo(0, 0)
  }, [pathname, hash])

  useEffect(() => {
    const stopScroll = startSmoothScroll()
    const stopReveals = startReveals(rootRef.current)
    // photos and fonts change heights after mount: re-measure scroll scenes, at most once a beat
    let timer = 0
    const ro = new ResizeObserver(() => {
      clearTimeout(timer)
      timer = setTimeout(() => {
        ScrollTrigger.refresh()
        getLenis()?.resize()
      }, 120)
    })
    ro.observe(rootRef.current.querySelector("main"))
    return () => {
      clearTimeout(timer)
      ro.disconnect()
      stopReveals()
      stopScroll()
    }
  }, [])

  return (
    <div className="v2" ref={rootRef}>
      <ShutterCurtain pathname={pathname} />
      <a href="#v2-main" className="v2-skip">
        Skip to content
      </a>
      <Header />
      {import.meta.env.VITE_PREVIEW && <p className="v2-previewbar">Preview: sample text, reviews and numbers <button type="button" onClick={() => window.dispatchEvent(new Event("v2:intro"))}>Replay lens intro</button></p>}
      <main id="v2-main">{children}</main>
      <Footer />
    </div>
  )
}
