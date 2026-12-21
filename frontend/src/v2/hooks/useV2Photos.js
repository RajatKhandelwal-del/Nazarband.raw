import { useCallback, useEffect, useMemo, useState } from "react"
import { DUMMY_PHOTOS, placeholder } from "../data/dummy"
import { loadLibrary, showsIn } from "../lib/photoStore"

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
      if (!real.length) {
        const p = placeholder(i, ratio)
        return { url: p.url, title: "" }
      }
      const inSlot = slot ? real.filter((p) => showsIn(p, slot)) : real
      const pool = inSlot.length ? inSlot : real
      const wanted = ratio === "landscape" ? "landscape" : ratio === "square" ? "square" : "portrait"
      const ordered = [
        ...pool.filter((p) => !p.orientation || p.orientation === wanted),
        ...pool.filter((p) => p.orientation && p.orientation !== wanted),
      ]
      const p = ordered[((i % ordered.length) + ordered.length) % ordered.length]
      return { url: p.url, title: p.title }
    },
    [real]
  )

  return { pick, real, loading }
}
