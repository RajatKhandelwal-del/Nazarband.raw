import { useMemo, useState } from "react"
import { ChevronLeft, ChevronRight, EyeOff, ImageOff, Pencil, Search, Star, Trash2 } from "lucide-react"
import { ORIENTATIONS, PLACEMENTS, PLACEMENT_IDS, SIZES } from "../lib/photoStore"
import { friendlyError } from "./schema"
import { Modal, PlacementPicker, Segmented, Spinner } from "./ui"
import { useUi } from "./uiContext"

const sizeLetter = { small: "S", medium: "M", large: "L" }
const orientationLabel = Object.fromEntries(ORIENTATIONS.map((o) => [o.id, o.label]))

function EditDialog({ photo, lib, onClose }) {
  const ui = useUi()
  const [title, setTitle] = useState(photo.title ?? "")
  const [categoryId, setCategoryId] = useState(photo.category_id ?? "")
  const [size, setSize] = useState(photo.size)
  const [orientation, setOrientation] = useState(photo.orientation ?? "landscape")
  const [placements, setPlacements] = useState(photo.placements ?? PLACEMENT_IDS)
  const [hidden, setHidden] = useState(photo.hidden)
  const [featured, setFeatured] = useState(!!photo.is_featured)
  const [busy, setBusy] = useState(false)

  const save = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      await lib.updatePhotos([photo.id], {
        title,
        categoryId,
        featured,
        size,
        orientation,
        placements: hidden ? [] : placements,
      })
      ui.success("Changes saved.")
      onClose()
    } catch (err) {
      ui.error(friendlyError(err))
      setBusy(false)
    }
  }

  const remove = async () => {
    const ok = await ui.confirm({
      title: "Delete this photo?",
      body: "It will disappear from the site and the file is removed for good. This can't be undone.",
      confirmLabel: "Delete photo",
      danger: true,
    })
    if (!ok) return
    setBusy(true)
    try {
      await lib.deletePhotos([photo])
      ui.success("Photo deleted.")
      onClose()
    } catch (err) {
      ui.error(friendlyError(err))
      setBusy(false)
    }
  }

  return (
    <Modal title="Edit photo" onClose={onClose}>
      <form className="v2a-edit" onSubmit={save}>
        <div className="v2a-edit__photo">
          <img src={photo.url} alt={photo.title || "Photo being edited"} />
          <a className="v2a-link" href={photo.url} target="_blank" rel="noreferrer">
            Open full size
          </a>
        </div>

        <div className="v2a-edit__fields">
          <label className="v2a-field">
            <span>Title</span>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Optional" />
          </label>

          <label className="v2a-field">
            <span>Category</span>
            <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required>
              {lib.categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>

          {lib.schemaOk ? (
            <>
              <div>
                <span className="v2a-label">Size on the site</span>
                <Segmented label="Size on the site" options={SIZES} value={size} onChange={setSize} />
              </div>
              <div>
                <span className="v2a-label">Direction</span>
                <Segmented label="Direction" options={ORIENTATIONS} value={orientation} onChange={setOrientation} />
              </div>

              <label className="v2a-check">
                <input type="checkbox" checked={hidden} onChange={(e) => setHidden(e.target.checked)} />
                <span>
                  Hide from the site
                  <small>Keeps the photo in your library but shows it nowhere.</small>
                </span>
              </label>

              <div>
                <span className="v2a-label">Where it appears</span>
                <PlacementPicker url={photo.url} orientation={orientation} value={placements} onChange={setPlacements} disabled={hidden} />
              </div>
            </>
          ) : (
            <p className="v2a-alert">Size, direction and placement can be changed after the one-time setup shown on the Upload screen.</p>
          )}

          <label className="v2a-check">
            <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />
            <span>
              Featured
              <small>Featured photos are chosen first for the home page.</small>
            </span>
          </label>
        </div>

        <div className="v2a-modal__actions v2a-edit__actions">
          <button type="button" className="v2a-btn v2a-btn--danger-ghost" onClick={remove} disabled={busy}>
            <Trash2 size={16} aria-hidden="true" /> Delete
          </button>
          <span className="v2a-spacer" />
          <button type="button" className="v2a-btn" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button type="submit" className="v2a-btn v2a-btn--primary" disabled={busy}>
            {busy ? "Saving…" : "Save changes"}
          </button>
        </div>
      </form>
    </Modal>
  )
}

export default function LibraryView({ lib, goTo }) {
  const ui = useUi()
  const [query, setQuery] = useState("")
  const [cat, setCat] = useState("all")
  const [place, setPlace] = useState("all")
  const [selected, setSelected] = useState(() => new Set())
  const [editId, setEditId] = useState(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return lib.photos.filter((p) => {
      if (cat !== "all" && p.category_id !== cat) return false
      if (place === "hidden" && !p.hidden) return false
      if (place !== "all" && place !== "hidden" && (p.hidden || (p.placements && !p.placements.includes(place)))) return false
      if (q && !`${p.title ?? ""} ${p.category?.name ?? ""}`.toLowerCase().includes(q)) return false
      return true
    })
  }, [lib.photos, query, cat, place])

  const editing = lib.photos.find((p) => p.id === editId) ?? null
  const chosen = lib.photos.filter((p) => selected.has(p.id))

  const toggle = (id) =>
    setSelected((s) => {
      const next = new Set(s)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  const attempt = async (fn, done) => {
    try {
      await fn()
      if (done) ui.success(done)
    } catch (err) {
      ui.error(friendlyError(err))
    }
  }

  const bulk = (patch, msg) => attempt(() => lib.updatePhotos(chosen.map((p) => p.id), patch), msg)

  const bulkDelete = async () => {
    const n = chosen.length
    const ok = await ui.confirm({
      title: `Delete ${n} photo${n === 1 ? "" : "s"}?`,
      body: "They will disappear from the site and the files are removed for good. This can't be undone.",
      confirmLabel: `Delete ${n} photo${n === 1 ? "" : "s"}`,
      danger: true,
    })
    if (!ok) return
    await attempt(async () => {
      await lib.deletePhotos(chosen)
      setSelected(new Set())
    }, `${n} photo${n === 1 ? "" : "s"} deleted.`)
  }

  if (lib.loading) {
    return (
      <div className="v2a-center-block">
        <Spinner label="Loading your photos" />
      </div>
    )
  }

  if (lib.error) {
    return (
      <p className="v2a-alert" role="alert">
        Couldn't load your photos: {lib.error}{" "}
        <button type="button" className="v2a-link" onClick={lib.refresh}>
          Try again
        </button>
      </p>
    )
  }

  return (
    <section aria-labelledby="v2a-library-title">
      <header className="v2a-pagehead">
        <h1 id="v2a-library-title">Photo library</h1>
        <p className="v2a-muted">
          {lib.photos.length} photo{lib.photos.length === 1 ? "" : "s"} · {lib.photos.filter((p) => p.hidden).length} hidden
        </p>
      </header>

      <div className="v2a-toolbar">
        <label className="v2a-search">
          <Search size={18} aria-hidden="true" />
          <span className="v2a-sr">Search photos</span>
          <input type="search" placeholder="Search by title or category" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <label className="v2a-field v2a-field--inline">
          <span>Category</span>
          <select value={cat} onChange={(e) => setCat(e.target.value)}>
            <option value="all">All categories</option>
            {lib.categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        {lib.schemaOk && (
          <label className="v2a-field v2a-field--inline">
            <span>Shown on</span>
            <select value={place} onChange={(e) => setPlace(e.target.value)}>
              <option value="all">Anywhere</option>
              {PLACEMENTS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
              <option value="hidden">Hidden photos</option>
            </select>
          </label>
        )}
      </div>

      {selected.size > 0 && (
        <div className="v2a-bulk" role="region" aria-label="Actions for selected photos">
          <strong>{selected.size} selected</strong>
          <button type="button" className="v2a-link" onClick={() => setSelected(new Set(filtered.map((p) => p.id)))}>
            Select all {filtered.length}
          </button>
          <button type="button" className="v2a-link" onClick={() => setSelected(new Set())}>
            Clear
          </button>
          <span className="v2a-spacer" />
          <label className="v2a-field v2a-field--inline">
            <span>Move to</span>
            <select value="" onChange={(e) => e.target.value && bulk({ categoryId: e.target.value }, "Photos moved.")}>
              <option value="">Choose…</option>
              {lib.categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          {lib.schemaOk && (
            <>
              <label className="v2a-field v2a-field--inline">
                <span>Size</span>
                <select value="" onChange={(e) => e.target.value && bulk({ size: e.target.value }, "Sizes updated.")}>
                  <option value="">Choose…</option>
                  {SIZES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </label>
              <button type="button" className="v2a-btn" onClick={() => bulk({ placements: [] }, "Photos hidden from the site.")}>
                Hide
              </button>
              <button type="button" className="v2a-btn" onClick={() => bulk({ placements: PLACEMENT_IDS }, "Photos are showing everywhere.")}>
                Show everywhere
              </button>
            </>
          )}
          <button type="button" className="v2a-btn v2a-btn--danger-ghost" onClick={bulkDelete}>
            <Trash2 size={16} aria-hidden="true" /> Delete
          </button>
        </div>
      )}

      {lib.photos.length === 0 ? (
        <div className="v2a-empty">
          <ImageOff size={36} strokeWidth={1.2} aria-hidden="true" />
          <p>No photos yet.</p>
          <button type="button" className="v2a-btn v2a-btn--primary" onClick={() => goTo("upload")}>
            Upload your first photos
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="v2a-empty">
          <p>No photos match these filters.</p>
          <button
            type="button"
            className="v2a-btn"
            onClick={() => {
              setQuery("")
              setCat("all")
              setPlace("all")
            }}
          >
            Clear filters
          </button>
        </div>
      ) : (
        <ul className="v2a-lib">
          {filtered.map((p) => {
            const isSel = selected.has(p.id)
            const i = lib.photos.filter((x) => x.category_id === p.category_id).findIndex((x) => x.id === p.id)
            const siblings = lib.photos.filter((x) => x.category_id === p.category_id).length
            return (
              <li key={p.id} className={`v2a-pcard ${isSel ? "is-selected" : ""} ${p.hidden ? "is-hidden" : ""}`}>
                <div className="v2a-pcard__img">
                  <img src={p.url} alt={p.title || "Photo"} loading="lazy" />
                  <label className="v2a-pcard__select">
                    <input type="checkbox" checked={isSel} onChange={() => toggle(p.id)} />
                    <span className="v2a-sr">Select {p.title || "photo"}</span>
                  </label>
                  <button
                    type="button"
                    className={`v2a-iconbtn v2a-pcard__star ${p.is_featured ? "is-on" : ""}`}
                    aria-pressed={!!p.is_featured}
                    aria-label={p.is_featured ? "Remove from featured" : "Mark as featured"}
                    onClick={() => attempt(() => lib.updatePhotos([p.id], { featured: !p.is_featured }))}
                  >
                    <Star size={18} fill={p.is_featured ? "currentColor" : "none"} />
                  </button>
                  <div className="v2a-pcard__badges">
                    {p.hidden && (
                      <span className="v2a-badge v2a-badge--warn">
                        <EyeOff size={12} aria-hidden="true" /> Hidden
                      </span>
                    )}
                    {lib.schemaOk && p.orientation && <span className="v2a-badge">{orientationLabel[p.orientation]}</span>}
                    {lib.schemaOk && <span className="v2a-badge" title={`${p.size} size`}>{sizeLetter[p.size]}</span>}
                  </div>
                </div>
                <div className="v2a-pcard__meta">
                  <strong>{p.title || "Untitled"}</strong>
                  <span>{p.category?.name ?? "No category"}</span>
                </div>
                <div className="v2a-pcard__actions">
                  <button type="button" className="v2a-iconbtn" disabled={i <= 0} onClick={() => attempt(() => lib.movePhoto(p, "earlier"))} aria-label="Move earlier in this category">
                    <ChevronLeft size={18} />
                  </button>
                  <button type="button" className="v2a-iconbtn" disabled={i >= siblings - 1} onClick={() => attempt(() => lib.movePhoto(p, "later"))} aria-label="Move later in this category">
                    <ChevronRight size={18} />
                  </button>
                  <span className="v2a-spacer" />
                  <button type="button" className="v2a-btn v2a-btn--small" onClick={() => setEditId(p.id)}>
                    <Pencil size={14} aria-hidden="true" /> Edit
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      {editing && <EditDialog key={editing.id} photo={editing} lib={lib} onClose={() => setEditId(null)} />}
    </section>
  )
}
