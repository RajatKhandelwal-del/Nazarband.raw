import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import Photo from "./Photo"
import Lightbox from "./Lightbox"

const GAP = 10
// How much of a row a photo takes compared with a medium one. Large photos get a row to themselves.
const WEIGHT = { small: 0.8, medium: 1 }
const FALLBACK_RATIO = { portrait: 0.75, landscape: 1.5, square: 1 }

function targetHeight(width) {
  if (width > 1000) return 320
  if (width > 640) return 250
  return 170
}

// Packs photos into rows that always reach the full width (like a printed contact sheet).
function buildRows(items, width) {
  const target = targetHeight(width)
  const rows = []
  let row = []
  let sum = 0

  // mode "full": stretch to the full width; "last": keep target height; "cap": stretch, but never taller
  // than 1.4x the target (a lone photo before a Large one shouldn't balloon).
  const flush = (mode) => {
    if (!row.length) return
    const natural = (width - GAP * (row.length - 1)) / sum
    const height = mode === "full" ? natural : mode === "cap" ? Math.min(natural, target * 1.4) : Math.min(natural, target)
    rows.push({ items: row, height })
    row = []
    sum = 0
  }

  for (const item of items) {
    if (item.size === "large") {
      flush("cap")
      // a Large photo gets a row to itself, centred and uncropped
      const height = Math.min(width / item.ratio, width > 1000 ? 680 : 460)
      rows.push({ items: [{ ...item, weight: item.ratio }], height, single: true })
      continue
    }
    const w = item.ratio * (WEIGHT[item.size] ?? 1)
    row.push({ ...item, weight: w })
    sum += w
    if ((width - GAP * (row.length - 1)) / sum <= target) flush("full")
  }
  flush("last")
  return rows
}

// Gallery of tiles with a lightbox. Photo "size" (small / medium / large) changes how much
// room a photo gets. Works with real Supabase photos and generated placeholders.
export default function MasonryGallery({ photos }) {
  const [open, setOpen] = useState(null)
  const [width, setWidth] = useState(0)
  const [measured, setMeasured] = useState({}) // natural ratios for photos saved without dimensions
  const listRef = useRef(null)
  const close = useCallback(() => setOpen(null), [])

  useEffect(() => {
    const el = listRef.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const rows = useMemo(() => {
    if (!width) return []
    const items = photos.map((p, index) => ({
      photo: p,
      index,
      size: p.size ?? "medium",
      ratio:
        p.width && p.height
          ? p.width / p.height
          : (measured[p.id] ?? FALLBACK_RATIO[p.orientation] ?? 1.33),
    }))
    return buildRows(items, width)
  }, [photos, width, measured])

  const onLoad = (photo) => (e) => {
    if (photo.width && photo.height) return
    const { naturalWidth: w, naturalHeight: h } = e.currentTarget
    if (w && h) setMeasured((m) => (m[photo.id] === w / h ? m : { ...m, [photo.id]: w / h }))
  }

  return (
    <>
      <ul className="v2-jgallery" ref={listRef}>
        {rows.map((row, r) => (
          <li key={r} className={`v2-jrow ${row.single ? "is-single" : ""}`} style={{ height: row.height }}>
            <ul>
              {row.items.map((it) => {
                const tileWidth = it.weight * row.height
                return (
                  <li key={it.photo.id} className="v2-jtile" data-expose style={{ width: tileWidth, flex: "0 0 auto" }}>
                    <button
                      type="button"
                      className="v2-masonry__btn"
                      data-lb={it.index}
                      onClick={() => setOpen(it.index)}
                      aria-label={`View ${it.photo.title || "photo"} larger`}
                    >
                      <Photo
                        photo={it.photo}
                        alt={it.photo.title || "Photograph"}
                        sizes={`${Math.ceil(tileWidth)}px`}
                        onLoad={onLoad(it.photo)}
                      />
                      <span className="v2-masonry__caption">{it.photo.title || "Untitled"}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </li>
        ))}
      </ul>

      {open !== null && <Lightbox photos={photos} index={open} onClose={close} onChange={setOpen} origins={listRef} />}
    </>
  )
}
