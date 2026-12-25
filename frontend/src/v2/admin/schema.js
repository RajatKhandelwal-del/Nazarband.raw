// One-time database setup for the size / orientation / "show on" options.
// Run it once in Supabase → SQL Editor. Safe to run twice. Also saved as supabase/photo-display-columns.sql.
export const SETUP_SQL = `alter table public.photos
  add column if not exists orientation text check (orientation in ('portrait', 'landscape', 'square')),
  add column if not exists display_size text not null default 'medium' check (display_size in ('small', 'medium', 'large')),
  add column if not exists placements text[],
  add column if not exists width integer,
  add column if not exists height integer,
  add column if not exists focus_x smallint check (focus_x between 0 and 100),
  add column if not exists focus_y smallint check (focus_y between 0 and 100),
  add column if not exists web_widths integer[];

-- make the new columns visible to the API straight away
notify pgrst, 'reload schema';
`

// Link to this project's SQL editor, built from the public project URL.
export function sqlEditorUrl() {
  try {
    const ref = new URL(import.meta.env.VITE_SUPABASE_URL).hostname.split(".")[0]
    return `https://supabase.com/dashboard/project/${ref}/sql/new`
  } catch {
    return "https://supabase.com/dashboard"
  }
}

// Turn database / network errors into something a non-technical person can act on.
export function friendlyError(err) {
  const msg = (err?.message ?? String(err ?? "")).trim()
  if (/row-level security|permission denied/i.test(msg)) {
    return "Supabase didn't allow this change. Check you're signed in with the admin account."
  }
  if (/failed to fetch|networkerror|load failed/i.test(msg)) {
    return "Couldn't reach the server. Check your internet connection and try again."
  }
  if (/^nothing changed/i.test(msg)) {
    return "Nothing was saved. Supabase ignored the change, which usually means this account isn't allowed to edit photos."
  }
  if (/duplicate key|already exists/i.test(msg)) return "That name is already used. Pick a different one."
  if (/payload too large|exceeded the maximum/i.test(msg)) return "That file is too large to upload. Try a smaller photo."
  return msg || "Something went wrong. Try again."
}
