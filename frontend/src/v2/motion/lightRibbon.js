// Light painting. A real light tube has length: as it moves it sweeps a band of fine parallel lines
// that folds over itself and burns brighter where it slows down. Same idea here: every sample keeps
// the tube's position and direction, and the mesh is the surface swept between them.
import { Geometry, Mesh, Program } from "ogl"
import { hexToRgb } from "./gl"

const MAX = 260
const LIFE = 2.4 // seconds a stroke stays in the exposure
const SAND = ["#d2c1af", "#f3c98b", "#fff1d8"]

const vertex = /* glsl */ `#version 300 es
in vec2 position; in vec2 band; in float light;
out vec2 vBand; out float vLight;
void main() { vBand = band; vLight = light; gl_Position = vec4(position, 0.0, 1.0); }`

const fragment = /* glsl */ `#version 300 es
precision highp float;
in vec2 vBand; in float vLight;
uniform vec3 uA, uB, uC;
uniform vec4 uFace; // centre and radii of the sitter's head, in pixels
out vec4 o;
void main() {
  float v = vBand.x;
  float f = v * 22.0;
  float line = pow(0.5 + 0.5 * cos(f * 6.2831853), 2.5);
  line = mix(line, 0.32, smoothstep(0.25, 0.8, fwidth(f)));       // too fine to draw: average it
  float edge = exp(-v * 26.0) + exp(-(1.0 - v) * 26.0);           // the tube's ends burn hotter
  float s = fract(vBand.y * 0.42 + v * 0.35);
  vec3 col = s < 0.5 ? mix(uA, uB, smoothstep(0.1, 0.4, s)) : mix(uB, uC, smoothstep(0.6, 0.9, s));
  col = mix(col, uA, smoothstep(0.92, 1.0, s));
  vec3 c = col * (0.26 + 0.95 * line) + mix(col, vec3(1.0), 0.7) * (edge * 1.1 + pow(line, 3.0) * 0.28);
  // light travels behind the sitter, as it does in the studio
  c *= vLight * smoothstep(0.75, 1.45, length((gl_FragCoord.xy - uFace.xy) / uFace.zw));
  o = vec4(c, max(c.r, max(c.g, c.b)));
}`

export function createRibbon(gl) {
  const position = new Float32Array(MAX * 4)
  const band = new Float32Array(MAX * 4)
  const light = new Float32Array(MAX * 2)
  const index = new Uint16Array((MAX - 1) * 6)
  for (let i = 0; i < MAX - 1; i++) index.set([i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3], i * 6)
  const geometry = new Geometry(gl, {
    position: { size: 2, data: position, usage: gl.DYNAMIC_DRAW },
    band: { size: 2, data: band, usage: gl.DYNAMIC_DRAW },
    light: { size: 1, data: light, usage: gl.DYNAMIC_DRAW },
    index: { data: index },
  })
  const colours = SAND.map(hexToRgb)
  const program = new Program(gl, {
    vertex, fragment, transparent: true, depthTest: false, depthWrite: false, cullFace: false,
    uniforms: { uA: { value: colours[0] }, uB: { value: colours[1] }, uC: { value: colours[2] }, uFace: { value: [-9, -9, 1, 1] } },
  })
  program.setBlendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR) // "screen": light adds up but never clips hard
  const mesh = new Mesh(gl, { geometry, program, frustumCulled: false })
  mesh.visible = false

  let pts = []
  let travelled = 0

  return {
    mesh,
    setColours(hexes) {
      const [a, b, c] = (hexes?.length ? hexes : SAND).map(hexToRgb)
      const u = program.uniforms
      u.uA.value = a
      u.uB.value = b ?? a
      u.uC.value = c ?? b ?? a
    },
    // `at` is the photo's focal point as [x, y] fractions from the bottom left. With a cover crop
    // around that point it lands on the same fraction of the screen.
    setFace(at, width, height) {
      program.uniforms.uFace.value = at ? [at[0] * width, at[1] * height, height * 0.16, height * 0.2] : [-9, -9, 1, 1]
    },
    // Lift the pen: the next sample starts a new stroke.
    lift() {
      const last = pts.at(-1)
      if (last) last.end = true
    },
    add(x, y, time, angle, length) {
      const last = pts.at(-1)
      const joined = last && !last.end
      const step = joined ? Math.hypot(x - last.x, y - last.y) : 0
      if (joined && step < 2) return
      const speed = joined ? step / Math.max(0.004, time - last.time) : 0
      travelled += step / 260
      // the same light spread over more distance is dimmer
      const energy = joined ? Math.min(1.25, 0.6 + 520 / (speed + 380)) : 0
      pts.push({ x, y, time, energy, s: travelled, tx: Math.cos(angle) * length * 0.5, ty: Math.sin(angle) * length * 0.5 })
      if (pts.length > MAX) pts = pts.slice(-MAX)
    },
    update(now, w, h) {
      while (pts.length && now - pts[0].time > LIFE) pts.shift()
      mesh.visible = pts.length > 1
      if (!mesh.visible) return
      pts.forEach((p, i) => {
        const age = (now - p.time) / LIFE
        const tail = Math.min(1, i / 8)
        const a = p.end || pts[i - 1]?.end ? 0 : p.energy * tail * (1 - age) ** 1.4
        for (let k = 0; k < 2; k++) {
          const sgn = k ? 1 : -1
          position[i * 4 + k * 2] = ((p.x + p.tx * sgn) / w) * 2 - 1
          position[i * 4 + k * 2 + 1] = 1 - ((p.y + p.ty * sgn) / h) * 2
          band[i * 4 + k * 2] = k
          band[i * 4 + k * 2 + 1] = p.s
          light[i * 2 + k] = a
        }
      })
      for (const key of ["position", "band", "light"]) geometry.attributes[key].needsUpdate = true
      geometry.setDrawRange(0, (pts.length - 1) * 6)
    },
  }
}
