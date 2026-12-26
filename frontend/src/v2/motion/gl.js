// WebGL pieces shared by the hero and the panning strip (OGL, ~30 KB).
import { Renderer, Texture } from "ogl"

// Creates a renderer with its own canvas inside `host`, or null when WebGL2 isn't available.
export function createStage(host, { alpha = false, dpr = 1.5 } = {}) {
  let renderer
  try {
    renderer = new Renderer({ alpha, dpr: Math.min(window.devicePixelRatio || 1, dpr), webgl: 2, premultipliedAlpha: true, powerPreference: "high-performance" })
    if (!renderer.isWebgl2) return null
  } catch {
    return null
  }
  const { gl } = renderer
  gl.clearColor(0, 0, 0, alpha ? 0 : 1)
  host.appendChild(gl.canvas)
  gl.canvas.setAttribute("aria-hidden", "true")
  const size = { w: 1, h: 1 }
  const fit = () => {
    size.w = host.clientWidth || 1
    size.h = host.clientHeight || 1
    renderer.setSize(size.w, size.h)
  }
  fit()
  const ro = new ResizeObserver(fit)
  ro.observe(host)
  return {
    renderer,
    gl,
    size,
    destroy() {
      ro.disconnect()
      gl.canvas.remove()
      gl.getExtension("WEBGL_lose_context")?.loseContext()
    },
  }
}

// Loads a photo into a texture. Rejects if the image fails or the browser won't share its pixels.
export async function loadTexture(gl, url) {
  const img = new Image()
  img.crossOrigin = "anonymous"
  img.src = url
  await img.decode()
  const texture = new Texture(gl, { image: img, generateMipmaps: false, minFilter: gl.LINEAR })
  texture.update() // upload now, not in the middle of a transition
  return { texture, size: [img.naturalWidth, img.naturalHeight] }
}

// background-size: cover with a focal point, plus the directional smear a dragged shutter leaves.
export const SHADER_LIB = /* glsl */ `
vec2 coverUv(vec2 uv, vec2 box, vec2 img, vec2 focus, float zoom) {
  float b = box.x / box.y, i = img.x / img.y;
  vec2 s = (b > i ? vec2(1.0, i / b) : vec2(b / i, 1.0)) / zoom;
  return (1.0 - s) * focus + uv * s;
}
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float luma(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }
// Averages the photo along dir. Highlights weigh more, so lights draw streaks and shadows stay quiet.
vec3 drag(sampler2D t, vec2 uv, vec2 dir, float n) {
  float d = hash(gl_FragCoord.xy);
  vec3 sum = vec3(0.0);
  float total = 0.0;
  for (float i = 0.0; i < n; i++) {
    float k = (i + d) / n;
    vec3 c = texture(t, clamp(uv + dir * k, 0.001, 0.999)).rgb;
    float w = (1.0 - 0.55 * k) * (0.35 + 2.6 * pow(luma(c), 1.6));
    sum += c * w;
    total += w;
  }
  return sum / total;
}
`

export const hexToRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
