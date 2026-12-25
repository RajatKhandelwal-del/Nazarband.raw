import { useCallback, useEffect, useRef, useState } from "react"
import { supabase } from "@/lib/supabase"
import { fetchLibrary, invalidateLibrary, probeSchema, variantPath } from "../lib/photoStore"

// Letters of any script count, so "शादी" gets a real slug and not an empty one.
function slugify(str) {
  const slug = str
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, "-")
    .replace(/(^-|-$)/g, "")
  return slug || `category-${Date.now().toString(36)}`
}

// Row-level security doesn't raise an error when it blocks an update or delete: it just matches no
// rows. Asking for the ids back is the only way to know the change really happened.
function mustTouch({ data, error }, expected = 1) {
  if (error) throw error
  if ((data?.length ?? 0) < expected) throw new Error("Nothing changed")
}

// Maps friendly field names to database columns. Display options only go to the
// database once the one-time setup SQL has been run (`schemaOk`).
function toColumns(patch, schemaOk, extrasOk) {
  const cols = {}
  if ("title" in patch) cols.title = patch.title?.trim() || null
  if ("categoryId" in patch) cols.category_id = patch.categoryId
  if ("featured" in patch) cols.is_featured = !!patch.featured
  if ("sortOrder" in patch) cols.sort_order = patch.sortOrder
  if (schemaOk) {
    if ("size" in patch) cols.display_size = patch.size
    if ("orientation" in patch) cols.orientation = patch.orientation
    if ("placements" in patch) cols.placements = patch.placements
    if ("width" in patch) cols.width = patch.width
    if ("height" in patch) cols.height = patch.height
  }
  if (extrasOk) {
    if (patch.focus) [cols.focus_x, cols.focus_y] = patch.focus.map(Math.round)
    if (patch.webWidths) cols.web_widths = patch.webWidths
  }
  return cols
}

// Everything the admin screens need from Supabase: reading, uploading, editing, deleting.
export function useAdminLibrary() {
  const [state, setState] = useState({ loading: true, error: null, categories: [], photos: [], schemaOk: true, extrasOk: true })
  const alive = useRef(true)

  const refresh = useCallback(async () => {
    invalidateLibrary() // so the public pages re-read after any change
    try {
      const [lib, has] = await Promise.all([fetchLibrary(), probeSchema()])
      if (alive.current) setState({ loading: false, error: null, ...lib, schemaOk: has.display, extrasOk: has.extras })
    } catch (err) {
      if (alive.current) setState((s) => ({ ...s, loading: false, error: err.message }))
    }
  }, [])

  useEffect(() => {
    alive.current = true
    const id = window.setTimeout(() => void refresh(), 0)
    return () => {
      alive.current = false
      window.clearTimeout(id)
    }
  }, [refresh])

  const { photos, schemaOk, extrasOk } = state

  // ── categories ──
  const addCategory = async (name) => {
    const trimmed = name.trim()
    if (!trimmed) throw new Error("Type a name for the category first.")
    const { error } = await supabase.from("categories").insert({ name: trimmed, slug: slugify(trimmed) })
    if (error) throw error
    await refresh()
  }

  const renameCategory = async (category, name) => {
    const trimmed = name.trim()
    if (!trimmed) throw new Error("Type a name for the category first.")
    mustTouch(await supabase.from("categories").update({ name: trimmed, slug: slugify(trimmed) }).eq("id", category.id).select("id"))
    await refresh()
  }

  const deleteCategory = async (category) => {
    const count = photos.filter((p) => p.category_id === category.id).length
    if (count > 0) {
      throw new Error(`"${category.name}" still has ${count} photo${count === 1 ? "" : "s"}. Move or delete those first.`)
    }
    mustTouch(await supabase.from("categories").delete().eq("id", category.id).select("id"))
    await refresh()
  }

  // ── photos ──
  const nextSortOrders = (count, first) => {
    const orders = photos.map((p) => p.sort_order ?? 0)
    if (first) {
      const min = orders.length ? Math.min(...orders) : 1
      return Array.from({ length: count }, (_, i) => min - count + i)
    }
    const max = orders.length ? Math.max(...orders) : 0
    return Array.from({ length: count }, (_, i) => max + 1 + i)
  }

  // Uploads one prepared photo (see imageTools.prepareImage). Call refresh() after a batch.
  // `copies` are smaller versions; if one fails the photo still goes up without it.
  const uploadPhoto = async ({ blob, ext, contentType, copies = [], categoryId, sortOrder, ...meta }) => {
    const bucket = supabase.storage.from("Photos")
    const path = `${categoryId}/${crypto.randomUUID()}.${ext}`
    const options = { cacheControl: "31536000", upsert: false }
    const { error: uploadError } = await bucket.upload(path, blob, { ...options, contentType })
    if (uploadError) throw uploadError

    const webWidths = []
    if (extrasOk) {
      for (const c of copies) {
        const { error } = await bucket.upload(variantPath(path, c.width), c.blob, { ...options, contentType: "image/webp" })
        if (!error) webWidths.push(c.width)
      }
    }

    const row = {
      storage_path: path,
      sort_order: sortOrder,
      ...toColumns({ categoryId, ...meta, webWidths }, schemaOk, extrasOk),
    }
    const { error: insertError } = await supabase.from("photos").insert(row)
    if (insertError) {
      await bucket.remove([path, ...webWidths.map((w) => variantPath(path, w))]) // don't leave orphan files behind
      throw insertError
    }
  }

  const updatePhotos = async (ids, patch) => {
    const cols = toColumns(patch, schemaOk, extrasOk)
    if (!Object.keys(cols).length || !ids.length) return
    mustTouch(await supabase.from("photos").update(cols).in("id", ids).select("id"), ids.length)
    await refresh()
  }

  // Database rows first: if that is refused, the files are still there and nothing is broken.
  const deletePhotos = async (list) => {
    mustTouch(await supabase.from("photos").delete().in("id", list.map((p) => p.id)).select("id"), list.length)
    const paths = list.flatMap((p) => (p.storage_path ? [p.storage_path, ...(p.web_widths ?? []).map((w) => variantPath(p.storage_path, w))] : []))
    if (paths.length) await supabase.storage.from("Photos").remove(paths) // a leftover file is harmless
    await refresh()
  }

  // Puts the given photos in this order. They trade places among themselves; every other photo keeps
  // its position. Older photos can share an order number, and then the whole list is renumbered.
  const reorder = async (ordered) => {
    const moving = new Set(ordered.map((p) => p.id))
    const queue = [...ordered]
    const next = photos.map((p) => (moving.has(p.id) ? queue.shift() : p))
    const numbers = photos.map((p) => p.sort_order)
    const clean = numbers.every((n, i) => n != null && (i === 0 || n > numbers[i - 1]))
    const changes = next
      .map((p, i) => ({ id: p.id, from: p.sort_order, to: clean ? numbers[i] : i + 1 }))
      .filter((c) => c.from !== c.to)
    if (!changes.length) return
    setState((s) => ({ ...s, photos: next })) // show it straight away
    try {
      for (let i = 0; i < changes.length; i += 6) {
        const results = await Promise.all(
          changes.slice(i, i + 6).map((c) => supabase.from("photos").update({ sort_order: c.to }).eq("id", c.id).select("id"))
        )
        results.forEach((r) => mustTouch(r))
      }
    } finally {
      await refresh() // on failure this also puts the old order back on screen
    }
  }

  return {
    ...state,
    refresh,
    nextSortOrders,
    addCategory,
    renameCategory,
    deleteCategory,
    uploadPhoto,
    updatePhotos,
    deletePhotos,
    reorder,
  }
}
