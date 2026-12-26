import Photo from "../components/Photo"
import { Link } from "react-router-dom"
import { Gem, Camera, BookOpen, Settings, BadgeCheck, UserCheck } from "lucide-react"
import V2Layout from "../components/V2Layout"
import { PageBanner, Tone, Quotes, Cta, BookButton } from "../components/Blocks"
import { usePhotoPool } from "../hooks/useV2Photos"
import { WORKSHOPS, WORKSHOP_FEATURES, WORKSHOP_PROGRAM, STUDENT_QUOTES } from "../data/dummy"

const FEATURE_ICONS = { gem: Gem, camera: Camera, book: BookOpen, cog: Settings, badge: BadgeCheck, user: UserCheck }

function Features() {
  return (
    <section className="v2-section v2-section--alt">
      <div className="v2-container">
        <header className="v2-center-title">
          <Tone text="Workshop *features*" />
        </header>
        <ul className="v2-features">
          {WORKSHOP_FEATURES.map((f) => {
            const Icon = FEATURE_ICONS[f.icon]
            return (
              <li key={f.title} className="v2-feature">
                <div className="v2-feature__head">
                  <Icon size={26} strokeWidth={1.4} aria-hidden="true" />
                  <h3 className="v2-h3">{f.title}</h3>
                </div>
                <p>{f.text}</p>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

function Students() {
  return (
    <section className="v2-section">
      <div className="v2-container">
        <header className="v2-center-title">
          <Tone text="What our *students* say" />
        </header>
        <Quotes items={STUDENT_QUOTES} cols={2} />
      </div>
    </section>
  )
}

export function V2Workshops() {
  const { pick } = usePhotoPool()
  return (
    <V2Layout>
      <PageBanner title="*Workshops*" subtitle="Find your perfect angle, know your lens better" image={pick(2, "portrait", "banner")} />

      <section className="v2-container v2-section">
        <div className="v2-split">
          <div>
            <Tone text="*Practical* experience, hands-on help and plenty of coffee." />
            <Photo photo={pick(8, "landscape")} alt="" style={{ aspectRatio: "4/3", marginTop: 24 }} loading="lazy" />
          </div>
          <div>
            <Photo photo={pick(9, "portrait")} alt="" style={{ aspectRatio: "4/3", marginBottom: 28 }} loading="lazy" />
            <p>
              Go behind the scenes and learn to capture the best shots. Our small-group workshops are mostly shooting: you
              will work with real light, real people and honest feedback. Bring a camera, any camera, and we will help you
              understand it.
            </p>
          </div>
        </div>
      </section>

      <section className="v2-section v2-section--alt">
        <div className="v2-container">
          <header className="v2-center-title">
            <Tone text="*Upcoming* workshops" />
          </header>
          {WORKSHOPS.slice(0, 2).map((w, i) => (
            <article key={w.slug} className="v2-wcard">
              <div className="v2-wcard__img">
                <Photo photo={pick(i + 10, "landscape")} alt="" loading="lazy" />
                <span className="v2-ribbon">${w.price}</span>
              </div>
              <div className="v2-wcard__body">
                <h3 className="v2-h3">{w.title}</h3>
                <p>{w.text}</p>
                <Link to={`/workshops/${w.slug}`} className="v2-btn">
                  Workshop Details
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <Features />

      <section className="v2-section v2-section--alt">
        <div className="v2-container">
          <header className="v2-center-title">
            <Tone text="*Running* workshops" />
          </header>
          <div className="v2-wgrid">
            {WORKSHOPS.slice(2, 5).map((w, i) => (
              <article key={w.slug} className="v2-wgrid__item">
                <div className="v2-wgrid__img">
                  <Photo photo={pick(i + 12, "landscape")} alt="" loading="lazy" />
                  <span className="v2-ribbon">${w.price}</span>
                </div>
                <div className="v2-wgrid__body">
                  <h3 className="v2-h3">{w.title}</h3>
                  <p>{w.text}</p>
                  <Link to={`/workshops/${w.slug}`} className="v2-btn">
                    Workshop Details
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <Students />
      <Cta image={pick(6, "landscape", "banner")} />
    </V2Layout>
  )
}

export function V2WorkshopSingle() {
  const { pick } = usePhotoPool()
  return (
    <V2Layout>
      <PageBanner title="Lifestyle *photography*" subtitle="Workshop · $650" image={pick(5, "portrait", "banner")} />

      <section className="v2-container v2-section">
        <div className="v2-split">
          <Photo photo={pick(3, "landscape")} alt="" style={{ aspectRatio: "4/3" }} loading="lazy" />
          <div>
            <Tone text="Workshop *overview*" />
            <p>
              Four sessions, one small group, and a lot of shooting. You will learn to read light, direct people and edit with
              intent, and finish with a set of images you are proud to put in your portfolio.
            </p>
            <BookButton>Reserve a Seat</BookButton>
          </div>
        </div>
      </section>

      <section className="v2-section v2-section--alt">
        <div className="v2-container">
          <header className="v2-center-title">
            <Tone text="Course *program*" />
          </header>
          <ol className="v2-program">
            {WORKSHOP_PROGRAM.map((s) => (
              <li key={s.title}>
                <span className="v2-program__time">{s.time}</span>
                <div>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <Features />
      <Students />
      <Cta image={pick(6, "landscape", "banner")} />
    </V2Layout>
  )
}
