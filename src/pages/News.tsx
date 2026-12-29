import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Seo } from '../components/Seo'
import { InstagramGrid, NewsCard, SocialLinks } from '../components/News'
import { useCurrentNews, useInstagramPosts } from '../lib/useNews'
import { BookingModal, GuideFrame } from './Guide'
import { SITE_URL, type SuiteId } from '../lib/content'
import { LangContext, paths, type Lang } from '../lib/i18n'
import { news, newsPaths, newsText, socials } from '../lib/news'
import { ui } from '../lib/ui'

const pageText = {
  fr: {
    seoTitle: 'Actualités du château | Latour Ségur, Saint-Émilion',
    seoDescription: 'Offres, nouveautés et vie du domaine au Château Latour Ségur, près de Saint-Émilion. Suivez-nous aussi sur Instagram.',
    lead: 'Offres du moment, nouveautés et petits moments du domaine. Pour suivre le château au quotidien, retrouvez-nous sur Instagram.',
    home: 'Accueil',
  },
  en: {
    seoTitle: 'Château news | Latour Ségur, Saint-Émilion',
    seoDescription: 'Offers, news and life on the estate at Château Latour Ségur, near Saint-Émilion. Follow us on Instagram too.',
    lead: 'Current offers, news and small moments from the estate. To follow the château day by day, find us on Instagram.',
    home: 'Home',
  },
}

/** Page « Actualités » (/actualites, /en/news). */
export function NewsPage({ lang = 'fr' }: { lang?: Lang }) {
  const t = newsText[lang]
  const p = pageText[lang]
  const other: Lang = lang === 'fr' ? 'en' : 'fr'
  const [suite, setSuite] = useState<SuiteId | null>(null)
  const items = useCurrentNews()
  const posts = useInstagramPosts()
  const url = `${SITE_URL}${newsPaths[lang]}`
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${url}#page`,
    url,
    name: p.seoTitle,
    inLanguage: lang,
    isPartOf: { '@id': `${SITE_URL}/#website` },
    about: { '@id': `${SITE_URL}/#etablissement` },
    mainEntity: { '@type': 'ItemList', itemListElement: news.map((item, index) => ({ '@type': 'ListItem', position: index + 1, name: item.text[lang].title })) },
  }
  const openBooking = () => setSuite('terre')
  return (
    <LangContext.Provider value={lang}>
      <div className="suite-page guide-page news-page">
        <Seo lang={lang} page={newsPaths} title={p.seoTitle} description={p.seoDescription}><script type="application/ld+json">{JSON.stringify(jsonLd)}</script></Seo>
        <GuideFrame lang={lang} other={newsPaths[other]} back={{ to: paths.home[lang], label: p.home }} onBook={openBooking}>
          <main>
            <header className="guide-hero guide-index-hero page-width">
              <nav className="suite-breadcrumb" aria-label={ui[lang].breadcrumbLabel}><ol><li><Link to={paths.home[lang]}>{p.home}</Link></li><li aria-current="page">{t.eyebrow}</li></ol></nav>
              <h1>{t.title[0]} <em>{t.title[1]}</em></h1>
              <p className="guide-lead">{p.lead}</p>
              <SocialLinks lang={lang} />
            </header>
            <div className="page-width news-page-list">
              <ul className="news-grid">{items.map((item) => <NewsCard key={item.id} item={item} lang={lang} onBook={openBooking} headingLevel="h2" />)}</ul>
            </div>
            {posts.length > 0 && <section className="page-width news-page-instagram" aria-labelledby="instagram-heading">
              <div className="news-instagram-heading"><h2 id="instagram-heading">{t.instagramTitle}</h2><a className="text-link" href={socials.instagram.url} target="_blank" rel="noopener noreferrer" aria-label={`${socials.instagram.handle} ${ui[lang].newWindow}`}>{socials.instagram.handle}</a></div>
              <InstagramGrid posts={posts} lang={lang} />
            </section>}
          </main>
        </GuideFrame>
        <BookingModal suite={suite} lang={lang} onClose={() => setSuite(null)} />
      </div>
    </LangContext.Provider>
  )
}
