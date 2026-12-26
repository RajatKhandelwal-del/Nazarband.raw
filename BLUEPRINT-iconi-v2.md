# Nazarband v2 — Iconi-style redesign (blueprint)

A second, separate version of the Nazarband site, modelled on the **Iconi "Home 1"** photography
template layout. The original site is untouched; v2 lives under the `/v2` routes and in
`frontend/src/v2/`.

- Original site: `/`, `/services`, `/contact`, `/admin` (unchanged)
- New site: `/v2` and every `/v2/...` route below

## What is copied and what is not

Copied: page structure, section order, spacing rhythm, colour roles, interaction patterns.
Not copied: the template's code, images, fonts, icons or text. All copy is dummy text written for
Nazarband, photos are generated placeholders (or real Supabase photos when available), icons come
from `lucide-react` plus a few inline SVGs, and fonts are the free Saira Condensed and Roboto.

## Design tokens

| Token | Value |
| --- | --- |
| Background | `#0B0C0C` |
| Surface (cards, newsletter, testimonials) | `#191B1D` |
| Accent (sand) | `#D2C1AF` |
| Muted | `#7D8590` |
| Body text | `rgba(245,248,255,.79)` |
| Hairline | `rgba(255,255,255,.24)` |
| Display font | Saira Condensed 600/700, uppercase |
| Body font | Roboto 400/500 |
| Corners | square everywhere |
| Buttons | 2px muted border, turns sand with white text on hover |
| Headings | H1 72px, H2 40px, H3 24px (H1 52 on mobile) |
| Breakpoints | 1100 (stack cards), 1024 (tablet + hamburger), 767 (mobile) |

Headings use a two-tone treatment: words wrapped in `*asterisks*` in the data become sand-coloured.

## Page map

| Route | Page | Source file |
| --- | --- | --- |
| `/v2` | Home | `pages/V2Home.jsx` |
| `/v2/portfolio` | Portfolio list | `pages/V2Portfolio.jsx` |
| `/v2/portfolio/:slug` | Single portfolio | `pages/V2Portfolio.jsx` |
| `/v2/services` | Services + 4-step process | `pages/V2Services.jsx` |
| `/v2/services/:slug` | Single service + pricing | `pages/V2Services.jsx` |
| `/v2/workshops` | Workshops | `pages/V2Workshops.jsx` |
| `/v2/workshops/:slug` | Single workshop + programme | `pages/V2Workshops.jsx` |
| `/v2/about` | About (timeline, vision/mission/values, team) | `pages/V2About.jsx` |
| `/v2/process` | Work process | `pages/V2About.jsx` |
| `/v2/blog` | Blog list | `pages/V2Blog.jsx` |
| `/v2/blog/:slug` | Single post | `pages/V2Blog.jsx` |
| `/v2/gallery` | Gallery with category filters | `pages/V2Gallery.jsx` |
| `/v2/pricing` | Pricing | `pages/V2Misc.jsx` |
| `/v2/testimonials` | Testimonials | `pages/V2Misc.jsx` |
| `/v2/faqs` | FAQs | `pages/V2Misc.jsx` |
| `/v2/contact` | Contact form | `pages/V2Contact.jsx` |
| `/v2/admin/login` | Admin sign-in | `admin/AdminLogin.jsx` |
| `/v2/admin` | Admin photo manager (signed-in only) | `admin/AdminDashboard.jsx` |
| `/v2/*` | 404 | `pages/V2Misc.jsx` |

The reference template also has Portfolio 2/3, Services 2, Testimonials 2, About Me and Team Member.
Those are layout variants of pages above and were left out.

## Home page sections (top to bottom)

1. **Header**: transparent over the hero, logo left, dropdown menu, outlined "Book Now" button.
   Hamburger menu below 1024px.
2. **Hero**: full-screen fading slideshow (4s per slide, 2.5s cross-fade, slow zoom), two-tone H1
   "Memories in a snap", then a strip of thumbnails with arrows that opens a lightbox.
3. **Story**: heading left, two text columns right.
4. **Three work cards**: eyebrow, sand title, text, "View work" link, square photo on the right.
5. **Outlined marquee**: stroked words scrolling left forever.
6. **Stacked cards**: photos stacked diagonally, arrows bring the next to the front, text on the right.
7. **Our services**: three cards plus a full-width "View all services" button.
8. **Photo grid**: six 9:16 photos with a dark hover veil and a lightbox.
9. **Testimonials**: two quotes, then a clients panel that overlaps the section edge.
10. **Counters**: three outlined-number boxes (awards, exhibitions, projects) that count up.
11. **Call to action**: fixed-background (parallax) photo with Book Now.
12. **Recent posts**: three tall image cards.
13. **Footer**: newsletter band, then logo/blurb, contact info, other links and social icons.

Inner pages share one pattern: image banner with two-tone title, page content, then
testimonials, counters or a call to action, then the footer.

## Data and photos

- `frontend/src/v2/data/dummy.js` holds every dummy name, price, quote and post.
- `useV2Photos` and `usePhotoPool` (in `hooks/useV2Photos.js`) read real photos from Supabase through
  the existing `usePhotos` hook. If the request fails, is empty or takes over 2.5s, they fall back to
  generated placeholder images so the layout always shows.
- Real photos appear automatically once real Supabase credentials are in `frontend/.env`.
  The current `.env` holds placeholder values.

## Dummy details to replace before launch

Email `hello@nazarband.com`, phone `+91 123 456 7890`, the street address, social links
(all `#`), team names, client names, prices, blog posts and every testimonial.

## File layout

```
frontend/src/v2/
  v2.css                 all styles, every class prefixed v2-
  data/dummy.js          dummy content + placeholder photo generator
  hooks/useV2Photos.js   real-or-placeholder photos
  components/
    V2Layout.jsx         header, dropdown nav, newsletter, footer
    Blocks.jsx           shared sections (banner, quotes, counters, CTA, cards, grid, posts)
    Icons.jsx            social, service and logo icons
    MasonryGallery.jsx   gallery page masonry
    Lightbox.jsx         full-screen photo viewer
    CountUp.jsx          number count-up
  pages/                 one file per page group (see page map)
```

Other changes outside `v2/`: routes added in `frontend/src/App.jsx`, and three font packages
(`@fontsource/saira-condensed`, `roboto`, `allura`) added to `frontend/package.json`.
`allura` is no longer used and can be removed.

## Admin (`/v2/admin`)

Email + password sign-in (Supabase Auth, the same accounts as the old `/admin`). Four screens:

| Screen | What it does |
| --- | --- |
| Upload | Drop several photos at once. Per photo: title, rotate, **size** (Small / Medium / Large), **direction** (Portrait / Landscape / Square, detected automatically), featured star, and **where it appears**. Photos are shrunk to web size before upload (can be switched off). New photos can go first or last. |
| Library | Search, filter by category or by where a photo is shown, select several for bulk move / resize / hide / show / delete, edit one photo, reorder within a category, star as featured. |
| Categories | Add, rename, delete (only when empty). These become the gallery filter buttons. |
| Account | Change password, "forgot password" email link, sign out, list of places photos can appear. |

"Where it appears" is picked on frames shaped like the real spots: Home slideshow, Home thumbnails,
Home stacked photos, Home photo row, Gallery page, Page banners. A photo with no choice saved
(every photo from before this feature) shows everywhere. Choosing none hides it from the site.

How the choices reach the site: `lib/photoStore.js` reads them; `useV2Photos(category, slot)` and
`usePhotoPool().pick(i, ratio, slot)` filter by slot and prefer matching shapes; the gallery packs
photos into rows, Small photos a bit narrower, Large photos in a centred row of their own.

### One-time database setup

Size, direction and placement need five new columns on `photos`. Run
`frontend/supabase/photo-display-columns.sql` once in the Supabase SQL editor. Until then the admin
still uploads photos and shows a "One-time setup needed" panel with a copy button and the steps.

### Admin files

```
frontend/src/v2/admin/
  AdminLogin.jsx       sign-in page + route guard
  AdminDashboard.jsx   shell with tabs
  UploadView.jsx       batch upload
  LibraryView.jsx      library, bulk actions, edit dialog
  OtherViews.jsx       categories, account, setup notice
  ui.jsx / uiContext.js  toasts, confirm dialog, modal, size/direction control, placement frames
  useAdminLibrary.js   all Supabase reads and writes
  imageTools.js        rotate + shrink in the browser
  schema.js            setup SQL, friendly error messages
  admin.css            styles (v2a- prefix)
frontend/src/v2/lib/photoStore.js   shared photo reading + placement rules
```

Any signed-in Supabase user can use the admin, the same as the old `/admin`. Writes also depend on the
Supabase row-level-security policies already used by the old admin.

## Known limits

- Forms (contact, newsletter) are front-end only; nothing is sent anywhere yet.
- Blog and detail pages share one template, so every single post, service or workshop shows the same content.
- The Pinterest icon path is an approximation.
- The admin was tested against mocked Supabase responses, not a live project: sign-in, the password-reset email and real uploads still need one run-through with real credentials.

## Motion layer

All motion follows techniques in the photos. It is off or simplified for `prefers-reduced-motion`, and
every effect falls back to ordinary images when WebGL is missing.

| Effect | Where | File |
| --- | --- | --- |
| Light-painting ribbon | Hero, follows the pointer and plays on each slide | `v2/motion/lightRibbon.js` |
| Shutter-drag slide change | Hero | `v2/components/HeroStage.jsx` |
| Silhouette to daylight | Story section | `v2/components/DawnStory.jsx` (photo ids: `DAWN` in `V2Home.jsx`) |
| Panning row | Home photo row | `v2/components/PanStrip.jsx` |
| Thumbnail grows into photo | Every gallery | `v2/components/Lightbox.jsx` |
| Headings, photo exposure, icons, card edges | Everywhere | `v2/motion/reveals.js`, `v2/motion.css` |
| Smooth scroll, shutter curtain between pages | Everywhere | `v2/motion/setup.js`, `V2Layout.jsx` |

Hero slides: photos ticked for "Home slideshow" in the admin win. Until someone ticks any, photos titled
"Light Painting" and "Shutter Drag" lead.

`npm run photos` rebuilds the light copies in `public/photos` from the Supabase originals (read only).
Focal points and light colours are in `v2/data/photos.generated.json`.

## Admin additions

- **Home page tab** (`admin/PlacesView.jsx`): pick and order photos for each part of the home page. An empty part is filled automatically.
- **Focal point**: tap the subject in Upload or Edit; every crop is made around it.
- **Drag to reorder** in the Library. Photos sharing an order number are renumbered on the first move.
- **Small copies** (480 and 960 px) are uploaded beside each new photo.
- Needs three new columns: run `frontend/supabase/photo-display-columns.sql` again (safe to repeat). Until then those two options stay hidden.
- Saves now check that Supabase really changed the rows, because row-level security blocks edits without raising an error.

## Lens intro, menu and phone layout (26 Dec 2026)

- **Lens intro**: `src/v2/components/LensIntro.jsx` + `src/v2/motion/lens.js` (Three.js, loaded only when it plays). Home page only, plays on every load or refresh (not when moving between pages), can be skipped, and is off for visitors who ask for reduced motion. To remove it, delete `<LensIntro />` from `V2Home.jsx`.
- **Menu**: `NAV` in `src/v2/data/dummy.js`. Gallery is a top-level item in place of Workshops. The `/workshops` pages still exist but nothing in the menu links to them.
- **Phones**: `src/v2/mobile.css`, loaded last. `Photo.jsx` sets `--ar` (the photo's own shape) so photos inside text show uncropped below 768px.
