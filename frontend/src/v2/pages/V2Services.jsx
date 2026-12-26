import Photo from "../components/Photo"
import V2Layout from "../components/V2Layout"
import { PageBanner, Tone, ServiceCards, PricingCards, Testimonials, Counters, Cta } from "../components/Blocks"
import { usePhotoPool, useV2Photos } from "../hooks/useV2Photos"
import { SERVICES, PROCESS, PRICING } from "../data/dummy"

const SINGLE_SERVICE_BANNER_PHOTO_ID = "f52549d2-a6bb-418a-9e53-004629456ff0"

export function V2Services() {
  const { pick } = usePhotoPool()
  return (
    <V2Layout>
      <PageBanner title="Our *services*" subtitle="What we do" image={pick(4, "portrait", "banner")} tall />
      <section className="v2-container v2-section">
        <ServiceCards items={SERVICES} cols={2} />
      </section>
      <Cta image={pick(6, "landscape", "banner")} />
      <section className="v2-process">
        <div className="v2-container v2-process__grid">
          <div className="v2-process__col v2-process__col--l">
            {PROCESS.slice(0, 2).map((s, i) => (
              <div key={s.title} className="v2-process__item">
                <p className="v2-process__num">{i + 1}.</p>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            ))}
          </div>
          <Photo className="v2-process__photo" photo={pick(2, "portrait")} alt="" loading="lazy" />
          <div className="v2-process__col">
            {PROCESS.slice(2).map((s, i) => (
              <div key={s.title} className="v2-process__item">
                <p className="v2-process__num">{i + 3}.</p>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <Testimonials />
      <Counters />
    </V2Layout>
  )
}

export function V2ServiceSingle() {
  const { pick } = usePhotoPool()
  const { photos } = useV2Photos()
  const serviceBanner = photos.find((photo) => photo.id === SINGLE_SERVICE_BANNER_PHOTO_ID) ?? pick(0, "portrait", "banner")
  return (
    <V2Layout>
      <PageBanner title="Wedding *moment*" subtitle="Wedding session" image={serviceBanner} />
      <section className="v2-container v2-section">
        <div className="v2-split">
          <Photo photo={pick(7, "portrait")} alt="" style={{ aspectRatio: "4/5" }} loading="lazy" />
          <div>
            <Tone text="What happens inside your *mind* can happen inside a camera!" />
            <p>
              A wedding goes by quickly. We stay close without getting in the way, so the ceremony, the laughter and the
              quiet moments in between are all there when you look back.
            </p>
            <p>
              You receive a finished online gallery within three weeks, along with a printed album chosen with you.
            </p>
          </div>
        </div>
      </section>
      <section className="v2-section v2-section--alt">
        <div className="v2-container">
          <header className="v2-center-title">
            <Tone text="Get *close* to our *offers*" />
          </header>
          <PricingCards plans={PRICING} pick={pick} />
        </div>
      </section>
      <Testimonials />
      <Counters />
      <Cta image={pick(5, "landscape", "banner")} />
    </V2Layout>
  )
}
