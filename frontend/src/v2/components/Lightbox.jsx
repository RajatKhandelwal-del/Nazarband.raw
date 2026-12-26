import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { X, ChevronLeft, ChevronRight } from "lucide-react"
import { gsap, getLenis, reducedMotion } from "../motion/setup"

// What the animations touch. Not "all": React owns the photo's width and height.
const MOVED = "transform,clipPath,opacity,filter"

// Largest box with the photo's proportions that fits the screen.
function fitBox(ratio) {
  const maxW = Math.min(window.innerWidth * 0.9, 1280)
  const maxH = window.innerHeight * 0.78
  const w = Math.min(maxW, maxH * ratio)
  return { width: Math.round(w), height: Math.round(w / ratio) }
}

// Transform + clip that make the full photo sit exactly on top of its cropped thumbnail.
function matchThumb(thumb, box, focus = [50, 50]) {
  const s = Math.max(thumb.width / box.width, thumb.height / box.height)
  const cx = ((box.width * s - thumb.width) * focus[0]) / 100
  const cy = ((box.height * s - thumb.height) * focus[1]) / 100
  const inset = [cy / s, box.width - (cx + thumb.width) / s, box.height - (cy + thumb.height) / s, cx / s]
  return {
    x: thumb.left - cx - box.left,
    y: thumb.top - cy - box.top,
    scale: s,
    clipPath: `inset(${inset.map((n) => `${Math.max(0, n)}px`).join(" ")})`,
  }
}

// Full-screen viewer. The photo grows out of the thumbnail that was clicked and returns to it.
//   origins: ref to an element whose [data-lb="index"] children are the thumbnails
export default function Lightbox({ photos, index, onClose, onChange, origins }) {
  const rootRef = useRef(null)
  const closeRef = useRef(null)
  const imgRef = useRef(null)
  const closing = useRef(false)
  const moved = useRef(0) // -1 / 1 when an arrow button was clicked, 0 for keyboard (instant)
  const photo = photos[index]
  const count = photos.length
  const [measured, setMeasured] = useState({})
  const ratio = photo?.width && photo?.height ? photo.width / photo.height : (measured[photo?.url] ?? 1.5)
  const [, resize] = useState(0)
  const box = fitBox(ratio)

  const thumbEl = useCallback((i) => (origins ? origins.current?.querySelector(`[data-lb="${i}"]`) : null), [origins])

  const flight = useCallback(() => {
    const el = thumbEl(index)
    const r = el?.getBoundingClientRect()
    if (!r?.width || r.right < 0 || r.left > window.innerWidth || r.bottom < 0 || r.top > window.innerHeight) return null
    return matchThumb(r, imgRef.current.getBoundingClientRect(), photo.focus)
  }, [thumbEl, index, photo])

  // open: once, from the thumbnail
  useLayoutEffect(() => {
    if (reducedMotion()) return
    const ctx = gsap.context(() => {
      const from = flight()
      gsap.fromTo(".v2-lightbox__shade", { opacity: 0 }, { opacity: 1, duration: 0.35, ease: "power2.out" })
      gsap.fromTo(".v2-lightbox__ui", { opacity: 0 }, { opacity: 1, duration: 0.25, delay: 0.25 })
      if (from) gsap.fromTo(imgRef.current, { ...from, transformOrigin: "0 0" }, { x: 0, y: 0, scale: 1, clipPath: "inset(0px 0px 0px 0px)", duration: 0.6, ease: "expo.out", clearProps: MOVED })
      else gsap.fromTo(imgRef.current, { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.3, ease: "power2.out", clearProps: MOVED })
    }, rootRef)
    return () => ctx.revert()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- entrance only
  }, [])

  const close = useCallback(() => {
    if (closing.current) return
    closing.current = true
    if (reducedMotion()) return onClose()
    const img = imgRef.current
    gsap.killTweensOf(img)
    gsap.set(img, { clearProps: MOVED })
    const to = flight()
    gsap.to(rootRef.current.querySelectorAll(".v2-lightbox__ui"), { opacity: 0, duration: 0.12 })
    gsap.to(rootRef.current.querySelector(".v2-lightbox__shade"), { opacity: 0, duration: 0.36, ease: "power2.inOut" })
    if (to) gsap.fromTo(img, { clipPath: "inset(0px 0px 0px 0px)", transformOrigin: "0 0" }, { ...to, duration: 0.42, ease: "power3.inOut", onComplete: onClose })
    else gsap.to(img, { opacity: 0, scale: 0.96, duration: 0.22, onComplete: onClose })
  }, [flight, onClose])

  // arrow clicks slide in the direction of travel; keyboard steps are instant
  useLayoutEffect(() => {
    const d = moved.current
    moved.current = 0
    if (!d || reducedMotion()) return
    const t = gsap.fromTo(imgRef.current, { x: d * 90, opacity: 0, filter: "blur(10px)" }, { x: 0, opacity: 1, filter: "blur(0px)", duration: 0.34, ease: "power3.out", clearProps: MOVED })
    return () => t.kill()
  }, [index])

  const step = useCallback((d, animate) => {
    if (closing.current) return
    moved.current = animate ? d : 0
    onChange((index + d + count) % count)
  }, [index, count, onChange])

  useEffect(() => {
    const previouslyFocused = document.activeElement
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    getLenis()?.stop()
    closeRef.current?.focus()
    const onResize = () => resize((n) => n + 1)
    window.addEventListener("resize", onResize)
    return () => {
      window.removeEventListener("resize", onResize)
      document.body.style.overflow = prevOverflow
      getLenis()?.start()
      previouslyFocused?.focus?.({ preventScroll: true })
    }
  }, [])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") close()
      else if (e.key === "ArrowRight") step(1)
      else if (e.key === "ArrowLeft") step(-1)
      else if (e.key === "Tab") {
        // keep focus inside the viewer
        const buttons = [...rootRef.current.querySelectorAll("button")]
        const at = buttons.indexOf(document.activeElement)
        e.preventDefault()
        buttons[(at + (e.shiftKey ? -1 : 1) + buttons.length) % buttons.length]?.focus()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [close, step])

  if (!photo) return null
  const preview = thumbEl(index)?.querySelector("img")?.currentSrc

  return createPortal(
    <div className="v2 v2-lightbox" ref={rootRef} role="dialog" aria-modal="true" aria-label="Photo viewer" onClick={close} data-lenis-prevent>
      <div className="v2-lightbox__shade" />
      <button ref={closeRef} type="button" className="v2-lightbox__btn v2-lightbox__close v2-lightbox__ui" onClick={close} aria-label="Close viewer">
        <X size={22} />
      </button>

      {count > 1 && (
        <>
          <button type="button" className="v2-lightbox__btn v2-lightbox__prev v2-lightbox__ui" onClick={(e) => { e.stopPropagation(); step(-1, true) }} aria-label="Previous photo">
            <ChevronLeft size={28} />
          </button>
          <button type="button" className="v2-lightbox__btn v2-lightbox__next v2-lightbox__ui" onClick={(e) => { e.stopPropagation(); step(1, true) }} aria-label="Next photo">
            <ChevronRight size={28} />
          </button>
        </>
      )}

      <figure className="v2-lightbox__figure" onClick={(e) => e.stopPropagation()}>
        <img
          key={photo.url}
          ref={imgRef}
          src={photo.url}
          alt={photo.title || "Photograph"}
          style={{ ...box, backgroundImage: preview ? `url("${preview}")` : undefined }}
          onLoad={(e) => {
            const { naturalWidth: w, naturalHeight: h } = e.currentTarget
            if (!photo.width && w && h) setMeasured((m) => ({ ...m, [photo.url]: w / h }))
          }}
        />
        <figcaption className="v2-lightbox__ui">
          {photo.title || "Untitled"}
          <span>
            {index + 1} / {count}
          </span>
        </figcaption>
      </figure>
    </div>,
    document.body
  )
}
