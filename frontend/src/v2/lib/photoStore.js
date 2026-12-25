import { supabase } from "@/lib/supabase"
import WEB from "../data/photos.generated.json"

// ───────── what the admin can choose, and what the site understands ─────────

// Places a photo can appear. `ratio` is the shape of that frame on the site
// (null = the photo's own shape); `w` is the frame width shown in the admin picker.
export const PLACEMENTS = [
  { id: "hero", label: "Home slideshow", ratio: "16 / 9", w: 150, best: "landscape", help: "The big photo behind “Memories in a snap”" },
  { id: "strip", label: "Home thumbnails", ratio: "1 / 1", w: 92, best: "square", help: "The row of small squares under the slideshow" },
  { id: "featured", label: "Home stacked photos", ratio: "1 / 1", w: 92, best: "square", help: "The pile of photos beside “Capturing the moments”" },
  { id: "grid", label: "Home photo row", ratio: null, w: 92, best: "portrait", help: "The row that glides sideways as you scroll the home page" },
  { id: "gallery", label: "Gallery page", ratio: null, w: 100, best: null, help: "The full gallery, filtered by category" },
  { id: "banner", label: "Page banners", ratio: "21 / 9", w: 150, best: "landscape", help: "Headers and backgrounds on the inner pages" },
]
export const PLACEMENT_IDS = PLACEMENTS.map((p) => p.id)
// How many photos each home page spot has room for (gallery and banners take any number).
export const PLACEMENT_ROOM = { hero: 6, strip: 9, featured: 5, grid: 12 }

// Did someone pick this photo for this spot? "Shows everywhere" (no choice saved, or every spot
// ticked) doesn't count, otherwise saving one photo would take over the whole slideshow.
export function chosenFor(photo, slot) {
  return !photo.hidden && !!photo.placements?.includes(slot) && photo.placements.length < PLACEMENT_IDS.length
}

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

// Light copies made by `npm run photos` (public/photos). Photos without one, such as fresh uploads,
// simply use their Supabase file.
export function webVersion(storagePath) {
  const id = storagePath?.split("/").pop()?.replace(/\.[^.]+$/, "")
  const web = WEB[id]
  if (!web) return null
  const at = (w) => globalThis.__photos?.[`${id}-${w}`] ?? `${import.meta.env.BASE_URL}photos/${id}-${w}.webp`
  const medium = web.widths.find((w) => w >= 900) ?? web.widths.at(-1)
  return {
    fileId: id,
    url: at(web.widths.at(-1)),
    medium: at(medium),
    srcSet: web.widths.map((w) => `${at(w)} ${w}w`).join(", "),
    width: web.w,
    height: web.h,
    focus: web.focus,
    glow: web.glow,
  }
}

// Smaller copies the admin uploads next to each new photo: "abc.jpg" → "abc-480.webp", "abc-960.webp".
export const variantPath = (storagePath, w) => storagePath.replace(/\.[^.]+$/, `-${w}.webp`)

function storedVersions(p) {
  if (!p.web_widths?.length || !p.width) return {}
  const at = (w) => publicUrl(variantPath(p.storage_path, w))
  return {
    medium: at(p.web_widths.at(-1)),
    srcSet: [...p.web_widths.map((w) => `${at(w)} ${w}w`), `${publicUrl(p.storage_path)} ${p.width}w`].join(", "),
  }
}

// `placements` null/missing → shows everywhere (how photos from before this feature behave).
// `placements` [] → hidden from the site.
export function normalizePhoto(p) {
  const placements = Array.isArray(p.placements) ? p.placements : null
  return {
    ...p,
    url: publicUrl(p.storage_path),
    originalUrl: publicUrl(p.storage_path),
    ...storedVersions(p),
    ...webVersion(p.storage_path),
    ...(p.focus_x != null && p.focus_y != null ? { focus: [p.focus_x, p.focus_y] } : {}),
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
  if (import.meta.env.VITE_PREVIEW) return previewLibrary()
  const [cats, pics] = await Promise.all([
    supabase.from("categories").select("*").order("name"),
    supabase.from("photos").select("*, category:categories(id, name, slug)").order("sort_order", { ascending: true }),
  ])
  if (cats.error) throw cats.error
  if (pics.error) throw pics.error
  return { categories: cats.data ?? [], photos: (pics.data ?? []).map(normalizePhoto) }
}

// `npm run build:preview` makes a copy of the site that runs without a database.
async function previewLibrary() {
  const { default: list } = await import("../data/preview-library.json")
  const slug = (name) => name.toLowerCase()
  const categories = [...new Set(list.map((p) => p.category))].sort().map((name) => ({ id: slug(name), name, slug: slug(name) }))
  const photos = list.map((p) => normalizePhoto({ id: p.id, title: p.title, storage_path: `${p.id}.jpg`, category: categories.find((c) => c.name === p.category) }))
  return { categories, photos }
}

// Which optional columns does the database have? `display`: size, direction, placement.
// `extras`: focal point and small copies, added later, so older setups may only have the first.
export async function probeSchema() {
  const has = async (cols) => !(await supabase.from("photos").select(cols).limit(1)).error
  const [display, extras] = await Promise.all([
    has("orientation, display_size, placements, width, height"),
    has("focus_x, focus_y, web_widths"),
  ])
  return { display, extras }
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
