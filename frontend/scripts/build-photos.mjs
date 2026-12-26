// npm run photos
// Makes light WebP copies (480 / 960 / 1920 px) of every photo in the Supabase library and records
// their sizes in src/v2/data/photos.generated.json. Originals are only read, never changed.
// Existing focal points and light colours are kept; new photos start centred.
import { mkdir, readFile, writeFile } from "node:fs/promises"
import { loadEnvFile } from "node:process"
import { createClient } from "@supabase/supabase-js"
import sharp from "sharp"

loadEnvFile(new URL("../.env", import.meta.url))
const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY)
const OUT = new URL("../public/photos/", import.meta.url)
const MANIFEST = new URL("../src/v2/data/photos.generated.json", import.meta.url)
const WIDTHS = [480, 960, 1920]

await mkdir(OUT, { recursive: true })
const known = JSON.parse(await readFile(MANIFEST, "utf8").catch(() => "{}"))
const { data, error } = await supabase.from("photos").select("title, storage_path")
if (error) throw error

const manifest = {}
for (const { title, storage_path } of data) {
  const id = storage_path.split("/").pop().replace(/\.[^.]+$/, "")
  const { publicUrl } = supabase.storage.from("Photos").getPublicUrl(storage_path).data
  const res = await fetch(publicUrl)
  if (!res.ok) {
    console.warn(`skipped ${title || id}: HTTP ${res.status}`)
    if (known[id]) manifest[id] = known[id]
    continue
  }
  const source = Buffer.from(await res.arrayBuffer())
  const upright = await sharp(source).rotate().toBuffer({ resolveWithObject: true })
  const { width, height } = upright.info
  const widths = WIDTHS.filter((w) => w < width)
  if (widths.length < WIDTHS.length) widths.push(width)
  for (const w of widths) await sharp(upright.data).resize(w).webp({ quality: 82 }).toFile(new URL(`${id}-${w}.webp`, OUT).pathname.replace(/^\/([A-Za-z]:)/, "$1"))
  manifest[id] = { ...known[id], w: width, h: height, widths, focus: known[id]?.focus ?? [50, 50] }
  console.log(`${title || "Untitled"}  ${(source.length / 1e6).toFixed(1)} MB → ${widths.join(", ")} px`)
}
await writeFile(MANIFEST, JSON.stringify(manifest, null, 1))
