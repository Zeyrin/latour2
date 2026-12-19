import type { ReactNode } from 'react'
import { Head } from 'vite-react-ssg'
import { SITE_URL } from '../lib/content'
import { paths, type Lang, type PageKey } from '../lib/i18n'
import { LangSuggest } from './LangSuggest'

const OG_IMAGE = `${SITE_URL}/images/og.jpg`

/** `page` : une page connue de `paths`, ou directement ses chemins par langue. */
/** Sur une page française, propose aussi la version anglaise aux navigateurs non francophones (LangSuggest). */
/** `noindex` : page utile aux visiteurs mais sans intérêt dans Google (retours de paiement). */
export function Seo({ lang, page, title, description, image = OG_IMAGE, noindex = false, children }: { lang: Lang; page: PageKey | Record<Lang, string>; title: string; description: string; image?: string; noindex?: boolean; children?: ReactNode }) {
  const pagePaths = typeof page === 'string' ? paths[page] : page
  const url = `${SITE_URL}${pagePaths[lang]}`
  return (
    <>
    {/* Page française indexée, visiteur non francophone : proposition discrète de la version anglaise. */}
    {lang === 'fr' && !noindex && pagePaths.en !== pagePaths.fr && <LangSuggest enPath={pagePaths.en} />}
    <Head>
      <html lang={lang} />
      <title>{title}</title>
      <meta name="description" content={description} />
      {/* Une page noindex ne déclare ni canonique ni variantes de langue : les deux signaux se contrediraient. */}
      {noindex && <meta name="robots" content="noindex, follow" />}
      {!noindex && <link rel="canonical" href={url} />}
      {!noindex && <link rel="alternate" hrefLang="fr" href={`${SITE_URL}${pagePaths.fr}`} />}
      {!noindex && <link rel="alternate" hrefLang="en" href={`${SITE_URL}${pagePaths.en}`} />}
      {!noindex && <link rel="alternate" hrefLang="x-default" href={`${SITE_URL}${pagePaths.fr}`} />}
      <meta property="og:site_name" content="Château Latour Ségur Suites & Spa" />
      <meta property="og:type" content="website" />
      <meta property="og:locale" content={lang === 'fr' ? 'fr_FR' : 'en_GB'} />
      <meta property="og:locale:alternate" content={lang === 'fr' ? 'en_GB' : 'fr_FR'} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={image} />
      {image === OG_IMAGE && <meta property="og:image:width" content="1200" />}
      {image === OG_IMAGE && <meta property="og:image:height" content="630" />}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />
      {children}
    </Head>
    </>
  )
}
