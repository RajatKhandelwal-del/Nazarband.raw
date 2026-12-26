import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { getLenis, gsap, reducedMotion } from "../motion/setup"

const GIVE_UP_AFTER = 3500 // slow connection: show the site instead of a black screen

let played = false // lives as long as the page: a refresh resets it, moving between pages doesn't

// Opening sequence: a lens turns to face the visitor, the focus ring rolls, the iris opens onto the
// live home page and the camera flies through it. Plays on every load, any input hurries it along, and it
// never runs for reduced motion or without WebGL. The header (and logo) stay on screen above it.
export default function LensIntro() {
  const [playing, setPlaying] = useState(() => !reducedMotion() && !played)
  const hostRef = useRef(null)
  const skipRef = useRef(() => {})

  // the preview's replay button
  useEffect(() => {
    const again = () => {
      window.scrollTo(0, 0)
      setPlaying(true)
    }
    window.addEventListener("v2:intro", again)
    return () => window.removeEventListener("v2:intro", again)
  }, [])

  useLayoutEffect(() => {
    if (!playing) return
    const root = document.documentElement
    root.dataset.intro = "wait" // holds the hero still and hides the menu until the iris opens
    const overflow = root.style.overflow
    root.style.overflow = "hidden"
    // refreshing halfway down the page: start from the top instead of jumping back mid-intro
    const restoration = history.scrollRestoration
    history.scrollRestoration = "manual"
    window.scrollTo(0, 0)
    let lens = null
    let tl = null
    let dead = false

    const finish = () => {
      if (dead) return
      played = true
      setPlaying(false)
    }
    const release = () => delete root.dataset.intro
    const giveUp = () => {
      if (tl || dead) return
      release()
      tl = gsap.to(hostRef.current, { opacity: 0, duration: 0.4, onComplete: finish })
    }
    const timer = setTimeout(giveUp, GIVE_UP_AFTER)

    import("../motion/lens")
      .then(({ createLens }) => createLens(hostRef.current, { logoUrl: globalThis.__photos?.logo ?? `${import.meta.env.BASE_URL}watermark-690.webp` }))
      .then(async (made) => {
        made.render() // the first draw is the slow one: get it done before the clock starts
        await new Promise((next) => requestAnimationFrame(() => requestAnimationFrame(next)))
        if (dead || tl) return made.destroy()
        clearTimeout(timer)
        lens = made
        const s = lens.state
        tl = gsap.timeline({ onUpdate: lens.render, onComplete: finish })
        tl.to(s, { light: 1, duration: 0.7, ease: "power2.out" }, 0)
          .to(s, { sweep: 0.75, duration: 3.2, ease: "sine.inOut" }, 0)
          .to(s, { turn: 0, tilt: 0, duration: 1.65, ease: "power3.inOut" }, 0.35)
          .to(s, { far: 8.2, duration: 2.1, ease: "power2.inOut" }, 0)
          // focus: a long pull, then a small correction, the way a hand finds it
          .to(s, { roll: -2.1, duration: 1.25, ease: "power2.inOut" }, 1.05)
          .to(s, { roll: -1.9, duration: 0.32, ease: "power2.out" }, 2.28)
          // stop down a hair, then wide open
          .to(s, { open: 0.1, duration: 0.22, ease: "power2.out" }, 2.2)
          .call(release, null, 2.5)
          .to(s, { open: 1, duration: 0.75, ease: "power3.inOut" }, 2.45)
          .to(s, { far: 1.0, duration: 1.25, ease: "power2.in" }, 2.75)
          .to(s, { fade: 0, duration: 0.55, ease: "none" }, 3.3)
        window.__intro = import.meta.env.VITE_PREVIEW ? tl : undefined
      })
      .catch(giveUp)

    // a click, key, wheel or swipe fast-forwards instead of cutting
    const skip = () => tl?.timeScale(5)
    skipRef.current = skip
    const events = ["pointerdown", "keydown", "wheel", "touchmove"]
    events.forEach((e) => window.addEventListener(e, skip, { passive: true }))
    const stop = requestAnimationFrame(() => getLenis()?.stop())

    return () => {
      dead = true
      clearTimeout(timer)
      cancelAnimationFrame(stop)
      events.forEach((e) => window.removeEventListener(e, skip))
      tl?.kill()
      lens?.destroy()
      release()
      root.style.overflow = overflow
      history.scrollRestoration = restoration
      getLenis()?.start()
    }
  }, [playing])

  if (!playing) return null
  return (
    <div className="v2-intro">
      <div ref={hostRef} className="v2-intro__stage" />
      <button type="button" className="v2-intro__skip" onClick={() => skipRef.current()}>
        Skip intro
      </button>
    </div>
  )
}
