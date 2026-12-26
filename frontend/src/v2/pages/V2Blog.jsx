import Photo from "../components/Photo"
import { Link, useParams } from "react-router-dom"
import V2Layout from "../components/V2Layout"
import { PageBanner, PostCard, TextLink, Tone } from "../components/Blocks"
import { usePhotoPool } from "../hooks/useV2Photos"
import { POSTS, POST_BODY } from "../data/dummy"

export function V2Blog() {
  const { pick } = usePhotoPool()
  return (
    <V2Layout>
      <PageBanner title="Our *blog*" subtitle="Photography news, tips and tricks" image={pick(2, "portrait", "banner")} />
      <div className="v2-container">
        <div className="v2-blogs" style={{ marginTop: -60, position: "relative" }}>
          {POSTS.map((p, i) => (
            <PostCard key={p.slug} post={p} image={pick(i + 3, "landscape")} variant="card" />
          ))}
        </div>
        <nav className="v2-pager" aria-label="Pagination">
          <span>‹ Previous</span>
          <span className="is-current" aria-current="page">1</span>
          <span>2</span>
          <span>Next ›</span>
        </nav>
      </div>
    </V2Layout>
  )
}

export function V2Post() {
  const { slug } = useParams()
  const { pick } = usePhotoPool()
  const post = POSTS.find((p) => p.slug === slug) ?? POSTS[2]
  const idx = Math.max(0, POSTS.indexOf(post))

  return (
    <V2Layout>
      <PageBanner title={post.title.length > 40 ? `*${post.title.split(" ").slice(0, 3).join(" ")}* ${post.title.split(" ").slice(3).join(" ")}` : `*${post.title}*`} subtitle={post.category} image={pick(idx + 3, "landscape")} tall />
      <article className="v2-container v2-post-single">
        <div className="v2-post-single__meta">
          <span>{post.category}</span>
          <span>|</span>
          <span>{post.date}</span>
        </div>
        <Photo photo={pick(idx + 3, "landscape")} alt="" />
        {POST_BODY.map((t) => (
          <p key={t}>{t}</p>
        ))}
        <TextLink to="/blog">Back to Blog</TextLink>
      </article>
      <div className="v2-container" style={{ paddingBottom: 90 }}>
        <header className="v2-center-title">
          <Tone text="More *posts*" />
        </header>
        <div className="v2-posts__grid" style={{ marginTop: 0 }}>
          {POSTS.filter((p) => p !== post).slice(0, 3).map((p, i) => (
            <PostCard key={p.slug} post={p} image={pick(i + 6, "portrait")} />
          ))}
        </div>
      </div>
      <p className="v2-sr"><Link to="/">Home</Link></p>
    </V2Layout>
  )
}
