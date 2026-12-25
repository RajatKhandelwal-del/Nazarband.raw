import { useCallback, useEffect, useMemo, useState } from "react"
import { DUMMY_PHOTOS, placeholder } from "../data/dummy"
import { PLACEMENT_ROOM, chosenFor, loadLibrary, showsIn } from "../lib/photoStore"

// If Supabase hasn't answered by then, stop waiting and show placeholders.
// (supabase-js retries failed requests with backoff, which can take several seconds.)
const GIVE_UP_AFTER_MS = 2500

// Real photos from Supabase, respecting what the admin chose ("show on" frames, hidden).
// When there are none (empty bucket, no credentials, offline) we fall back to
// placeholders so the design always has something to show. `isPlaceholder` says which.
//   categorySlug: only photos in that category
//   slot: only photos the admin ticked for that frame (see PLACEMENTS in photoStore)
export function useV2Photos(categorySlug = null, slot = null) {
  const [lib, setLib] = useState({ loading: true, error: null, photos: [], categories: [] })
  const [gaveUp, setGaveUp] = useState(false)

  useEffect(() => {
    let alive = true
    loadLibrary()
      .then((data) => alive && setLib({ loading: false, error: null, ...data }))
      .catch((err) => alive && setLib({ loading: false, error: err.message, photos: [], categories: [] }))
    return () => {
      alive = false
    }
  }, [])

  useEffect(() => {
    if (!lib.loading) return
    const id = window.setTimeout(() => setGaveUp(true), GIVE_UP_AFTER_MS)
    return () => window.clearTimeout(id)
  }, [lib.loading])

  return useMemo(() => {
    const stillWaiting = lib.loading && !gaveUp
    const visible = lib.photos.filter((p) => showsIn(p, slot))
    const real = categorySlug ? visible.filter((p) => p.category?.slug === categorySlug) : visible
    // Placeholders only when the library has no photos at all; a filter that matches
    // nothing is a real answer and shouldn't be faked.
    const usePlaceholders = !stillWaiting && lib.photos.length === 0 && !categorySlug
    const list = usePlaceholders ? DUMMY_PHOTOS : real
    const featured = list.filter((p) => p.is_featured)

    // Only offer category filters that would actually show something.
    const categories = usePlaceholders ? [] : lib.categories.filter((c) => visible.some((p) => p.category?.slug === c.slug))

    return {
      photos: list,
      featured: featured.length ? featured : list,
      categories,
      loading: stillWaiting,
      error: lib.error,
      isPlaceholder: usePlaceholders,
    }
  }, [lib, gaveUp, categorySlug, slot])
}

// A "photo pool" for decorative slots (hero, banners, service pictures, team…).
// pick(i, ratio, slot) returns real photo #i when Supabase has some, otherwise a generated
// placeholder of the requested ratio. With a slot, photos ticked for that slot come first,
// and photos whose shape matches `ratio` come before the rest.
export function usePhotoPool() {
  const { photos, loading, isPlaceholder } = useV2Photos()
  const real = useMemo(() => (isPlaceholder ? [] : photos), [photos, isPlaceholder])

  const pick = useCallback(
    (i, ratio = "portrait", slot = null) => {
      if (loading) return { url: null, title: "" } // blank frame, not a flash of placeholders
      if (!real.length) {
        const p = placeholder(i, ratio)
        return { url: p.url, title: "", isPlaceholder: true }
      }
      const inSlot = slot ? real.filter((p) => showsIn(p, slot)) : real
      let pool = inSlot.length ? inSlot : real
      if (slot === "banner") {
        // wide frames need wide photos: a cropped portrait turns into a blurry close-up
        const wide = pool.filter((p) => p.width / p.height > 1.3)
        if (wide.length) pool = wide
      }
      const wanted = ratio === "landscape" ? "landscape" : ratio === "square" ? "square" : "portrait"
      const picked = slot ? pool.filter((p) => chosenFor(p, slot)) : [] // the admin's choices always lead
      const rest = pool.filter((p) => !picked.includes(p))
      const ordered = [
        ...picked,
        ...rest.filter((p) => !p.orientation || p.orientation === wanted),
        ...rest.filter((p) => p.orientation && p.orientation !== wanted),
      ]
      const p = ordered[((i % ordered.length) + ordered.length) % ordered.length]
      return p
    },
    [real, loading]
  )

  // Hero: photos the admin chose for the slideshow. If nobody has chosen yet, lead with the work
  // that only this studio does (light painting, shutter drag), then fill up with landscapes.
  const hero = useMemo(() => {
    const chosen = real.filter((p) => chosenFor(p, "hero"))
    if (chosen.length) return chosen.slice(0, PLACEMENT_ROOM.hero)
    const titled = (re) => real.filter((p) => !p.hidden && re.test(p.title ?? ""))
    const light = titled(/light\s*paint/i).reverse()
    const shutter = titled(/shutter\s*drag/i).reverse()
    const lead = Array.from({ length: Math.max(light.length, shutter.length) }, (_, i) => [light[i], shutter[i]]).flat().filter(Boolean)
    if (lead.length < 2) return null
    const rest = real.filter((p) => !p.hidden && !lead.includes(p) && p.width / p.height > 1.3)
    return [...lead, ...rest].slice(0, 5)
  }, [real])

  // n photos spread evenly over the library, so a row shows its range and not one shoot
  const spread = useCallback(
    (n, slot) => {
      const inSlot = real.filter((p) => showsIn(p, slot))
      const curated = [...inSlot.filter((p) => chosenFor(p, slot)), ...inSlot.filter((p) => p.is_featured && !chosenFor(p, slot))].slice(0, PLACEMENT_ROOM[slot])
      const others = inSlot.filter((p) => !curated.includes(p))
      const gap = Math.max(0, n - curated.length)
      if (curated.length >= 4) return curated
      if (others.length <= gap) return [...curated, ...others]
      return [...curated, ...Array.from({ length: gap }, (_, i) => others[Math.floor(((i + 0.5) * others.length) / gap)])]
    },
    [real]
  )

  // n photos for a home page spot: chosen ones first, then starred, then the rest starting at `offset`
  // so neighbouring sections don't open with the same picture. Null while there are no real photos.
  const lineup = useCallback(
    (n, slot, offset = 0) => {
      const inSlot = real.filter((p) => showsIn(p, slot))
      if (!inSlot.length) return null
      const chosen = inSlot.filter((p) => chosenFor(p, slot))
      const starred = inSlot.filter((p) => p.is_featured && !chosen.includes(p))
      const rest = inSlot.filter((p) => !chosen.includes(p) && !p.is_featured)
      const at = rest.length ? offset % rest.length : 0
      return [...chosen, ...starred, ...rest.slice(at), ...rest.slice(0, at)].slice(0, n)
    },
    [real]
  )

  const byFile = useCallback((id) => real.find((p) => !p.hidden && p.fileId === id), [real])

  return { pick, real, loading, hero, spread, lineup, byFile }
}
