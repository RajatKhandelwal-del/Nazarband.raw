import { useEffect, useRef, useState } from "react"
import { CircleAlert, CircleCheck, ImagePlus, RotateCcw, RotateCw, Star, X } from "lucide-react"
import { ORIENTATIONS, SIZES, recommendedPlacements } from "../lib/photoStore"
import {
  ACCEPTED_TYPES,
  MAX_FILE_MB,
  formatBytes,
  orientationAfterRotation,
  prepareImage,
  readDimensions,
  rotateFocus,
  smallCopies,
  titleFromFilename,
} from "./imageTools"
import { friendlyError } from "./schema"
import { FocusPicker, PlacementPicker, Segmented } from "./ui"
import { useUi } from "./uiContext"

function UploadCard({ item, schemaOk, extrasOk, locked, onChange, onRotate, onRemove }) {
  const [preview, setPreview] = useState(null)

  // A small preview that already includes the chosen rotation.
  useEffect(() => {
    let dead = false
    let url = null
    prepareImage(item.file, { rotation: item.rotation, maxEdge: 700, quality: 0.8 })
      .then((r) => {
        if (dead) return
        url = URL.createObjectURL(r.blob)
        setPreview(url)
      })
      .catch(() => {})
    return () => {
      dead = true
      if (url) URL.revokeObjectURL(url)
    }
  }, [item.file, item.rotation])

  const done = item.status === "done"
  const disabled = locked || done

  return (
    <li className={`v2a-ucard ${done ? "is-done" : ""} ${item.status === "error" ? "is-error" : ""}`}>
      <div className="v2a-ucard__photo">
        {!preview ? (
          <span className="v2a-skeleton" />
        ) : extrasOk ? (
          <FocusPicker url={preview} alt={`Preview of ${item.file.name}`} value={item.focus} onChange={(focus) => onChange({ focus })} disabled={disabled} />
        ) : (
          <img src={preview} alt={`Preview of ${item.file.name}`} />
        )}
        <div className="v2a-ucard__rotate">
          <button type="button" className="v2a-iconbtn" onClick={() => onRotate(-90)} disabled={disabled} aria-label="Rotate left">
            <RotateCcw size={18} />
          </button>
          <button type="button" className="v2a-iconbtn" onClick={() => onRotate(90)} disabled={disabled} aria-label="Rotate right">
            <RotateCw size={18} />
          </button>
        </div>
        {extrasOk && !done && <p className="v2a-hint">Tap the face or main subject so crops never cut it off.</p>}
      </div>

      <div className="v2a-ucard__fields">
        <div className="v2a-ucard__top">
          <label className="v2a-field v2a-field--grow">
            <span>Title (optional)</span>
            <input
              type="text"
              value={item.title}
              disabled={disabled}
              placeholder="Shown when someone hovers the photo"
              onChange={(e) => onChange({ title: e.target.value })}
            />
          </label>
          <button
            type="button"
            className={`v2a-iconbtn v2a-star ${item.featured ? "is-on" : ""}`}
            aria-pressed={item.featured}
            disabled={disabled}
            onClick={() => onChange({ featured: !item.featured })}
            title="Featured photos come first in the home page rows"
          >
            <Star size={20} fill={item.featured ? "currentColor" : "none"} />
            <span className="v2a-sr">Featured</span>
          </button>
          <button type="button" className="v2a-iconbtn" onClick={onRemove} disabled={item.status === "uploading"} aria-label={`Remove ${item.file.name}`}>
            <X size={20} />
          </button>
        </div>

        {schemaOk && (
          <>
            <div className="v2a-ucard__row">
              <div>
                <span className="v2a-label">Size on the site</span>
                <Segmented label="Size on the site" options={SIZES} value={item.size} onChange={(size) => onChange({ size })} disabled={disabled} />
              </div>
              <div>
                <span className="v2a-label">
                  Direction {item.auto && <em className="v2a-hint">(detected)</em>}
                </span>
                <Segmented
                  label="Direction"
                  options={ORIENTATIONS}
                  value={item.orientation}
                  onChange={(o) => onChange({ orientation: o, auto: false, ...(item.touched ? {} : { placements: recommendedPlacements(o) }) })}
                  disabled={disabled}
                />
              </div>
            </div>

            <div>
              <span className="v2a-label">Where should it appear? Tap the frames.</span>
              <PlacementPicker
                url={preview}
                orientation={item.orientation}
                focus={item.focus}
                value={item.placements}
                onChange={(placements) => onChange({ placements, touched: true })}
                disabled={disabled}
              />
              {item.placements.length === 0 && !disabled && (
                <p className="v2a-hint v2a-hint--warn">No frames chosen: this photo will be uploaded but hidden from the site.</p>
              )}
            </div>
          </>
        )}

        <p className="v2a-ucard__status" role="status">
          {item.status === "uploading" && "Uploading…"}
          {done && (
            <span className="v2a-ok">
              <CircleCheck size={16} aria-hidden="true" /> Uploaded
            </span>
          )}
          {item.status === "error" && (
            <span className="v2a-bad">
              <CircleAlert size={16} aria-hidden="true" /> {item.error}
            </span>
          )}
          {item.status === "ready" && <span className="v2a-hint">{item.file.name} · {formatBytes(item.file.size)}</span>}
        </p>
      </div>
    </li>
  )
}

export default function UploadView({ lib, goTo }) {
  const ui = useUi()
  const [queue, setQueue] = useState([])
  const [categoryId, setCategoryId] = useState("")
  const [optimise, setOptimise] = useState(true)
  const [addFirst, setAddFirst] = useState(false)
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState(null) // { at, of }
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef(null)

  const update = (id, patch) => setQueue((q) => q.map((i) => (i.id === id ? { ...i, ...patch } : i)))

  const addFiles = async (fileList) => {
    const added = []
    for (const file of Array.from(fileList)) {
      if (!ACCEPTED_TYPES.includes(file.type)) {
        ui.error(`“${file.name}” isn't a JPG, PNG or WebP photo, so it was skipped.`)
        continue
      }
      if (file.size > MAX_FILE_MB * 1024 * 1024) {
        ui.error(`“${file.name}” is bigger than ${MAX_FILE_MB} MB, so it was skipped.`)
        continue
      }
      try {
        const dims = await readDimensions(file)
        const orientation = orientationAfterRotation(dims, 0)
        added.push({
          id: crypto.randomUUID(),
          file,
          dims,
          rotation: 0,
          title: titleFromFilename(file.name),
          size: "medium",
          orientation,
          auto: true,
          placements: recommendedPlacements(orientation),
          focus: [50, orientation === "portrait" ? 38 : 45],
          touched: false,
          featured: false,
          status: "ready",
          error: "",
        })
      } catch {
        ui.error(`“${file.name}” couldn't be read. Try saving it as a JPG first.`)
      }
    }
    if (added.length) setQueue((q) => [...q, ...added])
  }

  const rotate = (item, delta) => {
    const rotation = (item.rotation + delta + 360) % 360
    const orientation = item.auto ? orientationAfterRotation(item.dims, rotation) : item.orientation
    update(item.id, {
      rotation,
      orientation,
      focus: rotateFocus(item.focus, delta),
      ...(item.auto && !item.touched ? { placements: recommendedPlacements(orientation) } : {}),
    })
  }

  // Closing the tab would silently throw the list away, so ask first.
  const unsaved = queue.some((i) => i.status !== "done")
  useEffect(() => {
    if (!unsaved) return
    const warn = (e) => e.preventDefault()
    window.addEventListener("beforeunload", warn)
    return () => window.removeEventListener("beforeunload", warn)
  }, [unsaved])

  const pending = queue.filter((i) => i.status === "ready" || i.status === "error")
  const doneCount = queue.filter((i) => i.status === "done").length
  const allDone = queue.length > 0 && pending.length === 0

  const uploadAll = async () => {
    if (!categoryId) {
      ui.error("Choose a category for these photos first.")
      document.getElementById("v2a-upload-category")?.focus()
      return
    }
    setBusy(true)
    const orders = lib.nextSortOrders(pending.length, addFirst)
    let ok = 0
    for (const [n, item] of pending.entries()) {
      setProgress({ at: n, of: pending.length })
      update(item.id, { status: "uploading", error: "" })
      try {
        const out = await prepareImage(item.file, { rotation: item.rotation, optimise })
        const copies = lib.extrasOk ? await smallCopies(out.blob, out.width).catch(() => []) : []
        await lib.uploadPhoto({
          blob: out.blob,
          copies,
          focus: item.focus,
          ext: out.ext,
          contentType: out.contentType,
          categoryId,
          sortOrder: orders[n],
          title: item.title,
          featured: item.featured,
          size: item.size,
          orientation: item.orientation,
          placements: item.placements,
          width: out.width,
          height: out.height,
        })
        update(item.id, { status: "done" })
        ok += 1
      } catch (err) {
        update(item.id, { status: "error", error: friendlyError(err) })
      }
    }
    await lib.refresh()
    setProgress(null)
    setBusy(false)
    if (ok) ui.success(ok === 1 ? "Photo uploaded and live on the site." : `${ok} photos uploaded and live on the site.`)
  }

  const clearDone = () => setQueue((q) => q.filter((i) => i.status !== "done"))

  const noCategories = !lib.loading && lib.categories.length === 0

  return (
    <section aria-labelledby="v2a-upload-title">
      <header className="v2a-pagehead">
        <h1 id="v2a-upload-title">Upload photos</h1>
        <p className="v2a-muted">Add one or many. Pick a category, then choose where each photo should appear.</p>
      </header>

      {noCategories && (
        <p className="v2a-alert">
          You need at least one category before uploading.{" "}
          <button type="button" className="v2a-link" onClick={() => goTo("categories")}>
            Create a category
          </button>
        </p>
      )}

      <label
        className={`v2a-drop ${dragging ? "is-over" : ""}`}
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          addFiles(e.dataTransfer.files)
        }}
      >
        <ImagePlus size={34} strokeWidth={1.3} aria-hidden="true" />
        <span className="v2a-drop__title">{queue.length ? "Add more photos" : "Drop photos here, or tap to choose"}</span>
        <span className="v2a-hint">JPG, PNG or WebP · up to {MAX_FILE_MB} MB each</span>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_TYPES.join(",")}
          multiple
          onChange={(e) => {
            addFiles(e.target.files)
            e.target.value = ""
          }}
        />
      </label>

      {queue.length > 0 && (
        <>
          <div className="v2a-batch">
            <label className="v2a-field">
              <span>Category for these photos</span>
              <select id="v2a-upload-category" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} disabled={busy}>
                <option value="">Choose a category…</option>
                {lib.categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="v2a-check">
              <input type="checkbox" checked={optimise} onChange={(e) => setOptimise(e.target.checked)} disabled={busy} />
              <span>
                Make photos web-friendly
                <small>Shrinks huge camera files so pages load fast. Recommended.</small>
              </span>
            </label>
            <label className="v2a-check">
              <input type="checkbox" checked={addFirst} onChange={(e) => setAddFirst(e.target.checked)} disabled={busy} />
              <span>
                Show these photos first
                <small>Otherwise they go to the end of the list.</small>
              </span>
            </label>
          </div>

          <ul className="v2a-ulist">
            {queue.map((item) => (
              <UploadCard
                key={item.id}
                item={item}
                schemaOk={lib.schemaOk}
                extrasOk={lib.extrasOk}
                locked={busy}
                onChange={(patch) => update(item.id, patch)}
                onRotate={(d) => rotate(item, d)}
                onRemove={() => setQueue((q) => q.filter((i) => i.id !== item.id))}
              />
            ))}
          </ul>

          <div className="v2a-actionbar">
            {progress && <progress className="v2a-progress" value={progress.at} max={progress.of} aria-label="Upload progress" />}
            {allDone ? (
              <>
                <p className="v2a-ok">
                  <CircleCheck size={18} aria-hidden="true" /> All {doneCount} photo{doneCount === 1 ? "" : "s"} uploaded.
                </p>
                <button type="button" className="v2a-btn" onClick={() => { clearDone(); goTo("library") }}>
                  See them in the library
                </button>
                <button type="button" className="v2a-btn v2a-btn--primary" onClick={clearDone}>
                  Upload more
                </button>
              </>
            ) : (
              <>
                <p className="v2a-muted">
                  {pending.length} photo{pending.length === 1 ? "" : "s"} ready{doneCount ? ` · ${doneCount} uploaded` : ""}
                </p>
                <button type="button" className="v2a-btn" onClick={() => setQueue((q) => q.filter((i) => i.status === "done"))} disabled={busy}>
                  Clear list
                </button>
                <button type="button" className="v2a-btn v2a-btn--primary" onClick={uploadAll} disabled={busy || noCategories}>
                  {busy ? `Uploading ${(progress?.at ?? 0) + 1} of ${progress?.of ?? pending.length}…` : `Upload ${pending.length} photo${pending.length === 1 ? "" : "s"}`}
                </button>
              </>
            )}
          </div>
        </>
      )}
    </section>
  )
}
