import { useCallback, useEffect, useRef, useState } from "react"
import { Geometry, Mesh, Program } from "ogl"
import Lightbox from "./Lightbox"
import Photo from "./Photo"
import { SHADER_LIB, createStage, loadTexture } from "../motion/gl"
import { ScrollTrigger, gsap, reducedMotion, whileVisible } from "../motion/setup"

const vertex = /* glsl */ `#version 300 es
in vec2 position; uniform vec4 uRect; out vec2 vUv;
void main() { vUv = position; gl_Position = vec4(uRect.xy + position * uRect.zw, 0.0, 1.0); }`

// Panning: track the subject and it stays sharp while the world behind it turns to streaks.
// The smear grows with scroll speed and with distance from the photo's focal point.
const fragment = /* glsl */ `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D tMap;
uniform vec2 uBox, uSize, uFocus;
uniform float uSpeed, uShift;
out vec4 o;
${SHADER_LIB}
void main() {
  vec2 uv = coverUv(vUv, uBox, uSize, uFocus, 1.08);
  uv.x += uShift;
  vec2 d = (uv - uFocus) * vec2(uSize.x / uSize.y, 0.75);
  float away = smoothstep(0.10, 0.55, length(d));
  float s = uSpeed * (0.12 + 0.88 * away);
  vec3 c = abs(s) < 0.002 ? texture(tMap, uv).rgb : drag(tMap, uv - vec2(s * 0.5, 0.0), vec2(s, 0.0), 22.0);
  o = vec4(c, 1.0);
}`

// A sideways run of photos. On desktop the section pins and vertical scroll pans it; on touch
// screens and with reduced motion it is an ordinary swipeable row.
export default function PanStrip({ photos }) {
  const sectionRef = useRef(null)
  const stageRef = useRef(null)
  const trackRef = useRef(null)
  const glRef = useRef(null)
  const [live, setLive] = useState(false)
  const [open, setOpen] = useState(null)
  const close = useCallback(() => setOpen(null), [])
  const key = photos.map((p) => p.url).join("|")

  // vertical scroll → horizontal pan
  useEffect(() => {
    const mm = gsap.matchMedia()
    mm.add("(min-width: 1025px) and (hover: hover) and (prefers-reduced-motion: no-preference)", () => {
      const section = sectionRef.current
      const track = trackRef.current
      const room = () => Math.max(0, track.scrollWidth - window.innerWidth)
      section.dataset.pinned = "" // data attribute: React rewrites className
      const size = () => section.style.setProperty("--room", `${room()}px`)
      size()
      ScrollTrigger.addEventListener("refreshInit", size)
      gsap.to(track, {
        x: () => -room(), ease: "none",
        scrollTrigger: { trigger: section, start: "top top", end: "bottom bottom", scrub: true, invalidateOnRefresh: true },
      })
      return () => {
        ScrollTrigger.removeEventListener("refreshInit", size)
        delete section.dataset.pinned
      }
    })
    return () => mm.revert()
  }, [key])

  useEffect(() => {
    if (reducedMotion() || photos.some((p) => !p.url || p.isPlaceholder)) return
    const stage = createStage(glRef.current, { alpha: true })
    if (!stage) return
    let dead = false
    let stop = () => {}
    const { gl, renderer, size } = stage
    const frames = [...trackRef.current.querySelectorAll(".v2-pan__frame")]
    const quad = new Geometry(gl, { position: { size: 2, data: new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]) }, index: { data: new Uint16Array([0, 1, 2, 2, 1, 3]) } })

    Promise.all(photos.map((p) => loadTexture(gl, p.medium ?? p.url)))
      .then((loaded) => {
        if (dead) return
        const items = loaded.map(({ texture, size: s }, i) => {
          const f = photos[i].focus ?? [50, 50]
          const uniforms = {
            tMap: { value: texture }, uRect: { value: [0, 0, 0, 0] }, uBox: { value: [1, 1] }, uSize: { value: s },
            uFocus: { value: [f[0] / 100, 1 - f[1] / 100] }, uSpeed: { value: 0 }, uShift: { value: 0 },
          }
          return { uniforms, mesh: new Mesh(gl, { geometry: quad, program: new Program(gl, { vertex, fragment, uniforms, depthTest: false, cullFace: false }), frustumCulled: false }) }
        })
        let lastX = null
        let speed = 0
        const tick = (_, dt) => {
          const host = glRef.current.getBoundingClientRect()
          const rects = frames.map((el) => el.getBoundingClientRect())
          const x = rects[0].left
          const v = lastX === null || !dt ? 0 : (x - lastX) / dt
          lastX = x
          speed += (v - speed) * (1 - Math.exp(-dt * 9))
          renderer.autoClear = true
          let first = true
          rects.forEach((r, i) => {
            const left = r.left - host.left
            if (left > size.w || left + r.width < 0) return
            const { uniforms, mesh } = items[i]
            uniforms.uRect.value = [(left / size.w) * 2 - 1, 1 - ((r.bottom - host.top) / size.h) * 2, (r.width / size.w) * 2, (r.height / size.h) * 2]
            uniforms.uBox.value = [r.width, r.height]
            uniforms.uSpeed.value = Math.max(-0.42, Math.min(0.42, (speed / r.width) * 0.11))
            uniforms.uShift.value = ((left + r.width / 2) / size.w - 0.5) * -0.05
            renderer.render({ scene: mesh, clear: first })
            first = false
            renderer.autoClear = false
          })
        }
        tick(0, 0)
        stop = whileVisible(stageRef.current, tick)
        setLive(true)
      })
      .catch(() => {}) // the ordinary images stay visible

    return () => {
      dead = true
      stop()
      stage.destroy()
      setLive(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `key` stands for photos
  }, [key])

  return (
    <section ref={sectionRef} className={`v2-pan ${live ? "is-live" : ""}`} aria-label="Selected photographs">
      <div ref={stageRef} className="v2-pan__stage">
        <div ref={glRef} className="v2-pan__gl" />
        <div className="v2-pan__scroller">
          <ul ref={trackRef} className="v2-pan__track">
            {photos.map((p, i) => (
              <li key={i} style={{ "--ratio": Math.max(0.62, Math.min(1.5, p.width && p.height ? p.width / p.height : 0.7)) }}>
                <button type="button" className="v2-pan__frame" data-lb={i} onClick={() => setOpen(i)} aria-label={`View ${p.title || "photo"} larger`}>
                  <Photo photo={p} sizes="(max-width: 1024px) 80vw, 60vw" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
      {open !== null && <Lightbox photos={photos} index={open} onClose={close} onChange={setOpen} origins={trackRef} />}
    </section>
  )
}
