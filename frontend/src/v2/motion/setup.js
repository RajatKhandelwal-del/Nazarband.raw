// Shared motion setup: GSAP + ScrollTrigger, Lenis smooth scrolling and small helpers.
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import Lenis from "lenis"

gsap.registerPlugin(ScrollTrigger)
export { gsap, ScrollTrigger }

export const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
export const finePointer = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches

let lenis = null
export const getLenis = () => lenis

// Smooth scrolling for as long as a page is mounted. Returns a cleanup function.
export function startSmoothScroll() {
  if (reducedMotion()) return () => {}
  const instance = new Lenis({ lerp: 0.12, anchors: true })
  const tick = (time) => instance.raf(time * 1000)
  instance.on("scroll", ScrollTrigger.update)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)
  lenis = instance
  return () => {
    gsap.ticker.remove(tick)
    instance.destroy()
    if (lenis === instance) lenis = null
  }
}

// Runs `frame(time, dt)` on every tick, but only while `el` is on screen and the tab is visible.
export function whileVisible(el, frame) {
  let on = false
  const tick = (time, delta) => frame(time, Math.min(delta, 50) / 1000)
  const set = (next) => {
    if (next === on) return
    on = next
    if (on) gsap.ticker.add(tick)
    else gsap.ticker.remove(tick)
  }
  const io = new IntersectionObserver(([e]) => set(e.isIntersecting), { rootMargin: "80px" })
  io.observe(el)
  return () => {
    io.disconnect()
    set(false)
  }
}
