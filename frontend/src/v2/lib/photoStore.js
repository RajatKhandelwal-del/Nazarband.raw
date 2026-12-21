import { supabase } from "@/lib/supabase"

// ───────── what the admin can choose, and what the site understands ─────────

// Places a photo can appear. `ratio` is the shape of that frame on the site
// (null = the photo's own shape); `w` is the frame width shown in the admin picker.
export const PLACEMENTS = [
  { id: "hero", label: "Home slideshow", ratio: "16 / 9", w: 150, best: "landscape", help: "The big photo behind “Memories in a snap”" },
  { id: "strip", label: "Home thumbnails", ratio: "1 / 1", w: 92, best: "square", help: "The row of small squares under the slideshow" },
  { id: "featured", label: "Home stacked photos", ratio: "1 / 1", w: 92, best: "square", help: "The pile of photos beside “Capturing the moments”" },
  { id: "grid", label: "Home photo row", ratio: "9 / 16", w: 66, best: "portrait", help: "The six tall photos near the middle of the home page" },
  { id: "gallery", label: "Gallery page", ratio: null, w: 100, best: null, help: "The full gallery, filtered by category" },
  { id: "banner", label: "Page banners", ratio: "21 / 9", w: 150, best: "landscape", help: "Headers and backgrounds on the inner pages" },
]
export const PLACEMENT_IDS = PLACEMENTS.map((p) => p.id)

export const SIZES = [
  { id: "small", label: "Small", help: "Narrower tile in the gallery" },
  { id: "medium", label: "Medium", help: "Standard tile" },
  { id: "large", label: "Large", help: "Full-width row in the gallery" },
]

export const ORIENTATIONS = [
  { id: "portrait", label: "Portrait" },
  { id: "landscape", label: "Landscape" },
  { id: "square", label: "Square" },
]

export function orientationOf(width, height) {
  const r = width / height
  if (r > 1.08) return "landscape"
  if (r < 0.92) return "portrait"
  return "square"
}

// Sensible starting choices so a new photo lands in the frames that suit its shape.
export function recommendedPlacements(orientation) {
  const base = ["gallery"]
  return [...base, ...PLACEMENTS.filter((p) => p.best === orientation).map((p) => p.id)]
}

// ───────── reading from Supabase ─────────

export function publicUrl(storagePath) {
  if (!storagePath) return null
  return supabase.storage.from("Photos").getPublicUrl(storagePath).data?.publicUrl ?? null
}

// `placements` null/missing → shows everywhere (how photos from before this feature behave).
// `placements` [] → hidden from the site.
export function normalizePhoto(p) {
  const placements = Array.isArray(p.placements) ? p.placements : null
  return {
    ...p,
    url: publicUrl(p.storage_path),
    orientation: p.orientation ?? null,
    size: p.display_size ?? "medium",
    placements,
    hidden: placements !== null && placements.length === 0,
  }
}

export function showsIn(photo, slot) {
  if (photo.hidden) return false
  if (!slot) return true
  return photo.placements === null || photo.placements.includes(slot)
}

export async function fetchLibrary() {
  const [cats, pics] = await Promise.all([
    supabase.from("categories").select("*").order("name"),
    supabase.from("photos").select("*, category:categories(id, name, slug)").order("sort_order", { ascending: true }),
  ])
  if (cats.error) throw cats.error
  if (pics.error) throw pics.error
  return { categories: cats.data ?? [], photos: (pics.data ?? []).map(normalizePhoto) }
}

// Are the new columns (size, orientation, placements…) present in the database?
export async function probeSchema() {
  const { error } = await supabase
    .from("photos")
    .select("orientation, display_size, placements, width, height")
    .limit(1)
  return !error
}

// The public site shares one cached read so a page with several photo hooks asks Supabase once.
let cache = null
export function loadLibrary() {
  if (cache && Date.now() - cache.at < 60_000) return cache.promise
  const promise = fetchLibrary()
  cache = { at: Date.now(), promise }
  promise.catch(() => {
    if (cache?.promise === promise) cache = null
  })
  return promise
}
export function invalidateLibrary() {
  cache = null
}
