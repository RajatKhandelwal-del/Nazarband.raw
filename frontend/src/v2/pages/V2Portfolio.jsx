import V2Layout from "../components/V2Layout"
import { PageBanner, Tone, TextLink, Testimonials, Counters, Cta } from "../components/Blocks"
import { usePhotoPool } from "../hooks/useV2Photos"
import { PORTFOLIO } from "../data/dummy"

const CLUSTERS = ["a", "b", "c"]
const RATIOS = ["portrait", "square", "portrait", "landscape", "square"]

export function V2Portfolio() {
  const { pick } = usePhotoPool()
  return (
    <V2Layout>
      <PageBanner title="Our *portfolio*" subtitle="Images that tell a story" image={pick(3, "portrait", "banner").url} />
      <div className="v2-container">
        {PORTFOLIO.map((w, i) => (
          <article key={w.title} className={`v2-work ${i % 2 ? "v2-work--flip" : ""}`}>
            <div className="v2-work__text">
              <p className="v2-work__eyebrow">{w.eyebrow}</p>
              <Tone text={w.title} />
              <p>{w.text}</p>
              <TextLink to={`/v2/portfolio/${w.slug}`}>View Work</TextLink>
            </div>
            <div className={`v2-cluster v2-cluster--${CLUSTERS[i % 3]}`}>
              {Array.from({ length: i % 3 === 1 ? 5 : 4 }, (_, k) => (
                <img key={k} src={pick(i * 5 + k, RATIOS[k]).url} alt="" loading="lazy" />
              ))}
            </div>
          </article>
        ))}
      </div>
      <Testimonials />
      <Counters />
      <Cta image={pick(6, "landscape", "banner").url} />
    </V2Layout>
  )
}

export function V2PortfolioSingle() {
  const { pick } = usePhotoPool()
  const ratios = ["portrait", "square", "portrait", "landscape", "square", "landscape", "portrait"]
  return (
    <V2Layout>
      <PageBanner title="The *mind* of street" subtitle="Portrait, conceptual" image={pick(1, "portrait", "banner").url} />
      <div className="v2-container v2-single">
        <div className="v2-single__text">
          <Tone text="Because every *picture* tells a story…" />
          <p className="v2-single__client">Client: Atrai Fashion</p>
          <p>
            A three-day shoot across one city, planned around the light at the start and end of each day. We wanted the
            clothes and the streets to feel like they belonged together, so every location was chosen before a single outfit.
          </p>
          <TextLink to="/v2/contact">Visit Website</TextLink>
        </div>
        <div className="v2-single__imgs">
          {ratios.map((r, i) => (
            <img key={i} src={pick(i + 2, r).url} alt="" loading="lazy" style={{ aspectRatio: r === "portrait" ? "2/3" : r === "square" ? "1/1" : "3/2", objectFit: "cover" }} />
          ))}
        </div>
      </div>
      <Testimonials />
      <Counters />
      <Cta image={pick(5, "landscape", "banner").url} />
    </V2Layout>
  )
}
