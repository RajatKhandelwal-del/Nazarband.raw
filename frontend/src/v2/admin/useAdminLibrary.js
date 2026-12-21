import { useCallback, useEffect, useRef, useState } from "react"
import { supabase } from "@/lib/supabase"
import { fetchLibrary, invalidateLibrary, probeSchema } from "../lib/photoStore"

function slugify(str) {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
}

// Maps friendly field names to database columns. Display options only go to the
// database once the one-time setup SQL has been run (`schemaOk`).
function toColumns(patch, schemaOk) {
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
  return cols
}

// Everything the admin screens need from Supabase: reading, uploading, editing, deleting.
export function useAdminLibrary() {
  const [state, setState] = useState({ loading: true, error: null, categories: [], photos: [], schemaOk: true })
  const alive = useRef(true)

  const refresh = useCallback(async () => {
    invalidateLibrary() // so the public pages re-read after any change
    try {
      const [lib, schemaOk] = await Promise.all([fetchLibrary(), probeSchema()])
      if (alive.current) setState({ loading: false, error: null, ...lib, schemaOk })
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

  const { photos, schemaOk } = state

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
    const { error } = await supabase
      .from("categories")
      .update({ name: trimmed, slug: slugify(trimmed) })
      .eq("id", category.id)
    if (error) throw error
    await refresh()
  }

  const deleteCategory = async (category) => {
    const count = photos.filter((p) => p.category_id === category.id).length
    if (count > 0) {
      throw new Error(`"${category.name}" still has ${count} photo${count === 1 ? "" : "s"}. Move or delete those first.`)
    }
    const { error } = await supabase.from("categories").delete().eq("id", category.id)
    if (error) throw error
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
  const uploadPhoto = async ({ blob, ext, contentType, categoryId, sortOrder, ...meta }) => {
    const path = `${categoryId}/${crypto.randomUUID()}.${ext}`
    const { error: uploadError } = await supabase.storage
      .from("Photos")
      .upload(path, blob, { cacheControl: "31536000", upsert: false, contentType })
    if (uploadError) throw uploadError

    const row = {
      storage_path: path,
      sort_order: sortOrder,
      ...toColumns({ categoryId, ...meta }, schemaOk),
    }
    const { error: insertError } = await supabase.from("photos").insert(row)
    if (insertError) {
      await supabase.storage.from("Photos").remove([path]) // don't leave orphan files behind
      throw insertError
    }
  }

  const updatePhotos = async (ids, patch) => {
    const cols = toColumns(patch, schemaOk)
    if (!Object.keys(cols).length) return
    const { error } = await supabase.from("photos").update(cols).in("id", ids)
    if (error) throw error
    await refresh()
  }

  const deletePhotos = async (list) => {
    const paths = list.map((p) => p.storage_path).filter(Boolean)
    if (paths.length) {
      const { error: storageError } = await supabase.storage.from("Photos").remove(paths)
      if (storageError) throw storageError
    }
    const { error } = await supabase.from("photos").delete().in("id", list.map((p) => p.id))
    if (error) throw error
    await refresh()
  }

  // Swap with the neighbouring photo in the same category (earlier / later).
  const movePhoto = async (photo, direction) => {
    const siblings = photos.filter((p) => p.category_id === photo.category_id)
    const idx = siblings.findIndex((p) => p.id === photo.id)
    const target = siblings[direction === "earlier" ? idx - 1 : idx + 1]
    if (!target) return
    const [a, b] = await Promise.all([
      supabase.from("photos").update({ sort_order: target.sort_order }).eq("id", photo.id),
      supabase.from("photos").update({ sort_order: photo.sort_order }).eq("id", target.id),
    ])
    if (a.error) throw a.error
    if (b.error) throw b.error
    await refresh()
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
    movePhoto,
  }
}
