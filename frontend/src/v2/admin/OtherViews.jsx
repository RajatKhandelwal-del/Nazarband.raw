import { useState } from "react"
import { Link } from "react-router-dom"
import { Check, Copy, ExternalLink, Pencil, Plus, Trash2, X } from "lucide-react"
import { supabase } from "@/lib/supabase"
import { useAuth } from "@/lib/AuthContext"
import { PLACEMENTS } from "../lib/photoStore"
import { SETUP_SQL, friendlyError, sqlEditorUrl } from "./schema"
import { Spinner } from "./ui"
import { useUi } from "./uiContext"

// ───────── one-time database setup ─────────
export function SetupNotice({ update = false }) {
  const ui = useUi()
  const [open, setOpen] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(SETUP_SQL)
      ui.success("Copied. Paste it into the Supabase SQL editor and press Run.")
    } catch {
      ui.error("Couldn't copy automatically. Select the text below and copy it yourself.")
      setOpen(true)
    }
  }

  return (
    <aside className="v2a-setup" aria-labelledby="v2a-setup-title">
      <h2 id="v2a-setup-title">{update ? "A quick database update is ready" : "One-time setup needed"}</h2>
      <p hidden={!update}>
        Run the setup code once more to switch on the <strong>focal point</strong> and <strong>fast small copies</strong> for phones.
        Your photos and settings stay as they are.
      </p>
      <p hidden={update}>
        Photos can already be uploaded, but the database doesn't have places to save <strong>size</strong>,{" "}
        <strong>direction</strong> and <strong>where each photo appears</strong> yet. This takes about a minute:
      </p>
      <ol>
        <li>
          Press <strong>Copy setup code</strong>.
        </li>
        <li>
          Open the{" "}
          <a href={sqlEditorUrl()} target="_blank" rel="noreferrer">
            Supabase SQL editor
          </a>
          , paste the code, and press <strong>Run</strong>.
        </li>
        <li>Come back here and refresh this page. These options will appear.</li>
      </ol>
      <div className="v2a-setup__actions">
        <button type="button" className="v2a-btn v2a-btn--primary" onClick={copy}>
          <Copy size={16} aria-hidden="true" /> Copy setup code
        </button>
        <button type="button" className="v2a-link" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
          {open ? "Hide the code" : "Show the code"}
        </button>
      </div>
      {open && <pre className="v2a-code">{SETUP_SQL}</pre>}
    </aside>
  )
}

// ───────── categories ─────────
export function CategoriesView({ lib }) {
  const ui = useUi()
  const [name, setName] = useState("")
  const [editing, setEditing] = useState(null) // { id, name }
  const [busy, setBusy] = useState(false)

  const run = async (fn, msg) => {
    setBusy(true)
    try {
      await fn()
      if (msg) ui.success(msg)
      return true
    } catch (err) {
      ui.error(friendlyError(err))
      return false
    } finally {
      setBusy(false)
    }
  }

  const add = async (e) => {
    e.preventDefault()
    if (await run(() => lib.addCategory(name), `Category “${name.trim()}” added.`)) setName("")
  }

  const rename = async (e) => {
    e.preventDefault()
    const cat = lib.categories.find((c) => c.id === editing.id)
    if (await run(() => lib.renameCategory(cat, editing.name), "Category renamed.")) setEditing(null)
  }

  const remove = async (cat) => {
    const ok = await ui.confirm({
      title: `Delete “${cat.name}”?`,
      body: "The category is removed. It has no photos, so nothing else is affected.",
      confirmLabel: "Delete category",
      danger: true,
    })
    if (ok) await run(() => lib.deleteCategory(cat), "Category deleted.")
  }

  return (
    <section aria-labelledby="v2a-cats-title">
      <header className="v2a-pagehead">
        <h1 id="v2a-cats-title">Categories</h1>
        <p className="v2a-muted">Categories become the filter buttons on the gallery page.</p>
      </header>

      <form className="v2a-inline-form" onSubmit={add}>
        <label className="v2a-field v2a-field--grow">
          <span>New category</span>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="For example: Weddings" required />
        </label>
        <button type="submit" className="v2a-btn v2a-btn--primary" disabled={busy}>
          <Plus size={16} aria-hidden="true" /> Add category
        </button>
      </form>

      {lib.loading ? (
        <div className="v2a-center-block">
          <Spinner />
        </div>
      ) : lib.categories.length === 0 ? (
        <div className="v2a-empty">
          <p>No categories yet. Add your first one above, then you can upload photos into it.</p>
        </div>
      ) : (
        <ul className="v2a-catlist">
          {lib.categories.map((c) => {
            const count = lib.photos.filter((p) => p.category_id === c.id).length
            const isEditing = editing?.id === c.id
            return (
              <li key={c.id}>
                {isEditing ? (
                  <form className="v2a-catrow" onSubmit={rename}>
                    <label className="v2a-field v2a-field--grow">
                      <span className="v2a-sr">Category name</span>
                      <input type="text" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} autoFocus required />
                    </label>
                    <button type="submit" className="v2a-iconbtn" disabled={busy} aria-label="Save name">
                      <Check size={18} />
                    </button>
                    <button type="button" className="v2a-iconbtn" onClick={() => setEditing(null)} aria-label="Cancel renaming">
                      <X size={18} />
                    </button>
                  </form>
                ) : (
                  <div className="v2a-catrow">
                    <span className="v2a-catrow__name">{c.name}</span>
                    <span className="v2a-muted">
                      {count} photo{count === 1 ? "" : "s"}
                    </span>
                    <span className="v2a-spacer" />
                    <button type="button" className="v2a-btn v2a-btn--small" onClick={() => setEditing({ id: c.id, name: c.name })}>
                      <Pencil size={14} aria-hidden="true" /> Rename
                    </button>
                    <button
                      type="button"
                      className="v2a-btn v2a-btn--small v2a-btn--danger-ghost"
                      onClick={() => remove(c)}
                      disabled={count > 0}
                      title={count > 0 ? "Move or delete this category's photos first" : "Delete category"}
                    >
                      <Trash2 size={14} aria-hidden="true" /> Delete
                    </button>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

// ───────── account ─────────
export function AccountView({ lib, forceReset }) {
  const ui = useUi()
  const { session, logout } = useAuth()
  const [pw, setPw] = useState("")
  const [pw2, setPw2] = useState("")
  const [busy, setBusy] = useState(false)

  const change = async (e) => {
    e.preventDefault()
    if (pw.length < 8) return ui.error("Use at least 8 characters for the new password.")
    if (pw !== pw2) return ui.error("The two passwords don't match.")
    setBusy(true)
    const { error } = await supabase.auth.updateUser({ password: pw })
    setBusy(false)
    if (error) return ui.error(friendlyError(error))
    setPw("")
    setPw2("")
    ui.success("Password changed. Use the new one next time you sign in.")
  }

  return (
    <section aria-labelledby="v2a-account-title">
      <header className="v2a-pagehead">
        <h1 id="v2a-account-title">Account</h1>
        <p className="v2a-muted">Signed in as {session?.user?.email}</p>
      </header>

      {forceReset && (
        <p className="v2a-alert v2a-alert--ok" role="status">
          You followed a password reset link. Choose a new password below.
        </p>
      )}

      <div className="v2a-twocol">
        <form className="v2a-panel" onSubmit={change}>
          <h2>Change password</h2>
          <label className="v2a-field">
            <span>New password</span>
            <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" minLength={8} required />
          </label>
          <label className="v2a-field">
            <span>Type it again</span>
            <input type="password" value={pw2} onChange={(e) => setPw2(e.target.value)} autoComplete="new-password" minLength={8} required />
          </label>
          <button type="submit" className="v2a-btn v2a-btn--primary" disabled={busy}>
            {busy ? "Saving…" : "Change password"}
          </button>
        </form>

        <div className="v2a-panel">
          <h2>Where photos can appear</h2>
          <ul className="v2a-places">
            {PLACEMENTS.map((p) => (
              <li key={p.id}>
                <strong>{p.label}</strong>
                <span>{p.help}</span>
              </li>
            ))}
          </ul>
          <div className="v2a-links">
            <Link to="/" className="v2a-link" target="_blank">
              Open the site <ExternalLink size={14} aria-hidden="true" />
            </Link>
            <Link to="/gallery" className="v2a-link" target="_blank">
              Open the gallery <ExternalLink size={14} aria-hidden="true" />
            </Link>
          </div>
          <p className="v2a-hint">
            Display options: {lib.schemaOk ? "ready" : "one-time setup still needed (see the Upload screen)"}.
          </p>
        </div>
      </div>

      <button type="button" className="v2a-btn" onClick={logout}>
        Sign out
      </button>
    </section>
  )
}
