import { useEffect, useRef } from "react"
import Photo from "./Photo"
import { Tone } from "./Blocks"
import { STORY_TEXT } from "../data/dummy"
import { gsap, reducedMotion } from "../motion/setup"

function StoryText() {
  return (
    <div className="v2-container v2-story__grid">
      <Tone text="A *photographic* story…" />
      <div className="v2-story__cols">
        {STORY_TEXT.map((t) => (
          <p key={t}>{t}</p>
        ))}
      </div>
    </div>
  )
}

// The same monument, shot once as a silhouette and once in daylight. The story text sits in the black
// foreground; scrolling lets the light spread from the sun until the building appears.
// `pair` is { dark, lit }. Without it (library empty or photos removed) this is a plain text section.
export default function DawnStory({ pair }) {
  const ref = useRef(null)
  const ready = Boolean(pair)

  useEffect(() => {
    if (!ready || reducedMotion()) return
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: ref.current, start: "top top", end: "bottom bottom", scrub: 0.6, invalidateOnRefresh: true } })
      tl
        .to(".v2-dawn__text", { yPercent: -18, autoAlpha: 0, duration: 0.22, ease: "power1.in" }, 0.16)
        .fromTo(".v2-dawn__lit", { "--r": "0%" }, { "--r": "165%", duration: 0.52, ease: "power1.inOut" }, 0.34)
        .fromTo(".v2-dawn__flare", { opacity: 0, scale: 0.5 }, { opacity: 0.9, scale: 1.25, duration: 0.24 }, 0.28)
        .to(".v2-dawn__flare", { opacity: 0, scale: 2.1, duration: 0.3 }, 0.52)
        .fromTo(".v2-dawn__frame", { scale: 1.08 }, { scale: 1, duration: 1 }, 0)
      // on upright screens the picture starts above the text; once the text is gone it takes the middle
      if (window.matchMedia("(max-aspect-ratio: 4/5)").matches) {
        const middle = () => {
          const frame = ref.current.querySelector(".v2-dawn__frame")
          return (frame.parentElement.clientHeight - frame.offsetHeight) / 2 - frame.offsetTop
        }
        tl.to(".v2-dawn__frame", { y: middle, duration: 0.3, ease: "power1.inOut" }, 0.24)
      }
    }, ref)
    return () => ctx.revert()
  }, [ready])

  if (!ready) {
    return (
      <section className="v2-story">
        <StoryText />
      </section>
    )
  }
  return (
    <section className="v2-dawn" ref={ref}>
      <div className="v2-dawn__stage">
        <div className="v2-dawn__frame">
          <Photo photo={pair.dark} alt="A domed monument and palm trees in silhouette against a violet sky" sizes="(max-aspect-ratio: 4/5) 158vw, (max-aspect-ratio: 3/2) 150vh, 100vw" />
          <div className="v2-dawn__lit">
            <Photo photo={pair.lit} alt="The same monument in soft daylight, red sandstone arches and a pale dome" sizes="(max-aspect-ratio: 4/5) 158vw, (max-aspect-ratio: 3/2) 150vh, 100vw" />
          </div>
          <span className="v2-dawn__flare" />
        </div>
        <div className="v2-dawn__text">
          <StoryText />
        </div>
      </div>
    </section>
  )
}
