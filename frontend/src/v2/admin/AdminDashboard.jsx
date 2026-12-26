import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { ExternalLink, FolderOpen, Images, LayoutTemplate, LogOut, Upload, UserRound } from "lucide-react"
import { supabase } from "@/lib/supabase"
import { useAuth } from "@/lib/AuthContext"
import { useAdminLibrary } from "./useAdminLibrary"
import { UiProvider } from "./ui"
import UploadView from "./UploadView"
import LibraryView from "./LibraryView"
import PlacesView from "./PlacesView"
import { AccountView, CategoriesView, SetupNotice } from "./OtherViews"
import "../v2.css"
import "./admin.css"

// If the page was opened from a "reset my password" email, Supabase puts type=recovery in the
// URL. Read it once, as early as possible, before the client tidies the address bar.
const OPENED_FROM_RESET_EMAIL = typeof window !== "undefined" && /type=recovery/.test(window.location.hash)

const TABS = [
  { id: "upload", label: "Upload", Icon: Upload },
  { id: "library", label: "Library", Icon: Images },
  { id: "places", label: "Home page", Icon: LayoutTemplate },
  { id: "categories", label: "Categories", Icon: FolderOpen },
  { id: "account", label: "Account", Icon: UserRound },
]

function Dashboard() {
  const { logout } = useAuth()
  const lib = useAdminLibrary()
  const [view, setView] = useState(OPENED_FROM_RESET_EMAIL ? "account" : "upload")
  const [resetting, setResetting] = useState(OPENED_FROM_RESET_EMAIL)

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setResetting(true)
        setView("account")
      }
    })
    return () => data.subscription.unsubscribe()
  }, [])

  const counts = { library: lib.photos.length, categories: lib.categories.length }

  return (
    <div className="v2 v2a">
      <a className="v2-skip" href="#v2a-main">
        Skip to content
      </a>

      <header className="v2a-top">
        <div className="v2a-top__inner">
          <Link to="/" className="v2a-logo" aria-label="Nazarband site">
            <img src={`${import.meta.env.BASE_URL}watermark-690.webp`} alt="Nazarband" />
          </Link>

          <nav className="v2a-tabs" aria-label="Photo manager">
            {TABS.map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                className={`v2a-tab ${view === id ? "is-on" : ""}`}
                aria-current={view === id ? "page" : undefined}
                onClick={() => setView(id)}
              >
                <Icon size={18} aria-hidden="true" />
                <span>{label}</span>
                {counts[id] > 0 && <small>{counts[id]}</small>}
              </button>
            ))}
          </nav>

          <div className="v2a-top__side">
            <Link to="/gallery" target="_blank" className="v2a-link">
              View site <ExternalLink size={14} aria-hidden="true" />
            </Link>
            <button type="button" className="v2a-iconbtn" onClick={logout} aria-label="Sign out" title="Sign out">
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </header>

      <main id="v2a-main" className="v2a-main">
        {!lib.loading && !(lib.schemaOk && lib.extrasOk) && !lib.error && <SetupNotice update={lib.schemaOk} />}

        {/* The upload screen stays mounted so a half-finished batch isn't lost when switching tabs. */}
        <div hidden={view !== "upload"}>
          <UploadView lib={lib} goTo={setView} />
        </div>
        {view === "library" && <LibraryView lib={lib} goTo={setView} />}
        {view === "places" && <PlacesView lib={lib} goTo={setView} />}
        {view === "categories" && <CategoriesView lib={lib} />}
        {view === "account" && <AccountView lib={lib} forceReset={resetting} />}
      </main>
    </div>
  )
}

export default function V2AdminDashboard() {
  return (
    <UiProvider>
      <Dashboard />
    </UiProvider>
  )
}
