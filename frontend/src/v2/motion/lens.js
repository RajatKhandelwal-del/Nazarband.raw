// The lens in the opening sequence, modelled in code: barrel, ribbed focus ring, engraved front ring,
// coated glass and a nine-blade iris that really opens. The iris is a hole in the canvas, so the page
// underneath is what you see through it. Loaded on demand; nothing here runs after the intro.
import * as THREE from "three"

const HOLE = 0.78 // aperture radius when fully open
const BLADES = 9
const PIVOT = 0.95
const SHUT = 2 * Math.asin(HOLE / (2 * PIVOT)) // blade angle that brings the edges to the centre
const FRONT = 1.62 // outer radius of the barrel

// ───────── painted and engraved surfaces ─────────
function canvas(w, h, draw) {
  const c = document.createElement("canvas")
  c.width = w
  c.height = h
  draw(c.getContext("2d"), w, h)
  return c
}
const texture = (c, colour = true) => {
  const t = new THREE.CanvasTexture(c)
  if (colour) t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

// Letters set around a circle, reading clockwise, centred on `at` (0 = top).
function ringText(g, text, cx, cy, r, at, spacing = 0) {
  const widths = [...text].map((ch) => g.measureText(ch).width + spacing)
  let a = at - widths.reduce((s, w) => s + w, 0) / r / 2
  ;[...text].forEach((ch, i) => {
    const half = widths[i] / r / 2
    a += half
    g.save()
    g.translate(cx + Math.sin(a) * r, cy - Math.cos(a) * r)
    g.rotate(a)
    g.fillText(ch, 0, 0)
    g.restore()
    a += half
  })
}

function frontRingCanvases(size) {
  const paint = (ground, name, detail) =>
    canvas(size, size, (g) => {
      const u = size / 2048
      g.fillStyle = ground
      g.fillRect(0, 0, size, size)
      g.textAlign = "center"
      g.textBaseline = "middle"
      const r = 0.862 * (size / 2) // middle of the ring
      g.fillStyle = name
      g.font = `700 ${176 * u}px "Saira Condensed", sans-serif`
      ringText(g, "NAZARBAND", size / 2, size / 2, r, 0, 34 * u)
      g.fillStyle = detail
      g.font = `500 ${84 * u}px "Saira Condensed", sans-serif`
      ringText(g, "50 mm", size / 2, size / 2, r, 1.5, 9 * u)
      ringText(g, "1 : 1.4", size / 2, size / 2, r, -1.5, 9 * u)
      ringText(g, "⌀ 58", size / 2, size / 2, r, Math.PI, 9 * u)
    })
  return { colour: paint("#1b1d1f", "#fff6e6", "#d2c1af"), depth: paint("#ffffff", "#000000", "#000000") }
}

function scaleCanvas() {
  return canvas(4096, 256, (g, w, h) => {
    g.fillStyle = "#101112"
    g.fillRect(0, 0, w, h)
    g.textAlign = "center"
    g.textBaseline = "middle"
    const marks = ["0.45", "0.6", "0.8", "1", "1.5", "2", "3", "5", "10", "∞"]
    marks.forEach((m, i) => {
      const x = ((i + 0.5) / marks.length) * w
      g.fillStyle = "#f4ead9"
      g.font = '600 118px "Saira Condensed", sans-serif'
      g.fillText(m, x, h * 0.42)
      g.fillStyle = "#f7a42c"
      g.fillRect(x - 5, h * 0.76, 10, h * 0.24)
      for (let k = 1; k < 5; k++) {
        g.fillStyle = "#8d8478"
        g.fillRect(x + (k * w) / marks.length / 5 - 3, h * 0.86, 6, h * 0.14)
      }
    })
  })
}

// ───────── the studio the metal reflects ─────────
function studio(renderer) {
  const scene = new THREE.Scene()
  const panel = (hex, power, w, h, x, y, z) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(power), side: THREE.DoubleSide }))
    m.position.set(x, y, z)
    m.lookAt(0, 0, 0)
    scene.add(m)
  }
  scene.background = new THREE.Color("#050506")
  panel("#fff4e4", 9, 7, 2.2, 0, 7, 2) // overhead softbox
  panel("#dfe9ff", 7, 1.1, 8, -7, 1, 3) // cool strip
  panel("#f79a2c", 9, 1.0, 7, 7, 0, 1.5) // tungsten strip, the light-painting tube
  panel("#ffffff", 2.2, 5, 3, 2, -1, 9) // weak front fill
  panel("#ff3a1c", 2.5, 3, 1, -3, -7, 2)
  const pmrem = new THREE.PMREMGenerator(renderer)
  const env = pmrem.fromScene(scene, 0.015).texture
  pmrem.dispose()
  return env
}

// ───────── glass: only its reflections are drawn, added over whatever is behind ─────────
function glass(radius, bulge, z, tint, strength) {
  const R = (radius * radius + bulge * bulge) / (2 * Math.abs(bulge))
  const geo = new THREE.SphereGeometry(R, 72, 24, 0, Math.PI * 2, 0, Math.asin(Math.min(1, radius / R)))
  geo.rotateX(Math.PI / 2)
  geo.translate(0, 0, -R + Math.abs(bulge))
  const material = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
    blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    uniforms: { uTint: { value: new THREE.Color(tint) }, uPower: { value: strength }, uTurn: { value: 0 }, uFade: { value: 1 } },
    vertexShader: `varying vec3 vN, vP;
      void main() { vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying vec3 vN, vP; uniform vec3 uTint; uniform float uPower, uTurn, uFade;
      float box(vec3 r, vec3 c, vec3 u, vec2 s) {
        vec3 v = normalize(cross(c, u)); u = cross(v, c);
        float d = dot(r, c); if (d <= 0.0) return 0.0;
        vec2 q = abs(vec2(dot(r, v), dot(r, u)) / d) - s;
        return 1.0 - smoothstep(-0.13, 0.06, length(max(q + 0.06, 0.0)) - 0.06 + min(max(q.x, q.y) + 0.06, 0.0));
      }
      void main() {
        vec3 V = normalize(cameraPosition - vP), N = normalize(vN);
        if (dot(N, V) < 0.0) N = -N;
        vec3 r = reflect(-V, N);
        float c = cos(uTurn), s = sin(uTurn);
        r.xz = mat2(c, -s, s, c) * r.xz;
        float f = 0.05 + 0.95 * pow(1.0 - max(dot(N, V), 0.0), 4.0);
        float top = box(r, normalize(vec3(-0.35, 0.8, 0.62)), vec3(0, 0, 1), vec2(0.34, 0.17));
        float side = box(r, normalize(vec3(0.85, 0.1, 0.55)), vec3(0, 1, 0), vec2(0.09, 0.7));
        float low = box(r, normalize(vec3(-0.6, -0.6, 0.6)), vec3(0, 1, 0), vec2(0.22, 0.1));
        vec3 col = mix(uTint, vec3(1.0), 0.35) * top * 0.5 + vec3(1.0, 0.66, 0.28) * side * 0.5 + uTint.bgr * low * 0.25;
        col += uTint * (f * 0.3 + 0.018); // the coating's own colour
        gl_FragColor = vec4(col * uPower * uFade, 0.0);
      }`,
  })
  const mesh = new THREE.Mesh(geo, material)
  if (bulge < 0) mesh.scale.z = -1
  mesh.position.z = z
  mesh.renderOrder = 10
  return mesh
}

// ───────── iris ─────────
function iris(small) {
  const group = new THREE.Group()
  // Inner edge = the full aperture circle, so nine open blades leave a clean round hole and turning
  // them slides nine arcs across it: that is what makes the polygon.
  const shape = new THREE.Shape()
  const [from, to, outer] = [-0.1, 2.2, HOLE + 0.42] // span and width found numerically: no gaps at any opening
  shape.absarc(0, 0, HOLE, from, to, false)
  shape.absarc(0, 0, outer, to, from, true)
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.005, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.002, bevelSegments: 1, curveSegments: small ? 40 : 72 })
  geo.translate(-PIVOT, 0, 0) // origin at the pivot pin
  const blades = []
  for (let i = 0; i < BLADES; i++) {
    const shade = 0.085 + (i % 3) * 0.02
    const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(shade, shade, shade * 1.06), metalness: 0.9, roughness: 0.34, side: THREE.DoubleSide })
    const spoke = new THREE.Group()
    spoke.rotation.z = (i / BLADES) * Math.PI * 2
    const pin = new THREE.Group()
    pin.position.x = PIVOT
    pin.rotation.y = 0.0
    pin.rotation.x = 0.05 // each blade leans over the next, all the way round
    const blade = new THREE.Mesh(geo, mat)
    pin.add(blade)
    spoke.add(pin)
    group.add(spoke)
    blades.push(blade)
  }
  group.userData.set = (open) => blades.forEach((b) => (b.rotation.z = SHUT * 1.03 * (1 - open)))
  group.userData.set(0)
  return group
}

function lathe(points, material, segments) {
  // profile is [radius, z]; lathe spins around y, so stand it up along z afterwards
  const geo = new THREE.LatheGeometry(points.map(([r, z]) => new THREE.Vector2(r, z)), segments)
  geo.rotateX(Math.PI / 2)
  return new THREE.Mesh(geo, material)
}

function buildLens({ small, logo }) {
  const lens = new THREE.Group()
  const seg = small ? 96 : 180
  const metal = new THREE.MeshStandardMaterial({ color: "#33363a", metalness: 0.92, roughness: 0.34, side: THREE.DoubleSide })
  const satin = new THREE.MeshStandardMaterial({ color: "#3d4146", metalness: 0.95, roughness: 0.22, side: THREE.DoubleSide })
  const matte = new THREE.MeshStandardMaterial({ color: "#101113", metalness: 0.3, roughness: 0.7, side: THREE.DoubleSide })
  const rubber = new THREE.MeshStandardMaterial({ color: "#1b1c1e", metalness: 0.1, roughness: 0.5 })
  const steel = new THREE.MeshStandardMaterial({ color: "#b9bbbd", metalness: 1, roughness: 0.22, side: THREE.DoubleSide })
  const amber = new THREE.MeshStandardMaterial({ color: "#f7a42c", metalness: 0.3, roughness: 0.35, emissive: "#c96a08", emissiveIntensity: 0.5 })

  // outside
  lens.add(lathe([[1.2, -2.32], [1.24, -2.32], [1.24, -2.1], [1.36, -2.1], [1.36, -2.02]], steel, seg)) // mount
  lens.add(lathe([[1.36, -2.02], [1.43, -1.98], [1.46, -1.9], [1.46, -0.82], [1.5, -0.78], [1.5, -0.72]], metal, seg)) // rear barrel
  const line = new THREE.Mesh(new THREE.TorusGeometry(1.475, 0.022, 12, seg), amber)
  line.position.z = -1.9
  lens.add(line)
  lens.add(lathe([[1.5, 0.52], [1.56, 0.56], [FRONT, 0.62], [FRONT, 0.9], [FRONT - 0.03, 0.95], [1.53, 0.95]], satin, seg)) // front barrel
  // filter thread, then the recess that carries the engraved ring
  const thread = []
  for (let i = 0; i <= 12; i++) thread.push([1.53 - (i % 2) * 0.022, 0.95 - i * 0.016])
  lens.add(lathe(thread, satin, seg))

  // focus ring: distance scale plus rubber ribs; it turns as one piece
  const ring = new THREE.Group()
  const scale = new THREE.Mesh(
    new THREE.CylinderGeometry(1.52, 1.52, 0.36, seg, 1, true),
    new THREE.MeshStandardMaterial({ map: texture(scaleCanvas()), metalness: 0.5, roughness: 0.4 })
  )
  scale.rotation.x = Math.PI / 2
  scale.position.z = -0.53
  ring.add(scale)
  ring.add(lathe([[1.5, -0.34], [1.55, -0.33], [1.55, 0.5], [1.5, 0.52]], rubber, seg))
  const ribs = small ? 64 : 96
  const rib = new THREE.InstancedMesh(new THREE.BoxGeometry(0.055, 0.058, 0.72), rubber, ribs)
  const dummy = new THREE.Object3D()
  for (let i = 0; i < ribs; i++) {
    const a = (i / ribs) * Math.PI * 2
    dummy.position.set(Math.cos(a) * 1.565, Math.sin(a) * 1.565, 0.085)
    dummy.rotation.z = a
    dummy.updateMatrix()
    rib.setMatrixAt(i, dummy.matrix)
  }
  ring.add(rib)
  lens.add(ring)

  // engraved front ring, sloping in towards the glass
  const art = frontRingCanvases(small ? 1024 : 2048)
  const face = new THREE.RingGeometry(1.11, 1.5, seg, 1)
  const p = face.attributes.position
  const uv = face.attributes.uv
  for (let i = 0; i < p.count; i++) {
    const [x, y] = [p.getX(i), p.getY(i)]
    uv.setXY(i, 0.5 + x / 3.02, 0.5 + y / 3.02)
    p.setZ(i, 0.62 + (Math.hypot(x, y) - 1.11) * 0.36)
  }
  face.computeVertexNormals()
  lens.add(new THREE.Mesh(face, new THREE.MeshStandardMaterial({
    map: texture(art.colour), bumpMap: texture(art.depth, false), bumpScale: 2.2, metalness: 0.5, roughness: 0.4,
  })))

  // inside: stepped matte baffle down to the iris
  const steps = [[1.12, 0.62], [1.12, 0.56]]
  for (let i = 0; i < 6; i++) steps.push([1.1 - i * 0.045, 0.54 - i * 0.085], [1.055 - i * 0.045, 0.54 - i * 0.085 - 0.02])
  steps.push([HOLE + 0.02, 0.03])
  lens.add(lathe(steps, matte, seg))
  const blades = iris(small)
  blades.position.z = -0.06
  lens.add(blades)

  // the hole itself: writes full transparency, everything in front of it draws over normally
  const hole = new THREE.Mesh(
    new THREE.CircleGeometry(HOLE + 0.06, 96),
    new THREE.ShaderMaterial({ blending: THREE.NoBlending, vertexShader: "void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}", fragmentShader: "void main(){gl_FragColor=vec4(0.0);}" })
  )
  hole.position.z = -0.16
  hole.renderOrder = 1
  lens.add(hole)

  const elements = [
    glass(1.11, 0.3, 0.6, "#8a6cff", 0.75),
    glass(0.98, -0.2, 0.42, "#2fd08c", 0.42),
    glass(0.86, 0.16, 0.2, "#ff9a3c", 0.4),
  ]
  elements.forEach((e) => lens.add(e))

  // the studio's own logo, printed along the barrel
  if (logo) {
    const map = new THREE.Texture(logo)
    map.colorSpace = THREE.SRGBColorSpace
    map.anisotropy = 8
    map.needsUpdate = true
    // the lettering fills x 11–92 % and y 32–70 % of the file
    const [len, arc] = [0.86, 0.3]
    const plate = new THREE.PlaneGeometry(len, 1, 24, 24)
    const q = plate.attributes.position
    const t = plate.attributes.uv
    for (let i = 0; i < q.count; i++) {
      const a = q.getY(i) * arc
      t.setXY(i, 0.11 + 0.81 * t.getX(i), 0.3 + 0.4 * t.getY(i))
      // along the axis = left to right on screen; around the barrel = up
      q.setXYZ(i, -Math.cos(a) * 1.466, Math.sin(a) * 1.466, -1.36 + q.getX(i))
    }
    plate.computeVertexNormals()
    lens.add(new THREE.Mesh(plate, new THREE.MeshStandardMaterial({ map, transparent: true, roughness: 0.5, metalness: 0.1, emissive: "#ffffff", emissiveMap: map, emissiveIntensity: 0.25, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 })))
  }

  lens.userData = { ring, blades, elements }
  return lens
}

// Sets everything up inside `host`. `state` is what the timeline animates:
//   turn (rad, 0 = facing us) · tilt · far (camera distance) · roll (focus ring) · open 0–1 · sweep (lights) · light 0–1
export async function createLens(host, { logoUrl } = {}) {
  const small = window.innerWidth < 768
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 2 : 1.75))
  renderer.setClearColor(0x000000, 1)
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.domElement.setAttribute("aria-hidden", "true")

  const logo = logoUrl ? await new Promise((done) => {
    const img = new Image()
    img.onload = () => done(img)
    img.onerror = () => done(null)
    img.src = logoUrl
  }) : null
  await Promise.all(["700 40px", "600 40px", "500 40px"].map((f) => document.fonts.load(`${f} "Saira Condensed"`))).catch(() => {})

  const scene = new THREE.Scene()
  scene.environment = studio(renderer)
  const camera = new THREE.PerspectiveCamera(28, 1, 0.02, 60)
  const lens = buildLens({ small, logo })
  scene.add(lens)
  // a soft studio glow behind the lens, so its black edge separates from the black room
  const glow = new THREE.Mesh(
    new THREE.PlaneGeometry(60, 60),
    new THREE.ShaderMaterial({
      depthWrite: false, uniforms: { uLight: { value: 0 } },
      vertexShader: "varying vec2 p; void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
      fragmentShader: `varying vec2 p; uniform float uLight;
        void main(){ float d = length(p * vec2(0.8, 1.0) - vec2(0.6, 0.3)); vec3 c = vec3(0.20, 0.115, 0.05) * exp(-d * d * 0.055) + vec3(0.03, 0.035, 0.045) * exp(-d * 0.16);
          float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453); gl_FragColor = vec4(c * uLight + (n - 0.5) / 255.0, 1.0); }`,
    })
  )
  glow.position.z = -5
  glow.renderOrder = -1
  scene.add(glow)
  const { ring, blades, elements } = lens.userData

  const state = { turn: 1.12, tilt: 0.16, far: 11, roll: 0, open: 0, sweep: -0.9, light: 0, fade: 1 }
  let fit = 1
  const resize = () => {
    const [w, h] = [host.clientWidth || 1, host.clientHeight || 1]
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    fit = Math.max(1, 0.98 / camera.aspect) // keep the whole lens in frame on tall screens
    camera.updateProjectionMatrix()
  }
  const render = () => {
    lens.rotation.set(state.tilt, state.turn, 0)
    lens.position.x = Math.sin(state.turn) * 0.72 // turned sideways, the body trails behind: keep it centred
    ring.rotation.z = state.roll
    blades.userData.set(state.open)
    camera.position.set(0, 0, state.far > 2 ? 2 + (state.far - 2) * fit : state.far)
    scene.environmentRotation.y = state.sweep
    scene.environmentIntensity = 2.1 * state.light
    for (const e of elements) {
      e.material.uniforms.uTurn.value = state.sweep * 0.8
      e.material.uniforms.uFade.value = state.fade * state.light
    }
    glow.material.uniforms.uLight.value = state.light * state.fade
    renderer.render(scene, camera)
  }
  resize()
  await renderer.compileAsync(scene, camera)
  host.appendChild(renderer.domElement)
  window.addEventListener("resize", resize)
  return {
    state,
    render,
    destroy() {
      window.removeEventListener("resize", resize)
      scene.traverse((o) => {
        o.geometry?.dispose()
        for (const m of [o.material].flat().filter(Boolean)) {
          for (const v of Object.values(m)) if (v?.isTexture) v.dispose()
          m.dispose()
        }
      })
      scene.environment.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      renderer.domElement.remove()
    },
  }
}
