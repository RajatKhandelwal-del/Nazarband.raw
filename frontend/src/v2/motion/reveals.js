// One observer for the quiet, page-wide reveals: headings uncover word by word, photos open
// like an exposure, service icons draw themselves. State lives in data-in so React never wipes it.
// Everything is visible by default; the hidden start state only applies under .v2--motion.
import { finePointer, reducedMotion } from "./setup"

const TARGETS = ".v2-title, [data-expose], .v2-card, .v2-counter"

export function startReveals(root) {
  if (reducedMotion()) return () => {}
  root.classList.add("v2--motion")

  const io = new IntersectionObserver(
    (entries) => {
      // things that arrive together open left to right, with shrinking gaps
      const seen = entries.filter((e) => e.isIntersecting)
      seen.sort((a, b) => a.boundingClientRect.left - b.boundingClientRect.left)
      seen.forEach((e, i) => {
        e.target.style.setProperty("--wait", `${Math.round(90 * Math.sqrt(i) * 1.2)}ms`)
        e.target.dataset.in = ""
        io.unobserve(e.target)
      })
    },
    { threshold: 0.18, rootMargin: "0px 0px -6% 0px" }
  )

  const watched = new WeakSet()
  const scan = () => {
    root.querySelectorAll(TARGETS).forEach((el) => {
      if (watched.has(el)) return
      watched.add(el)
      el.querySelectorAll("svg.v2-draw :is(path, circle, rect, line, ellipse, polyline)").forEach((s) => s.setAttribute("pathLength", "1"))
      io.observe(el)
    })
  }
  scan()
  const mo = new MutationObserver(scan) // photos and gallery rows arrive after the library loads
  mo.observe(root, { childList: true, subtree: true })

  // A light that follows the pointer along card edges.
  const onMove = (e) => {
    const card = e.target.closest?.(".v2-card, .v2-counter, .v2-plan")
    if (!card) return
    const r = card.getBoundingClientRect()
    card.style.setProperty("--mx", `${e.clientX - r.left}px`)
    card.style.setProperty("--my", `${e.clientY - r.top}px`)
  }
  if (finePointer()) root.addEventListener("pointermove", onMove, { passive: true })

  return () => {
    io.disconnect()
    mo.disconnect()
    root.removeEventListener("pointermove", onMove)
  }
}
