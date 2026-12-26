import { useMemo, useState } from "react"
import V2Layout from "../components/V2Layout"
import MasonryGallery from "../components/MasonryGallery"
import { PageBanner, Cta } from "../components/Blocks"
import { useV2Photos, usePhotoPool } from "../hooks/useV2Photos"
import { DUMMY_CATEGORIES } from "../data/dummy"

const GALLERY_BANNER_PHOTO_ID = "ac2a1beb-b959-4348-8371-9c3b305d0b9e"

export default function V2Gallery() {
  const [cat, setCat] = useState(null) // category slug
  const { photos, categories, loading, error, isPlaceholder } = useV2Photos(null, "gallery")
  const { pick } = usePhotoPool()

  // real categories from Supabase, or the dummy set while we're on placeholders
  const cats = isPlaceholder ? DUMMY_CATEGORIES : categories

  const visible = useMemo(
    () => (cat ? photos.filter((p) => p.category?.slug === cat) : photos),
    [photos, cat]
  )
  const galleryBanner = photos.find((photo) => photo.id === GALLERY_BANNER_PHOTO_ID) ?? pick(0, "portrait", "banner")

  return (
    <V2Layout>
      <PageBanner title="Image *gallery*" subtitle="It takes more than just work with camera" image={galleryBanner} />

      <div className="v2-container">
        {cats.length > 0 && (
          <div className="v2-filters" role="group" aria-label="Filter by category">
            <button type="button" className={`v2-filter ${cat === null ? "is-active" : ""}`} aria-pressed={cat === null} onClick={() => setCat(null)}>
              All
            </button>
            {cats.map((c) => (
              <button key={c.id} type="button" className={`v2-filter ${cat === c.slug ? "is-active" : ""}`} aria-pressed={cat === c.slug} onClick={() => setCat(c.slug)}>
                {c.name}
              </button>
            ))}
          </div>
        )}
      </div>

      <section style={{ padding: "0 10px 40px" }}>
        {loading ? (
          <ul className="v2-masonry" aria-busy="true" aria-label="Loading photos">
            {Array.from({ length: 9 }).map((_, i) => (
              <li key={i} className="v2-masonry__item">
                <div className="v2-skeleton" style={{ aspectRatio: i % 3 === 1 ? "3/2" : "2/3" }} />
              </li>
            ))}
          </ul>
        ) : visible.length === 0 ? (
          <p className="v2-empty">
            {error
              ? "We couldn't load the photos. Check your connection and refresh the page."
              : "No photos in this category yet. Choose another category or check back soon."}
          </p>
        ) : (
          <MasonryGallery key={cat ?? "all"} photos={visible} />
        )}
        {isPlaceholder && (
          <p className="v2-note">These are placeholder images. Upload photos in the admin dashboard to replace them.</p>
        )}
      </section>

      <Cta image={pick(6, "landscape", "banner")} />
    </V2Layout>
  )
}
