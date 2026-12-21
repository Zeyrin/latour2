import { ArrowRight, ArrowUpRight, Facebook, Instagram, Play } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Picture } from './Picture'
import { formatNewsDate, newsText, socials, type NewsItem } from '../lib/news'
import { useCurrentNews, useInstagramPosts, type InstagramPost } from '../lib/useNews'
import type { Lang } from '../lib/i18n'
import { ui } from '../lib/ui'
import { track } from '../lib/track'
import '../news.css'

const external = (label: string, lang: Lang) => ({ target: '_blank', rel: 'noopener noreferrer', 'aria-label': `${label} ${ui[lang].newWindow}` })

export function NewsCard({ item, lang, onBook, headingLevel = 'h3' }: { item: NewsItem; lang: Lang; onBook: () => void; headingLevel?: 'h2' | 'h3' }) {
  const n = item.text[lang]
  const Heading = headingLevel
  const link = item.link
  const cta = n.cta && link && ('book' in link
    ? <button className="text-link" onClick={() => { track('news_click', { id: item.id }); onBook() }}>{n.cta} <ArrowRight size={16} strokeWidth={1.25} /></button>
    : 'to' in link ? <Link className="text-link" to={link.to[lang]} onClick={() => track('news_click', { id: item.id })}>{n.cta} <ArrowRight size={16} strokeWidth={1.25} /></Link>
    : <a className="text-link" href={link.href} {...external(n.cta, lang)}>{n.cta} <ArrowUpRight size={16} strokeWidth={1.25} /></a>)
  return (
    <li className="news-card">
      <div className="news-card-image"><Picture name={item.image} alt={n.alt} sizes="(max-width: 700px) 100vw, 33vw" /></div>
      <Heading>{n.title}</Heading>
      <p className="news-card-date"><time dateTime={item.date}>{formatNewsDate(item.date, lang)}</time></p>
      <p className="news-card-text">{n.text}</p>
      <div className="news-card-actions">
        {cta}
        {item.instagram && <a className="news-card-instagram" href={item.instagram} {...external(newsText[lang].seePost, lang)}><Instagram size={16} strokeWidth={1.3} /></a>}
      </div>
    </li>
  )
}

export function SocialLinks({ lang }: { lang: Lang }) {
  return (
    <div className="news-socials">
      <a href={socials.instagram.url} {...external(`${socials.instagram.label} ${socials.instagram.handle}`, lang)} onClick={() => track('social_click', { network: 'instagram' })}><Instagram size={18} strokeWidth={1.3} /><span>{socials.instagram.handle}</span><ArrowUpRight size={14} /></a>
      <a href={socials.facebook.url} {...external(socials.facebook.label, lang)} onClick={() => track('social_click', { network: 'facebook' })}><Facebook size={18} strokeWidth={1.3} /><span>{socials.facebook.label}</span><ArrowUpRight size={14} /></a>
    </div>
  )
}

/** Grille de photos Instagram (carrées, sans légende sur l'image : la légende est dans le texte alternatif). */
export function InstagramGrid({ posts, lang }: { posts: InstagramPost[]; lang: Lang }) {
  if (!posts.length) return null
  return (
    <ul className="instagram-grid">
      {posts.map((post) => (
        <li key={post.id}>
          <a href={post.permalink} {...external(`${newsText[lang].seePost} : ${formatNewsDate(post.timestamp, lang)}`, lang)} onClick={() => track('instagram_post_click')}>
            <img src={post.image} alt={post.caption || newsText[lang].seePost} loading="lazy" decoding="async" />
            {post.video && <span className="instagram-video" aria-label={newsText[lang].video}><Play size={14} fill="currentColor" strokeWidth={0} /></span>}
          </a>
        </li>
      ))}
    </ul>
  )
}

/** Aperçu sur l'accueil : les 3 dernières actualités, puis Instagram. */
export function NewsHome({ lang, onBook, allPath }: { lang: Lang; onBook: () => void; allPath: string }) {
  const t = newsText[lang]
  const items = useCurrentNews().slice(0, 3)
  const posts = useInstagramPosts()
  return (
    <section className="news-section section-space" id="actualites" aria-labelledby="news-heading">
      <div className="page-width">
        <div className="section-heading news-heading">
          <div><p className="eyebrow">{t.eyebrow}</p><h2 id="news-heading">{t.title[0]} <em>{t.title[1]}</em></h2></div>
          <Link className="text-link" to={allPath}>{t.all} <ArrowRight size={16} strokeWidth={1.25} /></Link>
        </div>
        <ul className="news-grid">{items.map((item) => <NewsCard key={item.id} item={item} lang={lang} onBook={onBook} />)}</ul>
        <div className="news-instagram">
          <div className="news-instagram-heading"><p className="eyebrow">{posts.length ? t.instagramTitle : t.follow}</p><SocialLinks lang={lang} /></div>
          <InstagramGrid posts={posts} lang={lang} />
        </div>
      </div>
    </section>
  )
}
