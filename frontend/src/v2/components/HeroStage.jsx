import { useEffect, useRef, useState } from "react"
import { Mesh, Program, Triangle } from "ogl"
import Photo from "./Photo"
import { SHADER_LIB, createStage, loadTexture } from "../motion/gl"
import { createRibbon } from "../motion/lightRibbon"
import { gsap, reducedMotion, whileVisible } from "../motion/setup"

const HOLD = 5.2 // seconds between slides

const vertex = /* glsl */ `#version 300 es
in vec2 uv; in vec2 position; out vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position, 0.0, 1.0); }`

// Shutter drag between slides: the outgoing photo smears along the pan while the next one is still
// moving, then the "flash" fires and freezes it sharp, the way the shoot itself is lit.
const fragment = /* glsl */ `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D tA, tB;
uniform vec2 uBox, uSizeA, uSizeB, uFocusA, uFocusB;
uniform float uP, uDir, uZoomA, uZoomB;
out vec4 o;
${SHADER_LIB}
void main() {
  vec2 a = coverUv(vUv, uBox, uSizeA, uFocusA, uZoomA);
  if (uP <= 0.0) { o = vec4(texture(tA, a).rgb, 1.0); return; }
  vec2 b = coverUv(vUv, uBox, uSizeB, uFocusB, uZoomB);
  float leave = uP * uP;
  float arrive = pow(1.0 - uP, 2.2);
  vec3 ca = drag(tA, a + vec2(uDir * leave * 0.10, 0.0), vec2(uDir * leave * 0.62, leave * 0.03), 30.0);
  vec3 cb = drag(tB, b - vec2(uDir * arrive * 0.12, 0.0), vec2(-uDir * arrive * 0.62, arrive * 0.03), 30.0);
  // bright parts of either frame burn through first
  float m = smoothstep(0.30, 0.72, uP + (luma(cb) - luma(ca)) * 0.18);
  vec3 c = mix(ca, cb, m);
  c += c * 0.45 * exp(-pow((uP - 0.66) * 9.0, 2.0));
  o = vec4(c, 1.0);
}`

const glFocus = (p) => [(p.focus?.[0] ?? 50) / 100, 1 - (p.focus?.[1] ?? 50) / 100]

// One flourish of the light tube across the frame; `seed` varies the shape.
function flourish(u, w, h, seed) {
  const back = seed % 2 ? 1 - u : u
  const loops = 2 + (seed % 3) * 0.5
  return {
    x: (-0.14 + 1.28 * back) * w + Math.sin(u * Math.PI * 2 * loops) * w * 0.12,
    y: h * (0.42 + 0.07 * Math.sin(seed)) + Math.cos(u * Math.PI * 2 * loops + seed) * h * 0.2,
    angle: 1.1 + Math.sin(u * Math.PI * 2 + seed) * 0.9,
  }
}

export default function HeroStage({ slides }) {
  const hostRef = useRef(null)
  const [live, setLive] = useState(false)
  const key = slides.map((s) => s.url).join("|")

  useEffect(() => {
    const host = hostRef.current
    const photos = slides.filter((s) => s.url && !s.isPlaceholder)
    if (!host || !photos.length || reducedMotion()) return
    const stage = createStage(host)
    if (!stage) return

    let dead = false
    const cleanups = []
    const { gl, renderer, size } = stage
    const small = size.w < 700
    const urlFor = (p) => (small ? (p.medium ?? p.url) : p.url)
    const cache = new Map()
    const load = (i) => {
      const p = photos[i % photos.length]
      if (!cache.has(p.url)) cache.set(p.url, loadTexture(gl, urlFor(p)))
      return cache.get(p.url)
    }

    const start = async () => {
      const first = await load(0)
      if (dead) return
      const u = {
        tA: { value: first.texture }, tB: { value: first.texture },
        uBox: { value: [1, 1] },
        uSizeA: { value: first.size }, uSizeB: { value: first.size },
        uFocusA: { value: glFocus(photos[0]) }, uFocusB: { value: glFocus(photos[0]) },
        uP: { value: 0 }, uDir: { value: 1 }, uZoomA: { value: 1 }, uZoomB: { value: 1 },
      }
      const frame = new Mesh(gl, { geometry: new Triangle(gl), program: new Program(gl, { vertex, fragment, uniforms: u, depthTest: false }) })
      const auto = createRibbon(gl)
      const hand = createRibbon(gl)
      auto.setColours(photos[0].glow)
      hand.setColours(photos[0].glow)

      let index = 0
      let clock = 0
      let sinceSlide = 0
      let busy = false
      let stroke = { seed: 0, u: 0, wait: 0.5 }
      let pointer = null
      let lastHand = -10

      const advance = async () => {
        busy = true
        const nextIndex = (index + 1) % photos.length
        let next
        try {
          next = await load(nextIndex)
        } catch {
          sinceSlide = 0
          index = nextIndex
          busy = false
          return
        }
        if (dead) return
        const p = photos[nextIndex]
        u.tB.value = next.texture
        u.uSizeB.value = next.size
        u.uFocusB.value = glFocus(p)
        u.uZoomB.value = 1
        u.uDir.value *= -1
        auto.lift()
        auto.setColours(p.glow)
        hand.setColours(p.glow)
        if (clock - lastHand > 2) stroke = { seed: stroke.seed + 1, u: 0, wait: 0.35 }
        const tween = gsap.fromTo(u.uP, { value: 0 }, {
          value: 1, duration: 1.5, ease: "power2.inOut",
          onComplete() {
            u.tA.value = next.texture
            u.uSizeA.value = next.size
            u.uFocusA.value = u.uFocusB.value
            u.uZoomA.value = u.uZoomB.value
            u.uP.value = 0
            index = nextIndex
            sinceSlide = 0
            busy = false
            load(index + 1).catch(() => {})
          },
        })
        cleanups.push(() => tween.kill())
      }
      load(1).catch(() => {})

      const tube = () => Math.min(size.w, size.h) * (small ? 0.3 : 0.24)
      let drawn = false
      const tick = (_, dt) => {
        const held = "intro" in document.documentElement.dataset // the lens intro is still closed
        if (held && drawn) return // nobody can see it: leave the GPU to the lens
        drawn = true
        clock += dt
        if (!busy && !held) sinceSlide += dt
        u.uBox.value = [size.w, size.h]
        u.uZoomA.value += dt * 0.0075
        if (busy) u.uZoomB.value += dt * 0.0075
        if (!busy && photos.length > 1 && sinceSlide > HOLD) advance()

        // the tube paints on its own on load and with every new slide (this is all touch screens get)
        if (held) stroke.wait = 0.9
        else if (stroke.wait > 0) stroke.wait -= dt
        else if (stroke.u < 1) {
          for (let k = 0; k < 3; k++) {
            stroke.u += dt / 3 / 2.3
            const f = flourish(Math.min(1, stroke.u), size.w, size.h, stroke.seed)
            auto.add(f.x, f.y, clock - (dt * (2 - k)) / 3, f.angle, tube())
          }
        }
        // ...and follows the pointer, eased so quick flicks still draw curves
        if (pointer) {
          const steps = 3
          for (let k = 0; k < steps; k++) {
            const ease = 1 - Math.exp((-dt * 11) / steps)
            pointer.x += (pointer.tx - pointer.x) * ease
            pointer.y += (pointer.ty - pointer.y) * ease
            if (Math.hypot(pointer.tx - pointer.x, pointer.ty - pointer.y) > 1.5) {
              hand.add(pointer.x, pointer.y, clock - (dt * (steps - 1 - k)) / steps, 1.0 + Math.sin(clock * 1.3) * 0.75, tube() * 0.8)
              lastHand = clock
            }
          }
        }
        const face = u.uP.value > 0.5 ? u.uFocusB.value : u.uFocusA.value
        for (const r of [auto, hand]) r.setFace(face, gl.canvas.width, gl.canvas.height)
        auto.update(clock, size.w, size.h)
        hand.update(clock, size.w, size.h)
        renderer.autoClear = true
        renderer.render({ scene: frame })
        renderer.autoClear = false
        if (auto.mesh.visible) renderer.render({ scene: auto.mesh })
        if (hand.mesh.visible) renderer.render({ scene: hand.mesh })
      }

      const section = host.closest("section") ?? host
      const move = (e) => {
        if (e.pointerType === "touch") return
        const r = host.getBoundingClientRect()
        const x = e.clientX - r.left
        const y = e.clientY - r.top
        if (!pointer) {
          hand.lift()
          pointer = { x, y, tx: x, ty: y }
        } else Object.assign(pointer, { tx: x, ty: y })
      }
      const leave = () => {
        pointer = null
        hand.lift()
      }
      section.addEventListener("pointermove", move, { passive: true })
      section.addEventListener("pointerleave", leave)
      cleanups.push(() => {
        section.removeEventListener("pointermove", move)
        section.removeEventListener("pointerleave", leave)
      })
      tick(0, 0)
      cleanups.push(whileVisible(host, tick))
      setLive(true)
    }
    start().catch(() => {}) // the plain photo underneath stays up

    return () => {
      dead = true
      cleanups.forEach((fn) => fn())
      stage.destroy()
      setLive(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `key` stands for slides
  }, [key])

  return (
    <div className={`v2-hero__slides ${live ? "is-live" : ""}`} aria-hidden="true">
      <Photo photo={slides[0]} alt="" sizes="100vw" eager fetchPriority="high" className="v2-hero__still" />
      <div ref={hostRef} className="v2-hero__gl" />
    </div>
  )
}
