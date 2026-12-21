import { useEffect, useState } from "react"
import { Link, NavLink, useLocation } from "react-router-dom"
import { Send, ChevronRight, ChevronDown, Menu, X, Mail, Phone, MapPin } from "lucide-react"
import { SocialIcon } from "./Icons"
import { Tone } from "./Blocks"
import { BRAND, NAV, SOCIALS, FOOTER_LINKS } from "../data/dummy"
import "../v2.css"

export function Logo() {
  return (
    <Link to="/v2" className="v2-logo" aria-label={`${BRAND.name} home`}>
      <img src="/watermark.png" alt={BRAND.name} />
    </Link>
  )
}

function Header() {
  const [open, setOpen] = useState(false)

  return (
    <header className="v2-header">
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
          <Link to="/v2/contact" className="v2-btn v2-nav__book" onClick={() => setOpen(false)}>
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
              <Link to="/v2/contact">Contact Us</Link>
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

export default function V2Layout({ children }) {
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

  return (
    <div className="v2">
      <a href="#v2-main" className="v2-skip">
        Skip to content
      </a>
      <Header />
      <main id="v2-main">{children}</main>
      <Footer />
    </div>
  )
}
