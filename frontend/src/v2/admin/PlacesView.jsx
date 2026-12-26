import { useState } from "react"
import { ArrowLeft, ArrowRight, Check, Plus, X } from "lucide-react"
import Photo from "../components/Photo"
import { PLACEMENTS, PLACEMENT_ROOM, chosenFor } from "../lib/photoStore"
import { friendlyError } from "./schema"
import { Modal, Spinner } from "./ui"
import { useUi } from "./uiContext"

const HOME = PLACEMENTS.filter((p) => PLACEMENT_ROOM[p.id])

function Picker({ place, photos, onClose, onAdd }) {
  const [picked, setPicked] = useState([])
  const [busy, setBusy] = useState(false)
  const toggle = (id) => setPicked((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]))
  return (
    <Modal title={`Add to ${place.label.toLowerCase()}`} onClose={onClose}>
      {photos.length === 0 ? (
        <p className="v2a-muted">Every photo in your library is already here.</p>
      ) : (
        <ul className="v2a-pick">
          {photos.map((p) => (
            <li key={p.id}>
              <button type="button" className="v2a-pick__btn" aria-pressed={picked.includes(p.id)} onClick={() => toggle(p.id)}>
                <Photo photo={p} alt={p.title || "Untitled photo"} sizes="150px" />
                <span aria-hidden="true">
                  <Check size={16} strokeWidth={3} />
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="v2a-modal__actions">
        <button type="button" className="v2a-btn" onClick={onClose}>
          Cancel
        </button>
        <button
          type="button"
          className="v2a-btn v2a-btn--primary"
          disabled={!picked.length || busy}
          onClick={async () => {
            setBusy(true)
            await onAdd(photos.filter((p) => picked.includes(p.id)))
            setBusy(false)
          }}
        >
          {busy ? "Adding…" : picked.length ? `Add ${picked.length} photo${picked.length === 1 ? "" : "s"}` : "Add photos"}
        </button>
      </div>
    </Modal>
  )
}

// The home page spot by spot: what was chosen for it, in the order visitors see it.
export default function PlacesView({ lib, goTo }) {
  const ui = useUi()
  const [adding, setAdding] = useState(null)
  const [busy, setBusy] = useState(false)

  const attempt = async (fn, done) => {
    setBusy(true)
    try {
      await fn()
      if (done) ui.success(done)
      return true
    } catch (err) {
      ui.error(friendlyError(err))
      return false
    } finally {
      setBusy(false)
    }
  }

  if (lib.loading) {
    return (
      <div className="v2a-center-block">
        <Spinner label="Loading your photos" />
      </div>
    )
  }
  if (!lib.schemaOk) {
    return <p className="v2a-alert">Choosing photos for the home page needs the one-time setup above.</p>
  }

  // A photo without choices shows everywhere; picking it for a spot keeps it in the gallery too.
  const add = async (slot, list) => {
    const groups = new Map()
    for (const p of list) {
      const next = [...new Set([...(p.placements?.length ? p.placements : ["gallery"]), slot])]
      const key = next.join()
      groups.set(key, { next, ids: [...(groups.get(key)?.ids ?? []), p.id] })
    }
    const ok = await attempt(async () => {
      for (const { next, ids } of groups.values()) await lib.updatePhotos(ids, { placements: next })
    }, "Home page updated.")
    if (ok) setAdding(null)
  }

  const remove = (slot, p) => {
    const next = p.placements.filter((x) => x !== slot)
    return attempt(() => lib.updatePhotos([p.id], { placements: next.length ? next : ["gallery"] }), "Removed. The photo is still in your library.")
  }

  const move = (list, i, d) => {
    const next = [...list]
    next.splice(i + d, 0, ...next.splice(i, 1))
    return attempt(() => lib.reorder(next))
  }

  return (
    <section aria-labelledby="v2a-places-title">
      <header className="v2a-pagehead">
        <h1 id="v2a-places-title">Home page</h1>
        <p className="v2a-muted">Choose which photos lead each part of the home page. Leave a part empty and the site picks for you.</p>
      </header>

      {lib.photos.length === 0 && (
        <p className="v2a-alert">
          There are no photos yet.{" "}
          <button type="button" className="v2a-link" onClick={() => goTo("upload")}>
            Upload some first
          </button>
        </p>
      )}

      {HOME.map((place) => {
        const list = lib.photos.filter((p) => chosenFor(p, place.id))
        const room = PLACEMENT_ROOM[place.id]
        return (
          <section key={place.id} className="v2a-place" aria-labelledby={`v2a-place-${place.id}`}>
            <div className="v2a-place__head">
              <div>
                <h2 id={`v2a-place-${place.id}`}>{place.label}</h2>
                <p className="v2a-hint">{place.help}</p>
              </div>
              <span className="v2a-hint">{list.length ? `${Math.min(list.length, room)} of ${room} spots chosen` : "Picked automatically"}</span>
              <button type="button" className="v2a-btn v2a-btn--small" disabled={busy} onClick={() => setAdding(place.id)}>
                <Plus size={16} aria-hidden="true" /> Add photos
              </button>
            </div>
            {list.length > 0 && (
              <ol className="v2a-place__row">
                {list.map((p, i) => (
                  <li key={p.id} className={i >= room ? "is-spare" : ""}>
                    <div className="v2a-place__photo" style={{ aspectRatio: place.ratio ?? (p.width && p.height ? `${p.width} / ${p.height}` : "3 / 4") }}>
                      <Photo photo={p} alt={p.title || "Untitled photo"} sizes="240px" />
                    </div>
                    <div className="v2a-place__tools">
                      <button type="button" className="v2a-iconbtn" disabled={busy || i === 0} onClick={() => move(list, i, -1)} aria-label="Move earlier">
                        <ArrowLeft size={16} />
                      </button>
                      <button type="button" className="v2a-iconbtn" disabled={busy || i === list.length - 1} onClick={() => move(list, i, 1)} aria-label="Move later">
                        <ArrowRight size={16} />
                      </button>
                      <button type="button" className="v2a-iconbtn" disabled={busy} onClick={() => remove(place.id, p)} aria-label={`Remove ${p.title || "photo"} from ${place.label.toLowerCase()}`}>
                        <X size={16} />
                      </button>
                    </div>
                  </li>
                ))}
              </ol>
            )}
            {list.length > room && <p className="v2a-hint v2a-hint--warn">Only the first {room} are shown. The faded ones wait in line.</p>}
            {adding === place.id && (
              <Picker place={place} photos={lib.photos.filter((p) => !p.hidden && !chosenFor(p, place.id))} onClose={() => setAdding(null)} onAdd={(l) => add(place.id, l)} />
            )}
          </section>
        )
      })}
    </section>
  )
}
