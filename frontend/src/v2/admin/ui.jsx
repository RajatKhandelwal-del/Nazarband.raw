import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { Check, CircleAlert, X } from "lucide-react"
import { PLACEMENTS } from "../lib/photoStore"
import { UiContext } from "./uiContext"

// ───────── toasts + confirm dialog ─────────
export function UiProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const [ask, setAsk] = useState(null)
  const toastRef = useRef(null)

  // Open dialogs sit in the browser's top layer. Re-showing the popover puts messages above them.
  useEffect(() => {
    const el = toastRef.current
    if (!el?.showPopover) return
    if (el.matches(":popover-open")) el.hidePopover()
    if (toasts.length) el.showPopover()
  }, [toasts])

  const push = useCallback((type, text) => {
    const id = crypto.randomUUID()
    setToasts((t) => [...t, { id, type, text }])
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), type === "error" ? 8000 : 3500)
  }, [])

  const confirm = useCallback((opts) => new Promise((resolve) => setAsk({ ...opts, resolve })), [])
  const value = useMemo(
    () => ({ success: (t) => push("success", t), error: (t) => push("error", t), confirm }),
    [push, confirm]
  )

  const answer = (v) => {
    ask.resolve(v)
    setAsk(null)
  }

  return (
    <UiContext.Provider value={value}>
      {children}
      {/* messages and confirm windows live outside the page wrapper, so they need its styles too */}
      <div className="v2 v2a" style={{ display: "contents" }}>
      <div ref={toastRef} popover="manual" className="v2a-toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`v2a-toast v2a-toast--${t.type}`}>
            {t.type === "error" ? <CircleAlert size={18} aria-hidden="true" /> : <Check size={18} aria-hidden="true" />}
            <span>{t.text}</span>
            <button type="button" onClick={() => setToasts((l) => l.filter((x) => x.id !== t.id))} aria-label="Dismiss message">
              <X size={16} />
            </button>
          </div>
        ))}
      </div>
      {ask && (
        <Modal title={ask.title} onClose={() => answer(false)} narrow>
          {ask.body && <p className="v2a-modal__text">{ask.body}</p>}
          <div className="v2a-modal__actions">
            <button type="button" className="v2a-btn" onClick={() => answer(false)}>
              {ask.cancelLabel ?? "Cancel"}
            </button>
            <button type="button" className={`v2a-btn ${ask.danger ? "v2a-btn--danger" : "v2a-btn--primary"}`} onClick={() => answer(true)}>
              {ask.confirmLabel ?? "Confirm"}
            </button>
          </div>
        </Modal>
      )}
      </div>
    </UiContext.Provider>
  )
}

// ───────── modal (native <dialog>: focus trap, Esc to close) ─────────
export function Modal({ title, onClose, children, narrow = false }) {
  const ref = useRef(null)

  useEffect(() => {
    const d = ref.current
    if (d && !d.open) d.showModal()
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = prev
    }
  }, [])

  return (
    <dialog
      ref={ref}
      className={`v2a-modal ${narrow ? "v2a-modal--narrow" : ""}`}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onMouseDown={(e) => e.target === ref.current && onClose()}
    >
      <div className="v2a-modal__head">
        <h2>{title}</h2>
        <button type="button" className="v2a-iconbtn" onClick={onClose} aria-label="Close">
          <X size={20} />
        </button>
      </div>
      <div className="v2a-modal__body">{children}</div>
    </dialog>
  )
}

// ───────── segmented choice (small / medium / large etc.) ─────────
export function Segmented({ label, options, value, onChange, disabled = false }) {
  return (
    <div className="v2a-seg" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={value === o.id}
          disabled={disabled}
          title={o.help}
          className={`v2a-seg__opt ${value === o.id ? "is-on" : ""}`}
          onClick={() => onChange(o.id)}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

// ───────── focal point ─────────
// Tap the part that must never be cut off. Every crop on the site is made around it, and the panning
// blur and light trail keep it clear. Arrow keys nudge it.
export function FocusPicker({ url, value, onChange, disabled = false, alt = "" }) {
  const [x, y] = value ?? [50, 50]
  const clamp = (n) => Math.round(Math.max(0, Math.min(100, n)))
  const place = (e) => {
    if (disabled || (e.type === "pointermove" && !e.buttons)) return
    const r = e.currentTarget.getBoundingClientRect()
    onChange([clamp(((e.clientX - r.left) / r.width) * 100), clamp(((e.clientY - r.top) / r.height) * 100)])
  }
  const nudge = (e) => {
    const d = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }[e.key]
    if (!d || disabled) return
    e.preventDefault()
    onChange([clamp(x + d[0]), clamp(y + d[1])])
  }
  return (
    <button
      type="button"
      className="v2a-focus"
      disabled={disabled}
      onPointerDown={place}
      onPointerMove={place}
      onKeyDown={nudge}
      aria-label={`Focal point, ${x}% across and ${y}% down. Use the arrow keys to move it.`}
    >
      <img src={url} alt={alt} draggable={false} />
      <span className="v2a-focus__dot" style={{ left: `${x}%`, top: `${y}%` }} />
    </button>
  )
}

// ───────── "where will this photo appear?" ─────────
// Each placement is drawn as a frame shaped like the real spot on the site, with the
// photo cropped inside it. Tap a frame to turn that spot on or off.
export function PlacementPicker({ url, orientation, focus, value, onChange, disabled = false }) {
  const on = new Set(value)
  const toggle = (id) => onChange(on.has(id) ? value.filter((v) => v !== id) : [...value, id])
  const naturalRatio = orientation === "portrait" ? "3 / 4" : orientation === "square" ? "1 / 1" : "4 / 3"

  return (
    <div className="v2a-frames" role="group" aria-label="Where this photo appears on the site">
      {PLACEMENTS.map((p) => {
        const isOn = on.has(p.id)
        return (
          <button
            key={p.id}
            type="button"
            className={`v2a-frame ${isOn ? "is-on" : ""}`}
            aria-pressed={isOn}
            disabled={disabled}
            title={p.help}
            onClick={() => toggle(p.id)}
            style={{ width: p.w }}
          >
            <span className="v2a-frame__box" style={{ aspectRatio: p.ratio ?? naturalRatio }}>
              {url && <img src={url} alt="" style={focus && { objectPosition: `${focus[0]}% ${focus[1]}%` }} />}
              <span className="v2a-frame__tick" aria-hidden="true">
                <Check size={14} strokeWidth={3} />
              </span>
            </span>
            <span className="v2a-frame__label">{p.label}</span>
            {p.best && p.best === orientation && <span className="v2a-frame__fit">Good fit</span>}
          </button>
        )
      })}
    </div>
  )
}

export function Spinner({ label = "Loading" }) {
  return <span className="v2a-spinner" role="status" aria-label={label} />
}
