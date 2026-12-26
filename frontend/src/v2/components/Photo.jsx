// A photo that loads the smallest file that fits, and crops around its subject instead of the middle.
const focusOf = (photo) => (photo?.focus ? `${photo.focus[0]}% ${photo.focus[1]}%` : undefined)

export default function Photo({ photo, sizes = "50vw", alt, className, style, eager = false, ...rest }) {
  if (!photo?.url) return <span className={`v2-photo-wait ${className ?? ""}`} style={style} aria-hidden="true" />
  return (
    <img
      src={photo.url}
      srcSet={photo.srcSet}
      sizes={photo.srcSet ? sizes : undefined}
      alt={alt ?? photo.title ?? ""}
      className={className}
      style={{ objectPosition: focusOf(photo), "--ar": photo.width && photo.height ? photo.width / photo.height : undefined, ...style }}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      {...rest}
    />
  )
}
