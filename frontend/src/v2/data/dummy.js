// All dummy content for the v2 (Iconi-style) site lives here.
// Replace these values with real details whenever you have them.

export const BRAND = {
  name: "Nazarband",
  // taken from the existing Contact page
  email: "hello@nazarband.com",
  phone: "+91 123 456 7890",
  phoneHref: "tel:+911234567890",
  // dummy
  address: "21 Residency Road, Bengaluru, Karnataka 560025, India",
  footerBlurb:
    "Nazarband is a small photography studio. We shoot weddings, portraits, products and short films, and we take our time over each one.",
}

export const NAV = [
  { label: "Home", to: "/v2" },
  {
    label: "Portfolio",
    to: "/v2/portfolio",
    children: [
      { label: "Portfolio", to: "/v2/portfolio" },
      { label: "Single Portfolio", to: "/v2/portfolio/the-mind-of-street" },
    ],
  },
  {
    label: "Services",
    to: "/v2/services",
    children: [
      { label: "Services", to: "/v2/services" },
      { label: "Single Service", to: "/v2/services/wedding-moment" },
    ],
  },
  {
    label: "Workshops",
    to: "/v2/workshops",
    children: [
      { label: "Workshops", to: "/v2/workshops" },
      { label: "Single Workshop", to: "/v2/workshops/lifestyle-photography" },
    ],
  },
  {
    label: "Pages",
    children: [
      { label: "About Us", to: "/v2/about" },
      { label: "Work Process", to: "/v2/process" },
      { label: "Blog", to: "/v2/blog" },
      { label: "Single Post", to: "/v2/blog/how-to-do-panning-photography" },
      { label: "Gallery", to: "/v2/gallery" },
      { label: "Pricing", to: "/v2/pricing" },
      { label: "Testimonials", to: "/v2/testimonials" },
      { label: "FAQs", to: "/v2/faqs" },
      { label: "Contact", to: "/v2/contact" },
      { label: "404 Page", to: "/v2/not-found-demo" },
    ],
  },
]

export const FOOTER_LINKS = [
  { label: "Privacy Policy", href: "#" },
  { label: "Terms & Conditions", href: "#" },
  { label: "Credit Disclaimer", href: "#" },
]

export const SOCIALS = [
  { label: "Instagram", href: "#", icon: "instagram" },
  { label: "Facebook", href: "#", icon: "facebook" },
  { label: "Pinterest", href: "#", icon: "pinterest" },
  { label: "WhatsApp", href: "#", icon: "whatsapp" },
]

export const MARQUEE_WORDS = ["Memory", "Journey", "Life", "Nature", "Fashion", "Street"]

export const STORY_TEXT = [
  "We started Nazarband with one camera and a simple rule: shoot what people feel, not what they pose. Every session begins with a conversation, so by the time we pick up the camera we already know the story we want to tell.",
  "Weddings, portraits, products and films all get the same patience. We scout the light, we wait for the moment, and we edit by hand so your gallery looks like you remember the day.",
]

export const WORKS = [
  { eyebrow: "Abstract", title: "Ivy Bloom", text: "A study in soft light and slow movement, shot over a single quiet afternoon.", slug: "the-mind-of-street" },
  { eyebrow: "Conceptual", title: "Sunday Light", text: "Portraits built around one window, one lamp and a lot of patience.", slug: "the-mind-of-street" },
  { eyebrow: "Minimal", title: "Time's Tale", text: "Small everyday scenes, framed tightly so the details do the talking.", slug: "the-mind-of-street" },
]

export const SERVICES = [
  { icon: "rings", slug: "wedding-moment", title: "*Wedding* Session", text: "Full-day coverage from the first preparations to the last dance, delivered as a finished online gallery and a printed album." },
  { icon: "lamp", slug: "wedding-moment", title: "*Studio* Shooting", text: "Controlled light, clean backdrops and plenty of time. Ideal for portraits, fashion looks and creative concepts." },
  { icon: "video", slug: "wedding-moment", title: "*Video* Shooting", text: "Short films and highlight reels that sit beside your photographs and tell the same story in motion." },
  { icon: "dress", slug: "wedding-moment", title: "*Product* Shoot", text: "Crisp, well-lit images of your products for catalogues, online shops and campaigns." },
]

export const PROCESS = [
  { title: "Extensive equipment", text: "Cameras, lenses and lighting for every kind of shoot." },
  { title: "Long hour shoots", text: "We never rush. Sessions run as long as the light is good." },
  { title: "Professional editing", text: "Every frame is colour-graded and cleaned by hand." },
  { title: "Fine retouching", text: "Natural skin, true colours, nothing over-processed." },
]

export const TESTIMONIALS = [
  { text: "We forgot the camera was even there. When the gallery arrived, every photo felt like a moment we had lived rather than posed for.", name: "Ananya & Kabir", role: "Wedding clients" },
  { text: "Clear communication, quick delivery and portraits that look like me on a good day. I have already booked a second session.", name: "Meera Iyer", role: "Portrait client" },
  { text: "Our product range finally looks as good online as it does in person. Sales on the new pages went up within a month.", name: "Dev Malhotra", role: "Kora Studio" },
  { text: "Calm, funny and incredibly organised. The whole family relaxed, and the photos show it.", name: "Sana Qureshi", role: "Family session" },
  { text: "The highlight film made my mother cry in the best way. Thank you for catching the small moments.", name: "Rahul Verma", role: "Wedding client" },
  { text: "Professional from the first email to the final print. Highly recommended for any brand shoot.", name: "Tara Nair", role: "Tilt Magazine" },
]

export const STUDENT_QUOTES = [
  { text: "I finally understand exposure. The hands-on shooting made everything click.", name: "Samantha Rao", role: "Outdoor photography" },
  { text: "Small group, patient teaching, and honest feedback on every frame.", name: "Devin Merit", role: "Wedding photography" },
  { text: "The street walk was the best day of my year. I went home with real keepers.", name: "Aidan Carey", role: "Street photography" },
  { text: "Great tips on light and a very friendly crowd. Worth every rupee.", name: "Mollie Hope", role: "Nature photography" },
]

export const CLIENTS = ["Kora Studio", "Saffron & Co.", "Lumen Atelier", "Banyan Press", "Monsoon Films", "Tilt Magazine"]

export const COUNTERS = [
  { icon: "award", label: "Awards", value: 19 },
  { icon: "landmark", label: "Exhibitions", value: 33 },
  { icon: "folder", label: "Projects", value: 87 },
]

export const POSTS = [
  { slug: "the-top-still-life-photography-cleaning-techniques", title: "The top still life photography cleaning techniques", category: "Photography", date: "September 9, 2026", excerpt: "A few simple habits keep your props and lenses spotless, so you spend less time retouching." },
  { slug: "indoor-photography-tips", title: "Indoor photography tips that will make beautiful photos", category: "Photography", date: "September 9, 2026", excerpt: "Window light, bounce cards and slower shutter speeds, explained without the jargon." },
  { slug: "how-to-do-panning-photography", title: "How to do panning photography (8 useful tips)", category: "Photography", date: "September 9, 2026", excerpt: "Follow the subject, keep the shutter slow and let the background blur into streaks." },
  { slug: "what-is-motion-blur", title: "What is motion blur and how to capture it", category: "Photography", date: "September 9, 2026", excerpt: "When blur helps a photograph, when it hurts it, and how to control it." },
  { slug: "the-best-photography-blogs", title: "The best photography blogs you must follow", category: "Photography", date: "September 9, 2026", excerpt: "Our short list of places to learn something new every week." },
  { slug: "tips-for-retouching-skin", title: "Tips for retouching skin in Photoshop", category: "Photography", date: "September 9, 2026", excerpt: "Keep texture, fix distractions and avoid the plastic look." },
]

export const POST_BODY = [
  "Panning means moving your camera along with a moving subject while the shutter is open. The subject stays fairly sharp and the background turns into smooth streaks. It is one of the quickest ways to make a photograph feel fast.",
  "Start with a shutter speed around 1/60 second. Stand side-on to the path of your subject, plant your feet, and rotate from your hips rather than your arms. Keep following the subject after you press the shutter.",
  "Expect to throw away most of your first attempts. Take bursts, check your results, and slow the shutter a little each round until the blur looks right to you.",
]

export const PRICING = [
  { name: "Mars", price: 200, items: ["1 Photographer", "2 Hour Session", "30 Digital Images", "1 Photo Print"] },
  { name: "Venus", price: 400, items: ["2 Photographers", "3 Hour Session", "50 Digital Images", "2 Photo Prints"] },
  { name: "Neptune", price: 650, items: ["3 Photographers", "5 Hour Session", "80 Digital Images", "5 Photo Prints"] },
  { name: "Uranus", price: 900, items: ["4 Photographers", "8 Hour Session", "120 Digital Images", "10 Photo Prints"] },
]

export const FAQS = [
  {
    group: "General *Queries*",
    items: [
      { q: "Do you deliver every image you shoot?", a: "We deliver every image that is sharp, well exposed and worth keeping. Near-duplicates and blinks are removed so your gallery stays easy to enjoy." },
      { q: "Do you shoot quinceañeras, debutantes, bar mitzvahs or corporate events?", a: "Yes. We cover private and corporate events of all sizes. Tell us about yours and we will suggest the right package." },
    ],
  },
  {
    group: "Location & *Event*",
    items: [
      { q: "Can I see a full event from start to finish?", a: "Of course. We are happy to share a complete gallery from a past event, with the client's permission." },
      { q: "My venue is very dark. How do you handle these situations?", a: "We bring fast lenses and portable lighting, and we scout dark venues ahead of time whenever we can. Ask us for samples." },
      { q: "Do you have an event photography brief template?", a: "We do. It is a short form that covers timings, key moments and must-have shots. We will send it after you book." },
    ],
  },
  {
    group: "Billing *Terms*",
    items: [
      { q: "Is there a style or quality difference among the photographers?", a: "Every photographer on the team shoots to the same standard and follows the same editing style." },
      { q: "What is the difference between standard and custom retouching?", a: "Standard editing covers colour, exposure and cropping. Custom retouching adds detailed skin, object and background work, and is priced per image." },
    ],
  },
]

export const WORKSHOPS = [
  { slug: "lifestyle-photography", title: "Lifestyle Photography", price: 650, text: "Learn to direct relaxed, natural-looking sessions, from choosing locations to guiding people so they forget the camera." },
  { slug: "nature-photography", title: "Nature Photography", price: 650, text: "Chase the light in the field. We cover landscapes, long exposures and how to plan around weather." },
  { slug: "wedding-photography", title: "Wedding Photography", price: 650, text: "A practical day on pacing, posing groups and capturing the moments between the moments." },
  { slug: "portrait-photography", title: "Portrait Photography", price: 650, text: "Work with one window, one reflector and a model, and leave with a set of finished portraits." },
  { slug: "street-photography", title: "Street Photography", price: 650, text: "Walk, watch and shoot. We cover timing, composition and photographing people with respect." },
]

export const WORKSHOP_FEATURES = [
  { icon: "gem", title: "Practical experience", text: "Every session is mostly shooting, with the theory kept short." },
  { icon: "camera", title: "Snap to retouch", text: "Follow a photograph all the way from capture to final edit." },
  { icon: "book", title: "Case studies", text: "Go through real jobs and see the decisions behind them." },
  { icon: "cog", title: "Modern gear", text: "Try current cameras, lenses and lighting before you buy." },
  { icon: "badge", title: "Certificate", text: "Receive a certificate of completion for your portfolio." },
  { icon: "user", title: "Internship", text: "Top students may be invited to assist on real shoots." },
]

export const WORKSHOP_PROGRAM = [
  { time: "Session 1", title: "Light and exposure", text: "How cameras see, and how to read the light you have." },
  { time: "Session 2", title: "Working with people", text: "Directing, posing and building trust in front of the lens." },
  { time: "Session 3", title: "Location shoot", text: "A guided outdoor shoot with live feedback." },
  { time: "Session 4", title: "Editing and review", text: "Select, edit and critique each other's work." },
]

export const TIMELINE = [
  { year: "2012", title: "Founded", text: "Nazarband opens with one camera and one very patient first client." },
  { year: "2014", title: "First award", text: "Recognised for a documentary-style wedding series." },
  { year: "2015", title: "100 projects", text: "A hundred shoots later, the team grows to three." },
  { year: "2017", title: "Studio opens", text: "We move into our own studio with a proper window." },
  { year: "2020", title: "First exhibition", text: "Our portrait series is shown in a local gallery." },
  { year: "2024", title: "Workshops begin", text: "We start teaching small groups every month." },
]

export const VMV = [
  { icon: "focus", title: "Vision", text: "To be the studio people think of when they want photographs that feel true to the day." },
  { icon: "target", title: "Mission", text: "Tell honest stories with patience, good light and careful editing, every single time." },
  { icon: "gem", title: "Values", text: "Respect for people, craft over speed, and clear, friendly communication." },
]

export const TEAM = [
  { name: "Aarav Mehta", role: "Lead photographer" },
  { name: "Isha Kapoor", role: "Retoucher" },
  { name: "Rohan Nair", role: "Cinematographer" },
]

export const PROCESS_STEPS = [
  { title: "Research & location", text: "We learn about you, your story and the places that matter, then scout locations and plan the light." },
  { title: "Casting & style", text: "We settle on wardrobe, props and mood, so the look of the shoot is agreed before the day." },
  { title: "Photo & video shoot", text: "We shoot calmly and thoroughly, guiding you where needed and staying out of the way when not." },
  { title: "Edit & processing", text: "Selecting, grading and retouching by hand. You receive a finished gallery in about two weeks." },
]

export const PORTFOLIO = [
  { slug: "the-mind-of-street", eyebrow: "Abstract", title: "World *Top* Farewell", text: "A long weekend on a mountain road, photographed at the edges of the day. Quiet people, big landscapes, very little talking." },
  { slug: "the-mind-of-street", eyebrow: "Minimal", title: "Friday *Sun*", text: "Small, warm scenes from a single neighbourhood on a single afternoon, edited to feel like a memory." },
  { slug: "the-mind-of-street", eyebrow: "Nature", title: "Winter *Bloom*", text: "Studio portraits and still lifes inspired by the first cold weeks of the year." },
]

// ───────────────────────────── placeholder photos ─────────────────────────────
// Generated inline (no network, no stock photos): soft studio-style portraits,
// landscapes and bokeh frames. Real photos from Supabase replace these.

const THEMES = [
  ["#4a3a2f", "#16130f", "#e0b98a", "#9b7458", "#1d1511"],
  ["#2f3a42", "#0f1316", "#9fb4c4", "#8a6e62", "#11161a"],
  ["#51392c", "#1a110c", "#f0b27a", "#a77c5e", "#241510"],
  ["#3a3342", "#120f16", "#c9a9d6", "#86695f", "#1a141c"],
  ["#443a2a", "#14110a", "#d9b87a", "#a07d5d", "#1d170e"],
  ["#2b3a34", "#0d1411", "#a9c7b2", "#80695a", "#101a15"],
]

const f = (n) => Number(n.toFixed(1))

function portraitSvg(w, h, t, seed) {
  const [top, bottom, glow, skin, hair] = t
  const cx = w * (0.42 + ((seed * 37) % 17) / 100)
  const hy = h * (0.38 + ((seed * 13) % 7) / 100)
  const hr = w * 0.15
  return `<defs>
<linearGradient id="g" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient>
<radialGradient id="l" cx="${seed % 2 ? 0.2 : 0.8}" cy="0.25" r="0.8"><stop offset="0" stop-color="${glow}" stop-opacity="0.55"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></radialGradient>
<filter id="b"><feGaussianBlur stdDeviation="${f(w * 0.006)}"/></filter>
<filter id="r"><feGaussianBlur stdDeviation="${f(w * 0.02)}"/></filter>
</defs>
<rect width="${w}" height="${h}" fill="url(#g)"/><rect width="${w}" height="${h}" fill="url(#l)"/>
<g filter="url(#b)">
<ellipse cx="${f(cx)}" cy="${f(hy - hr * 0.35)}" rx="${f(hr * 1.45)}" ry="${f(hr * 1.6)}" fill="${hair}"/>
<path d="M${f(cx - w * 0.5)} ${h} C${f(cx - w * 0.5)} ${f(h * 0.72)} ${f(cx - w * 0.22)} ${f(hy + hr * 1.9)} ${f(cx)} ${f(hy + hr * 1.9)} C${f(cx + w * 0.22)} ${f(hy + hr * 1.9)} ${f(cx + w * 0.5)} ${f(h * 0.72)} ${f(cx + w * 0.5)} ${h}Z" fill="${skin}" opacity="0.92"/>
<rect x="${f(cx - hr * 0.42)}" y="${f(hy + hr * 0.7)}" width="${f(hr * 0.84)}" height="${f(hr * 1.3)}" fill="${skin}"/>
<ellipse cx="${f(cx)}" cy="${f(hy)}" rx="${f(hr * 0.95)}" ry="${f(hr * 1.2)}" fill="${skin}"/>
</g>
<ellipse cx="${f(cx + (seed % 2 ? -1 : 1) * hr * 0.9)}" cy="${f(hy)}" rx="${f(hr * 0.12)}" ry="${f(hr * 1.1)}" fill="${glow}" opacity="0.45" filter="url(#r)"/>
<rect width="${w}" height="${h}" fill="url(#l)" opacity="0.35"/>`
}

function landscapeSvg(w, h, t, seed) {
  const [top, bottom, glow] = t
  const sx = w * (0.25 + ((seed * 23) % 50) / 100)
  const sy = h * 0.42
  const hill = (y, amp, col, o) =>
    `<path d="M0 ${f(h * y)} Q${f(w * 0.25)} ${f(h * (y - amp))} ${f(w * 0.5)} ${f(h * y)} T${w} ${f(h * (y - amp / 2))} V${h} H0Z" fill="${col}" opacity="${o}"/>`
  return `<defs>
<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="0.6" stop-color="${glow}" stop-opacity="0.5"/><stop offset="1" stop-color="${bottom}"/></linearGradient>
<radialGradient id="s" cx="${f(sx / w)}" cy="${f(sy / h)}" r="0.45"><stop offset="0" stop-color="#fff2d8" stop-opacity="0.95"/><stop offset="0.18" stop-color="${glow}" stop-opacity="0.6"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></radialGradient>
<filter id="b"><feGaussianBlur stdDeviation="${f(w * 0.003)}"/></filter>
</defs>
<rect width="${w}" height="${h}" fill="url(#g)"/><rect width="${w}" height="${h}" fill="url(#s)"/>
<g filter="url(#b)">${hill(0.62, 0.12, bottom, 0.55)}${hill(0.72, 0.1, "#0b0c0c", 0.75)}${hill(0.84, 0.08, "#070808", 0.95)}</g>`
}

function bokehSvg(w, h, t, seed) {
  const [top, bottom, glow] = t
  let c = ""
  for (let i = 0; i < 14; i++) {
    const x = ((seed * 31 + i * 53) % 100) / 100
    const y = ((seed * 17 + i * 37) % 100) / 100
    const r = w * (0.04 + ((i * 7 + seed) % 9) / 100)
    c += `<circle cx="${f(x * w)}" cy="${f(y * h)}" r="${f(r)}" fill="${glow}" opacity="${f(0.1 + ((i * 11) % 9) / 40)}"/>`
  }
  return `<defs>
<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient>
<filter id="b"><feGaussianBlur stdDeviation="${f(w * 0.008)}"/></filter></defs>
<rect width="${w}" height="${h}" fill="url(#g)"/><g filter="url(#b)">${c}</g>`
}

const SIZES = { portrait: [800, 1200], landscape: [1200, 800], square: [1000, 1000] }
const cache = new Map()

export function placeholder(seed = 0, ratio = "portrait") {
  const key = `${seed}-${ratio}`
  if (cache.has(key)) return cache.get(key)
  const [w, h] = SIZES[ratio] ?? SIZES.portrait
  const t = THEMES[Math.abs(seed) % THEMES.length]
  const body = ratio === "landscape" ? landscapeSvg(w, h, t, seed) : ratio === "square" ? bokehSvg(w, h, t, seed) : portraitSvg(w, h, t, seed)
  const grain = `<filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="${seed}"/><feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.07 0"/></filter><rect width="${w}" height="${h}" filter="url(#n)"/>`
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}${grain}</svg>`
  const out = { url: `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`, width: w, height: h }
  cache.set(key, out)
  return out
}

// Pattern used for the dummy set so masonry columns come out even.
const SHOT_PATTERN = [
  ["Golden hour vows", "portrait"],
  ["Studio light", "square"],
  ["First dance", "landscape"],
  ["Candid laughter", "square"],
  ["Window portrait", "portrait"],
  ["Rooftop evening", "landscape"],
  ["Monsoon street", "landscape"],
  ["Together at dusk", "portrait"],
  ["Festival colours", "square"],
  ["Quiet morning", "portrait"],
  ["Evening walk", "landscape"],
  ["Soft focus", "portrait"],
]

export const DUMMY_CATEGORIES = ["Portrait", "Abstract", "Wedding", "Nature"].map((name) => ({
  id: `dummy-${name.toLowerCase()}`,
  name,
  slug: name.toLowerCase(),
}))

export const DUMMY_PHOTOS = SHOT_PATTERN.map(([title, ratio], i) => {
  const p = placeholder(i, ratio)
  return {
    id: `dummy-${i}`,
    title,
    url: p.url,
    width: p.width,
    height: p.height,
    is_featured: i < 7,
    category: DUMMY_CATEGORIES[i % DUMMY_CATEGORIES.length],
    isPlaceholder: true,
  }
})
