import V2Layout from "../components/V2Layout"
import { PageBanner, Tone, PricingCards, Quotes, Testimonials, Counters, Cta, BookButton } from "../components/Blocks"
import { usePhotoPool } from "../hooks/useV2Photos"
import { PRICING, TESTIMONIALS, FAQS } from "../data/dummy"

export function V2Pricing() {
  const { pick } = usePhotoPool()
  return (
    <V2Layout>
      <PageBanner title="Our *packages*" subtitle="Choose the best plan for your event" image={pick(5, "portrait", "banner").url} />
      <section className="v2-container v2-section">
        <header className="v2-center-title">
          <Tone text="Get *close* to our *offers*" />
        </header>
        <PricingCards plans={PRICING} pick={pick} />
      </section>
      <Testimonials />
      <Counters />
      <Cta image={pick(6, "landscape", "banner").url} />
    </V2Layout>
  )
}

export function V2Testimonials() {
  const { pick } = usePhotoPool()
  return (
    <V2Layout>
      <PageBanner title="Our *testimonials*" subtitle="Kind words from people we have worked with" image={pick(4, "portrait", "banner").url} />
      <section className="v2-container v2-section" style={{ paddingBottom: 20 }}>
        <Quotes items={TESTIMONIALS} cols={2} />
      </section>
      <Cta image={pick(6, "landscape", "banner").url} />
    </V2Layout>
  )
}

export function V2Faqs() {
  const { pick } = usePhotoPool()
  return (
    <V2Layout>
      <PageBanner title="Common *faqs*" subtitle="Frequently asked questions" image={pick(7, "square", "banner").url} />
      <section className="v2-container v2-section">
        {FAQS.map((g) => (
          <div key={g.group} className="v2-faqgroup">
            <Tone text={g.group} />
            <div className="v2-faq">
              {g.items.map((it, i) => (
                <details key={it.q} open>
                  <summary>
                    <span className="v2-faq__n">{i + 1}</span>
                    {it.q}
                  </summary>
                  <p>{it.a}</p>
                </details>
              ))}
            </div>
          </div>
        ))}
      </section>
      <Cta image={pick(6, "landscape", "banner").url} />
      <Testimonials />
      <Counters />
    </V2Layout>
  )
}

export function V2NotFound() {
  return (
    <V2Layout>
      <section className="v2-404">
        <div>
          <p className="v2-404__num">404</p>
          <Tone text="Page *not found*" />
          <p>The page you were looking for has moved or never existed. Try the home page instead.</p>
          <BookButton to="/v2" icon={false}>
            Back to Home
          </BookButton>
        </div>
      </section>
    </V2Layout>
  )
}
