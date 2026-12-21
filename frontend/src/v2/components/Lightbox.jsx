import { useEffect, useRef } from "react"
import { X, ChevronLeft, ChevronRight } from "lucide-react"

export default function Lightbox({ photos, index, onClose, onChange }) {
  const closeRef = useRef(null)
  const photo = photos[index]
  const count = photos.length

  useEffect(() => {
    const previouslyFocused = document.activeElement
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    closeRef.current?.focus()

    const onKey = (e) => {
      if (e.key === "Escape") onClose()
      else if (e.key === "ArrowRight") onChange((index + 1) % count)
      else if (e.key === "ArrowLeft") onChange((index - 1 + count) % count)
    }
    window.addEventListener("keydown", onKey)

    return () => {
      window.removeEventListener("keydown", onKey)
      document.body.style.overflow = prevOverflow
      previouslyFocused?.focus?.()
    }
  }, [index, count, onClose, onChange])

  if (!photo) return null

  return (
    <div
      className="v2-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label="Photo viewer"
      onClick={onClose}
    >
      <button
        ref={closeRef}
        type="button"
        className="v2-lightbox__btn v2-lightbox__close"
        onClick={onClose}
        aria-label="Close viewer"
      >
        <X size={22} />
      </button>

      {count > 1 && (
        <>
          <button
            type="button"
            className="v2-lightbox__btn v2-lightbox__prev"
            onClick={(e) => {
              e.stopPropagation()
              onChange((index - 1 + count) % count)
            }}
            aria-label="Previous photo"
          >
            <ChevronLeft size={28} />
          </button>
          <button
            type="button"
            className="v2-lightbox__btn v2-lightbox__next"
            onClick={(e) => {
              e.stopPropagation()
              onChange((index + 1) % count)
            }}
            aria-label="Next photo"
          >
            <ChevronRight size={28} />
          </button>
        </>
      )}

      <figure className="v2-lightbox__figure" onClick={(e) => e.stopPropagation()}>
        <img src={photo.url} alt={photo.title || "Photograph"} />
        <figcaption>
          {photo.title || "Untitled"}
          <span>
            {index + 1} / {count}
          </span>
        </figcaption>
      </figure>
    </div>
  )
}
