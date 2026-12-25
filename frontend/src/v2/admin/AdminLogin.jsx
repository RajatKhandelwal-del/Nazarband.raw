import { useEffect, useState } from "react"
import { Link, Navigate, useNavigate } from "react-router-dom"
import { Eye, EyeOff } from "lucide-react"
import { supabase } from "@/lib/supabase"
import { useAuth } from "@/lib/AuthContext"
import { friendlyError } from "./schema"
import "../v2.css"
import "./admin.css"

// Sends signed-out visitors to the v2 sign-in page.
export function V2AdminGuard({ children }) {
  const { session, loading } = useAuth()
  if (loading) {
    return (
      <div className="v2 v2a v2a-center">
        <span className="v2a-spinner" role="status" aria-label="Checking your sign-in" />
      </div>
    )
  }
  if (!session) return <Navigate to="/admin/login" replace />
  return children
}

export default function V2AdminLogin() {
  const { login, session } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [show, setShow] = useState(false)
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (session) navigate("/admin", { replace: true })
  }, [session, navigate])

  const submit = async (e) => {
    e.preventDefault()
    setError("")
    setNotice("")
    setBusy(true)
    try {
      const { error: err } = await login(email.trim(), password)
      if (err) {
        setError(
          /invalid login/i.test(err.message)
            ? "That email and password don't match. Check them and try again."
            : friendlyError(err)
        )
      } else {
        navigate("/admin", { replace: true })
      }
    } catch (err) {
      setError(friendlyError(err))
    } finally {
      setBusy(false)
    }
  }

  const forgot = async () => {
    setError("")
    setNotice("")
    if (!email.trim()) {
      setError("Type your email address above, then choose “Forgot your password?” again.")
      return
    }
    setBusy(true)
    const { error: err } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/admin`,
    })
    setBusy(false)
    if (err) setError(friendlyError(err))
    else setNotice("If that email has an account, a reset link is on its way. Open it on this device.")
  }

  return (
    <div className="v2 v2a v2a-login">
      <aside className="v2a-login__side" aria-hidden="true">
        <img src={`${import.meta.env.BASE_URL}watermark-690.webp`} alt="" />
        <p>Add photos. Choose where they appear.</p>
      </aside>

      <main className="v2a-login__main">
        <form className="v2a-login__form" onSubmit={submit}>
          <h1>Sign in</h1>
          <p className="v2a-muted">Use the email and password for the Nazarband photo manager.</p>

          <label className="v2a-field">
            <span>Email address</span>
            <input
              type="email"
              value={email}
              autoComplete="username"
              inputMode="email"
              onChange={(e) => setEmail(e.target.value)}
              required
              autoFocus
            />
          </label>

          <label className="v2a-field">
            <span>Password</span>
            <span className="v2a-password">
              <input
                type={show ? "text" : "password"}
                value={password}
                autoComplete="current-password"
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button type="button" className="v2a-iconbtn" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"} aria-pressed={show}>
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </span>
          </label>

          {error && (
            <p className="v2a-alert" role="alert">
              {error}
            </p>
          )}
          {notice && (
            <p className="v2a-alert v2a-alert--ok" role="status">
              {notice}
            </p>
          )}

          <button type="submit" className="v2a-btn v2a-btn--primary v2a-btn--block" disabled={busy}>
            {busy ? "Signing in…" : "Sign in"}
          </button>

          <div className="v2a-login__links">
            <button type="button" className="v2a-link" onClick={forgot} disabled={busy}>
              Forgot your password?
            </button>
            <Link to="/" className="v2a-link">
              Back to the site
            </Link>
          </div>
        </form>
      </main>
    </div>
  )
}
