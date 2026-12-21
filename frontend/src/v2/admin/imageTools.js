import { orientationOf } from "../lib/photoStore"

export const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"]
export const MAX_FILE_MB = 30

// Natural size of the photo as it should look (phone EXIF rotation applied).
export async function readDimensions(file) {
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" })
  const dims = { width: bmp.width, height: bmp.height }
  bmp.close?.()
  return dims
}

export function rotatedDimensions({ width, height }, rotation) {
  return rotation % 180 === 0 ? { width, height } : { width: height, height: width }
}

export function orientationAfterRotation(dims, rotation) {
  const d = rotatedDimensions(dims, rotation)
  return orientationOf(d.width, d.height)
}

function toBlob(canvas, type, quality) {
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Couldn't process this photo."))), type, quality)
  )
}

// Rotates and (optionally) shrinks a photo to a web-friendly JPEG. Large camera files are
// scaled down to `maxEdge` pixels on the long side, which keeps pages fast.
export async function prepareImage(file, { rotation = 0, optimise = true, maxEdge = 2400, quality = 0.86 } = {}) {
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" })
  try {
    const out = rotatedDimensions({ width: bmp.width, height: bmp.height }, rotation)

    // Untouched original: no rotation and no optimising requested.
    if (!optimise && rotation === 0) {
      const ext = (file.name.split(".").pop() || "jpg").toLowerCase()
      return { blob: file, ...out, ext, contentType: file.type || "image/jpeg" }
    }

    const scale = optimise ? Math.min(1, maxEdge / Math.max(out.width, out.height)) : 1
    const cw = Math.max(1, Math.round(out.width * scale))
    const ch = Math.max(1, Math.round(out.height * scale))

    const canvas = document.createElement("canvas")
    canvas.width = cw
    canvas.height = ch
    const ctx = canvas.getContext("2d")
    ctx.fillStyle = "#ffffff"
    ctx.fillRect(0, 0, cw, ch)
    ctx.translate(cw / 2, ch / 2)
    ctx.rotate((rotation * Math.PI) / 180)
    ctx.imageSmoothingQuality = "high"
    const dw = bmp.width * scale
    const dh = bmp.height * scale
    ctx.drawImage(bmp, -dw / 2, -dh / 2, dw, dh)

    const blob = await toBlob(canvas, "image/jpeg", quality)
    return { blob, width: cw, height: ch, ext: "jpg", contentType: "image/jpeg" }
  } finally {
    bmp.close?.()
  }
}

export function titleFromFilename(name) {
  return name
    .replace(/\.[^.]+$/, "")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^(img|dsc|pxl|image|photo)\s*\d+$/i, "") // camera names like IMG_4021 aren't titles
}

export function formatBytes(n) {
  if (n < 1024 * 1024) return `${Math.max(1, Math.round(n / 1024))} KB`
  return `${(n / 1024 / 1024).toFixed(1)} MB`
}
