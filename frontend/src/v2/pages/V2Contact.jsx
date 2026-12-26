import { useState } from "react"
import V2Layout from "../components/V2Layout"
import { PageBanner, Tone, Testimonials, Counters } from "../components/Blocks"
import { SocialIcon } from "../components/Icons"
import { usePhotoPool, useV2Photos } from "../hooks/useV2Photos"
import { BRAND, SOCIALS } from "../data/dummy"

const CONTACT_BANNER_PHOTO_ID = "db5e1606-1768-42d6-80eb-e5fab00b17cd"

export default function V2Contact() {
  const { pick } = usePhotoPool()
  const { photos } = useV2Photos()
  const [sent, setSent] = useState(false)
  const contactBanner = photos.find((photo) => photo.id === CONTACT_BANNER_PHOTO_ID) ?? pick(3, "portrait", "banner")

  // Front-end only: there's no endpoint to receive enquiries yet.
  const submit = (e) => {
    e.preventDefault()
    setSent(true)
    e.target.reset()
  }

  return (
    <V2Layout>
      <PageBanner title="*Contact* us" subtitle="We'd love to hear what you think" image={contactBanner} />

      <section className="v2-container v2-contact">
        <div>
          <div className="v2-contact__group">
            <p className="v2-contact__label">Email us</p>
            <a className="v2-contact__value" href={`mailto:${BRAND.email}`}>
              {BRAND.email}
            </a>
          </div>
          <div className="v2-contact__group">
            <p className="v2-contact__label">Phone us</p>
            <a className="v2-contact__value" href={BRAND.phoneHref}>
              {BRAND.phone}
            </a>
          </div>
          <div className="v2-contact__group">
            <p className="v2-contact__label">Visit us</p>
            <p className="v2-contact__value">{BRAND.address}</p>
          </div>
          <ul className="v2-socialrow">
            {SOCIALS.map((s) => (
              <li key={s.label}>
                <a href={s.href} aria-label={s.label} target="_blank" rel="noreferrer">
                  <SocialIcon name={s.icon} />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <Tone text="Let's *work* together" />
          <form className="v2-form" onSubmit={submit}>
            <label>
              <span>First name <i>*</i></span>
              <input name="first" type="text" autoComplete="given-name" required />
            </label>
            <label>
              <span>Last name <i>*</i></span>
              <input name="last" type="text" autoComplete="family-name" required />
            </label>
            <label>
              <span>Email address <i>*</i></span>
              <input name="email" type="email" autoComplete="email" required />
            </label>
            <label>
              <span>Phone number <i>*</i></span>
              <input name="phone" type="tel" autoComplete="tel" required />
            </label>
            <label>
              <span>Location <i>*</i></span>
              <input name="location" type="text" required />
            </label>
            <label>
              <span>Date <i>*</i></span>
              <input name="date" type="date" required />
            </label>
            <label className="v2-form__wide">
              <span>Subject <i>*</i></span>
              <input name="subject" type="text" required />
            </label>
            <label className="v2-form__wide">
              <span>Details <i>*</i></span>
              <textarea name="details" rows={6} required />
            </label>
            <button type="submit" className="v2-btn v2-btn--block v2-form__wide">
              Submit
            </button>
            <p className="v2-form__status v2-form__wide" role="status">
              {sent ? "Message noted. This demo form doesn't send yet, so please email us directly." : ""}
            </p>
          </form>
        </div>
      </section>

      <Testimonials />
      <Counters />
      <div style={{ height: 100 }} />
    </V2Layout>
  )
}
