// Small inline SVG icons: brand marks (lucide has none) and the service line-icons.

const base = { fill: "none", stroke: "currentColor", strokeWidth: 1.4, strokeLinecap: "round", strokeLinejoin: "round" }

export function SocialIcon({ name, size = 16 }) {
  const p = { width: size, height: size, viewBox: "0 0 24 24", "aria-hidden": true }
  switch (name) {
    case "instagram":
      return (
        <svg {...p} {...base} strokeWidth={1.8}>
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.3" cy="6.7" r="0.6" fill="currentColor" />
        </svg>
      )
    case "facebook":
      return (
        <svg {...p} fill="currentColor">
          <path d="M13.5 21v-8h2.7l.4-3.2h-3.1V7.9c0-.9.3-1.5 1.6-1.5h1.6V3.5c-.3 0-1.2-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.3H7.6V13h2.7v8h3.2z" />
        </svg>
      )
    case "pinterest":
      return (
        <svg {...p} fill="currentColor">
          <path d="M12 2a10 10 0 0 0-3.6 19.3c-.1-.8-.2-2 0-2.9l1.2-5s-.3-.6-.3-1.5c0-1.4.8-2.4 1.8-2.4.9 0 1.3.6 1.3 1.4 0 .9-.5 2.1-.8 3.3-.2 1 .5 1.8 1.5 1.8 1.8 0 3.2-1.9 3.2-4.7 0-2.4-1.8-4.1-4.3-4.1-2.9 0-4.6 2.200-4.600 4.400 0 .9.3 1.800.8 2.300.1.1.1.2.1.3l-.3 1.100c0 .2-.2.2-.4.100-1.200-.6-2-2.400-2-3.800 0-3.100 2.300-6 6.500-6 3.400 0 6.100 2.400 6.100 5.700 0 3.400-2.100 6.100-5.100 6.100-1 0-1.900-.5-2.200-1.100l-.6 2.300c-.2.900-.8 2-1.200 2.600A10 10 0 1 0 12 2z" />
        </svg>
      )
    case "whatsapp":
      return (
        <svg {...p} {...base} strokeWidth={1.7}>
          <path d="M3.5 20.5l1.2-4.1A8.500 8.500 0 1 1 8 19.400l-4.500 1.100z" />
          <path d="M9 8.500c.2 2.600 2.900 5.300 5.500 5.500l1.200-1.300-2-1-.9.700c-.8-.3-1.700-1.200-2-2l.7-.9-1-2L9 8.500z" fill="currentColor" stroke="none" />
        </svg>
      )
    default:
      return null
  }
}

// Line icons for the services cards (48px, sand).
export function ServiceIcon({ name, size = 48 }) {
  const p = { width: size, height: size, viewBox: "0 0 48 48", "aria-hidden": true, className: "v2-draw", ...base, strokeWidth: 1.2 }
  switch (name) {
    case "rings":
      return (
        <svg {...p}>
          <circle cx="18" cy="30" r="9" />
          <circle cx="30" cy="30" r="9" />
          <path d="M15 14l3-4 3 4-3 3z" />
          <path d="M18 4v3M10 8l2 2M26 8l-2 2" />
        </svg>
      )
    case "lamp":
      return (
        <svg {...p}>
          <path d="M10 22C10 12 20 6 30 6c6 0 10 6 4 14" />
          <path d="M10 22h24" />
          <path d="M22 22v16M16 42h12M22 38l-6 4" />
          <circle cx="22" cy="42" r="1" />
        </svg>
      )
    case "video":
      return (
        <svg {...p}>
          <circle cx="14" cy="14" r="6" />
          <circle cx="28" cy="12" r="4" />
          <rect x="6" y="22" width="26" height="18" rx="2" />
          <path d="M32 28l10-5v18l-10-5z" />
          <path d="M10 33h6" />
        </svg>
      )
    case "dress":
      return (
        <svg {...p}>
          <path d="M16 6l4 6 4-6" />
          <path d="M18 12l-6 12 6 2-4 18h20l-4-18 6-2-6-12" />
          <path d="M30 6l8 4-2 6" />
        </svg>
      )
    default:
      return null
  }
}

// The aperture mark that replaces the "O" in the wordmark.
export function ApertureMark({ size = 30 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" {...base} strokeWidth={1.1}>
      <circle cx="16" cy="16" r="14" />
      <path d="M16 2l5 11M30 16l-11 5M16 30l-5-11M2 16l11-5" />
      <path d="M9 5.500L18 9M26.500 9L23 18M23 26.500L14 23M5.500 23L9 14" opacity="0.6" />
    </svg>
  )
}
