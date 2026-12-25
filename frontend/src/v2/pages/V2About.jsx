import Photo from "../components/Photo"
import { useRef } from "react"
import { ArrowLeft, ArrowRight, Focus, Target, Gem } from "lucide-react"
import V2Layout from "../components/V2Layout"
import { PageBanner, Tone, Testimonials, Counters, Cta } from "../components/Blocks"
import { SocialIcon } from "../components/Icons"
import { usePhotoPool } from "../hooks/useV2Photos"
import { TIMELINE, VMV, TEAM, PROCESS_STEPS, SOCIALS } from "../data/dummy"

const VMV_ICONS = { focus: Focus, target: Target, gem: Gem }

function Timeline({ pick }) {
  const ref = useRef(null)
  const scroll = (d) => ref.current?.scrollBy({ left: d * ref.current.clientWidth * 0.5, behavior: "smooth" })
  return (
    <div className="v2-timeline">
      <div className="v2-container" style={{ position: "relative" }}>
        <div className="v2-timeline__scroller" ref={ref} tabIndex={0} aria-label="Our timeline">
          {TIMELINE.map((t, i) => (
            <div key={t.year} className="v2-tl">
              <div className="v2-tl__content">
                {i % 2 === 0 && <Photo photo={pick(i + 20, "portrait")} alt="" loading="lazy" />}
                <div>
                  <h3>{t.title}</h3>
                  <p>{t.text}</p>
                  <span className="v2-tl__year">{t.year}</span>
                </div>
                {i % 2 === 1 && <Photo photo={pick(i + 20, "portrait")} alt="" loading="lazy" />}
              </div>
              <div className="v2-tl__rail" />
            </div>
          ))}
        </div>
        <button type="button" className="v2-timeline__nav v2-timeline__nav--prev" onClick={() => scroll(-1)} aria-label="Earlier">
          <ArrowLeft size={22} />
        </button>
        <button type="button" className="v2-timeline__nav v2-timeline__nav--next" onClick={() => scroll(1)} aria-label="Later">
          <ArrowRight size={22} />
        </button>
      </div>
    </div>
  )
}

export function V2About() {
  const { pick } = usePhotoPool()
  return (
    <V2Layout>
      <PageBanner title="*About* us" subtitle="Our background and journey" image={pick(1, "portrait", "banner")} />

      <section className="v2-container v2-section">
        <div className="v2-split" style={{ alignItems: "start" }}>
          <Tone text="The *world* is more colourful than the eye can see." />
          <p>
            Nazarband began as a one-person studio and grew into a small team that still works the same way: slowly, with
            care, and with the camera as a way of paying attention. We shoot weddings, portraits, products and short films,
            and we teach whenever we can.
          </p>
        </div>
      </section>

      <Timeline pick={pick} />

      <section className="v2-feature-split">
        <Photo className="v2-feature-split__img" photo={pick(9, "landscape")} alt="" loading="lazy" />
        <div className="v2-feature-split__body">
          <Tone text="Today's *special* moments. Tomorrow's priceless *treasures*." />
          <p>
            People hire us for one day and keep the photographs for life. That is why we care about the small things: the
            light, the pause before a laugh, the way a gallery is sequenced.
          </p>
          <Counters compact />
        </div>
      </section>

      <section className="v2-section">
        <div className="v2-container">
          <ul className="v2-cards" style={{ "--cols": 3 }}>
            {VMV.map((v) => {
              const Icon = VMV_ICONS[v.icon]
              return (
                <li key={v.title} className="v2-card">
                  <Icon size={44} strokeWidth={1.2} aria-hidden="true" />
                  <Tone as="h3" text={v.title} className="v2-h3" />
                  <p>{v.text}</p>
                </li>
              )
            })}
          </ul>
        </div>
      </section>

      <section className="v2-section">
        <div className="v2-container">
          <header className="v2-center-title">
            <Tone text="Our *amazing* team" />
          </header>
          <div className="v2-team">
            {TEAM.map((m, i) => (
              <article key={m.name} className="v2-member">
                <Photo photo={pick(i + 14, "portrait")} alt={m.name} loading="lazy" />
                <h3>{m.name}</h3>
                <p>{m.role}</p>
                <ul className="v2-socialrow">
                  {SOCIALS.slice(0, 3).map((s) => (
                    <li key={s.label}>
                      <a href={s.href} aria-label={`${m.name} on ${s.label}`}>
                        <SocialIcon name={s.icon} size={13} />
                      </a>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <Cta image={pick(6, "landscape", "banner")} />
      <Testimonials />
    </V2Layout>
  )
}

export function V2Process() {
  const { pick } = usePhotoPool()
  return (
    <V2Layout>
      <PageBanner title="Work *process*" subtitle="From the first call to the final gallery" image={pick(6, "portrait", "banner")} />
      <section className="v2-container v2-section">
        {PROCESS_STEPS.map((s, i) => (
          <div key={s.title} className="v2-split" style={{ marginBottom: 80 }}>
            <Photo photo={pick(i + 8, "landscape")}
              alt=""
              style={{ aspectRatio: "4/3", order: i % 2 ? 2 : 0 }}
              loading="lazy"
            />
            <div>
              <p className="v2-process__num">{i + 1}.</p>
              <Tone text={s.title.replace(/^(\S+)/, "*$1*")} />
              <p>{s.text}</p>
            </div>
          </div>
        ))}
      </section>
      <Counters />
      <Cta image={pick(5, "landscape", "banner")} />
      <Testimonials />
    </V2Layout>
  )
}
