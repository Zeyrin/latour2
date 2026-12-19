import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'framer-motion'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, ChevronDown, Gift, Globe, Instagram, MapPin, Menu, Phone, Plus, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { Brand, ChateauSketch } from './components/Brand'
import { DevCredit } from './components/DevCredit'
import { Modal } from './components/Modal'
import { Picture } from './components/Picture'
import { BookingForm } from './components/BookingForm'
import { Seo } from './components/Seo'
import { MomentNotice } from './components/MomentNotice'
import { SuitesShowcase } from './components/SuitesShowcase'
import { PracticalInfo } from './components/PracticalInfo'
import { GiftBanner } from './components/GiftBanner'
import { faqItems } from './lib/faq'
import { GIFT_URL, SITE_URL, SPA_URL, spaUrl, contact, ratingLabel, escapes, galleryPhotos, suiteCommon, suitePhotos, suites, universes, type SuiteId, type GalleryFilter, type GalleryPhoto, type Universe, type UniverseId } from './lib/content'
import { LangContext, locales, paths, suitePaths, type Lang } from './lib/i18n'
import { DIRECT_PERK_LINE, RATES, formatEuros } from './lib/pricing'
import { ui } from './lib/ui'
import { readBookingLink, type BookingLink } from './lib/deeplink'
import { guidesIndexPaths } from './lib/guides'
import { eventsPaths } from './lib/events'

type ModalState =
  | { type: 'booking'; universe?: UniverseId; message?: string; link?: BookingLink }
  | { type: 'universe'; id: UniverseId }
  | { type: 'escape'; id: string }
  | { type: 'story' }
  | null

interface LightboxPhoto { id: string; src: string; alt: string; title: string }

function Reveal({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return <motion.div className={className} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.08, margin: '0px 0px 80px 0px' }} transition={{ duration: 0.85, delay, ease: [0.22, 1, 0.36, 1] }}>{children}</motion.div>
}

/** Le bouton du chapitre ouvre une fiche (`onDiscover`) ou suit un lien (`href`, externe si `external`). */
/** `perk` : petite ligne sous le bouton, qui renvoie vers les suites (ex. l'accès au spa offert en réservant ici). */
function Chapter({ universe, caption, onDiscover, href, external, newWindow, perk }: { universe: Universe; caption: string; onDiscover?: () => void; href?: string; external?: boolean; newWindow: string; perk?: { text: string; link: string } }) {
  const action = <>{universe.action}<span className="arrow-circle"><ArrowUpRight size={20} strokeWidth={1.25} /></span></>
  return (
    <section className={`chapter chapter-${universe.id}`} id={universe.id} aria-labelledby={`heading-${universe.id}`}>
      <div className="chapter-inner page-width">
        <Reveal className="chapter-visual">
          <div className="chapter-image-wrap"><Picture name={universe.image} alt={universe.imageAlt} /><span className="image-index">{universe.number} <span>/</span> 03</span></div>
          <span className="photo-caption">{universe.art} — {caption}</span>
        </Reveal>
        <Reveal className="chapter-copy" delay={0.12}>
          <p className="eyebrow"><span className="chapter-number">{universe.number}</span>{universe.label}</p>
          <h2 id={`heading-${universe.id}`}>{universe.heading[0]}<br /><em>{universe.heading[1]}</em></h2>
          <p>{universe.description}</p>
          <p>{universe.detail}</p>
          <ul className="chapter-features">{universe.features.map((feature) => <li key={feature}>{feature}</li>)}</ul>
          {href && !external ? <Link className="text-link" to={href}>{action}</Link> : href ? <a className="text-link" href={href} target="_blank" rel="noopener" aria-label={`${universe.action} ${newWindow}`}>{action}</a> : <button className="text-link" onClick={onDiscover}>{action}</button>}
          {perk && <p className="chapter-perk">{perk.text} · <a href="#les-suites">{perk.link} <ArrowDown size={13} strokeWidth={1.5} aria-hidden="true" /></a></p>}
        </Reveal>
      </div>
    </section>
  )
}

/** Données structurées de l'accueil : un seul @graph (site, établissement, page, questions fréquentes) relié par @id. */
function jsonLd(lang: Lang) {
  const url = `${SITE_URL}${paths.home[lang]}`
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, url: `${SITE_URL}/`, name: 'Château Latour Ségur Suites & Spa', inLanguage: ['fr', 'en'], publisher: { '@id': `${SITE_URL}/#etablissement` } },
      establishment(lang),
      { '@type': 'WebPage', '@id': `${url}#page`, url, name: ui[lang].seoTitle, description: ui[lang].seoDescription, inLanguage: lang, isPartOf: { '@id': `${SITE_URL}/#website` }, about: { '@id': `${SITE_URL}/#etablissement` }, primaryImageOfPage: `${SITE_URL}/images/domaine.webp` },
      { '@type': 'FAQPage', '@id': `${url}#faq`, isPartOf: { '@id': `${url}#page` }, inLanguage: lang, mainEntity: faqItems(lang).map((item) => ({ '@type': 'Question', name: item.q, acceptedAnswer: { '@type': 'Answer', text: item.a } })) },
    ],
  }
}

function establishment(lang: Lang) {
  return {
    '@type': 'BedAndBreakfast',
    '@id': `${SITE_URL}/#etablissement`,
    name: 'Château Latour Ségur Suites & Spa',
    alternateName: 'Château Latour Ségur',
    description: ui[lang].jsonLdDescription,
    url: `${SITE_URL}${paths.home[lang]}`,
    inLanguage: lang,
    image: [`${SITE_URL}/images/domaine.webp`, `${SITE_URL}/images/chateau-panorama.webp`, `${SITE_URL}/images/cuvier.webp`],
    telephone: contact.phoneLink,
    email: contact.email,
    address: { '@type': 'PostalAddress', streetAddress: '1 lieu-dit Latour', postalCode: '33570', addressLocality: 'Lussac', addressRegion: 'Gironde', addressCountry: 'FR' },
    hasMap: contact.map,
    areaServed: ['Saint-Émilion', 'Lussac', 'Libourne', 'Bordeaux'],
    // Fourchette réelle des nuits (tarifs de lib/pricing.ts) plutôt que « €€€ ».
    priceRange: `${formatEuros(Math.min(...Object.values(RATES).map((rate) => rate.night)), locales[lang])} – ${formatEuros(Math.max(...Object.values(RATES).map((rate) => rate.night)), locales[lang])}`,
    numberOfRooms: 5,
    sameAs: ['https://www.instagram.com/chateaulatoursegur/', 'https://www.facebook.com/chateaulatoursegur', 'https://www.tripadvisor.fr/Hotel_Review-g1219485-d3479394-Reviews-Chateau_Latour_Segur_Suites_Spa-Lussac_Gironde_Nouvelle_Aquitaine.html', SPA_URL],
    amenityFeature: [{ '@type': 'LocationFeatureSpecification', name: 'Spa', value: true }, { '@type': 'LocationFeatureSpecification', name: ui[lang].jsonLdMeeting, value: true }, { '@type': 'LocationFeatureSpecification', name: lang === 'fr' ? 'Bain à remous privé dans la suite' : 'Private in-suite hot tub', value: true }, { '@type': 'LocationFeatureSpecification', name: 'Sauna', value: true }, ...suiteCommon[lang].map((name) => ({ '@type': 'LocationFeatureSpecification', name, value: true }))],
    // Les fiches suites décrivent chaque chambre en détail (pages/Suite.tsx).
    containsPlace: suites[lang].map((suite) => ({ '@type': 'HotelRoom', '@id': `${SITE_URL}${suitePaths(suite.id)[lang]}#suite`, name: suite.label, url: `${SITE_URL}${suitePaths(suite.id)[lang]}` })),
    makesOffer: suites[lang].map((suite) => ({ '@type': 'Offer', itemOffered: { '@id': `${SITE_URL}${suitePaths(suite.id)[lang]}#suite` }, priceSpecification: { '@type': 'UnitPriceSpecification', price: RATES[suite.id].night / 100, priceCurrency: 'EUR', unitText: lang === 'fr' ? 'nuit' : 'night' } })),
  }
}

function App({ lang = 'fr' }: { lang?: Lang }) {
  const t = ui[lang]
  const langUniverses = universes[lang]
  const other: Lang = lang === 'fr' ? 'en' : 'fr'
  const [loading, setLoading] = useState(true)
  const [galleryExpanded, setGalleryExpanded] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  // Barre « Réserver » du bas d'écran sur mobile : affichée une fois la photo d'accueil dépassée.
  const [pastHero, setPastHero] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [modal, setModal] = useState<ModalState>(null)
  const [filter, setFilter] = useState<GalleryFilter>('tous')
  const [lightbox, setLightbox] = useState<{ photos: LightboxPhoto[]; index: number } | null>(null)
  const lenisRef = useRef<Lenis | null>(null)
  const reducedMotion = useReducedMotion()
  const lightboxPhoto = lightbox?.photos[lightbox.index]
  const suiteLabel = (id: SuiteId) => suites[lang].find((suite) => suite.id === id)!.label
  const photosOfSuite = (id: SuiteId): LightboxPhoto[] => suitePhotos[id].map((src, index) => ({ id: src, src, alt: t.suitePhotoAlt(suiteLabel(id), index + 1), title: suiteLabel(id) }))
  const allSuitePhotos = suites[lang].flatMap((suite) => photosOfSuite(suite.id))
  const gallery: GalleryPhoto[] = [...galleryPhotos[lang], ...allSuitePhotos.map((photo) => ({ ...photo, category: 'suites' as const }))]
  const galleryFilterIds = (['tous', 'domaine', 'suites', 'evenements'] as GalleryFilter[]).filter((id) => id === 'tous' || gallery.some((photo) => photo.category === id))
  const filteredPhotos = gallery.filter((photo) => filter === 'tous' || photo.category === filter)
  const GALLERY_PREVIEW = 9
  const visiblePhotos = galleryExpanded ? filteredPhotos : filteredPhotos.slice(0, GALLERY_PREVIEW)
  const photoSrc = (photo: GalleryPhoto) => photo.src ?? `/images/${photo.image}.webp`
  const showPhoto = (step: number) => setLightbox((current) => current && { ...current, index: (current.index + step + current.photos.length) % current.photos.length })

  useEffect(() => {
    let cancelled = false
    const timeout = window.setTimeout(() => setLoading(false), 2500)
    const heroImage = document.querySelector<HTMLImageElement>('.hero-image img')
    const minimum = new Promise((resolve) => window.setTimeout(resolve, 800))
    Promise.allSettled([heroImage?.decode(), document.fonts.ready, minimum]).then(() => {
      if (!cancelled) { window.clearTimeout(timeout); setLoading(false) }
    })
    const onScroll = () => { setScrolled(window.scrollY > 45); setPastHero(window.scrollY > window.innerHeight * 0.7) }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      lenisRef.current = new Lenis({ autoRaf: true, duration: 1.15, smoothWheel: true, anchors: true })
    }
    return () => {
      cancelled = true
      window.clearTimeout(timeout)
      window.removeEventListener('scroll', onScroll)
      lenisRef.current?.destroy()
    }
  }, [])

  useEffect(() => {
    if (modal || menuOpen || lightbox) lenisRef.current?.stop()
    else lenisRef.current?.start()
  }, [modal, menuOpen, lightbox])

  useEffect(() => {
    if (!lightbox) return
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') showPhoto(1)
      if (event.key === 'ArrowLeft') showPhoto(-1)
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [lightbox])

  // Lien « ?reserver » (page d'annulation, publicités, partenaires) : ouvre la réservation des suites,
  // pré-remplie si l'adresse donne la suite, les dates ou le nombre de personnes (lib/deeplink.ts).
  useEffect(() => {
    const link = readBookingLink(window.location.search)
    if (!link) return
    const timer = window.setTimeout(() => setModal({ type: 'booking', universe: 'suites', link }), 0)
    return () => window.clearTimeout(timer)
  }, [])

  function book(universe?: UniverseId, message?: string) {
    setMenuOpen(false)
    setModal({ type: 'booking', universe, message })
  }

  function navigateFromMenu(id: string) {
    setMenuOpen(false)
    window.setTimeout(() => {
      const target = document.getElementById(id)
      if (!target) return
      if (lenisRef.current) lenisRef.current.scrollTo(target, { force: true })
      else target.scrollIntoView({ behavior: 'auto' })
      window.history.replaceState(null, '', `#${id}`)
    }, 80)
  }

  /** Liens externes : Spa TerreHappy® (spaterrehappy.fr) et boutique de cartes cadeaux Secretbox. */
  const externalProps = (label: string) => ({ target: '_blank', rel: 'noopener', 'aria-label': `${label} ${t.newWindow}` })
  const spaLink = (className: string, label: string, placement: string) => <a className={className} href={spaUrl(placement, lang)} {...externalProps(label)}>{label}<ArrowUpRight size={16} strokeWidth={1.25} /></a>
  const giftLink = (className: string, label: string, size = 17) => <a className={className} href={GIFT_URL} {...externalProps(label)}>{label}<ArrowUpRight size={size} strokeWidth={1.25} /></a>

  return (
    <LangContext.Provider value={lang}>
    <MotionConfig reducedMotion="user">
      <Seo lang={lang} page="home" title={t.seoTitle} description={t.seoDescription}>
        {/* Image d'accueil préchargée sur l'accueil seulement (les fiches suites ne l'affichent pas). */}
        <link rel="preload" href="/images/domaine.webp" as="image" media="(min-width: 701px)" />
        <link rel="preload" href="/images/domaine-mobile.webp" as="image" media="(max-width: 700px)" />
        <script type="application/ld+json">{JSON.stringify(jsonLd(lang))}</script>
      </Seo>
      <AnimatePresence>
        {loading && <motion.div className="preloader" aria-hidden="true" initial={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reducedMotion ? 0.1 : 0.6 }}><ChateauSketch /><Brand /><span className="preloader-line" /></motion.div>}
      </AnimatePresence>

      <a href="#univers" className="skip-link">{t.skip}</a>
      <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
        <a href="#accueil" className="header-brand" aria-label={t.homeLabel}><Brand /></a>
        <nav className="desktop-nav" aria-label={t.mainNav}>
          <a href="#univers">{t.nav.univers}</a>
          <a href="#domaine">{t.nav.domaine}</a>
          <a href="#spa">{t.nav.spa}</a>
          <a href="#echappees">{t.nav.echappees}</a>
          <a href="#galerie">{t.nav.galerie}</a>
        </nav>
        <div className="header-actions">
          <Link to={paths.home[other]} className="lang-switch" hrefLang={other} lang={other} aria-label={t.switchLang}><Globe size={14} strokeWidth={1.25} />{t.switchLabel}</Link>
          <a className="header-gift" href={GIFT_URL} {...externalProps(t.footerGift)}><Gift size={15} strokeWidth={1.4} aria-hidden="true" /><span>{t.footerGift}</span></a>
          <button className="button header-cta" onClick={() => book('suites')}>{t.cta} <ArrowUpRight size={15} strokeWidth={1.5} /></button>
          <button className="menu-toggle" onClick={() => setMenuOpen(true)} aria-label={t.openMenu} aria-expanded={menuOpen}><span>{t.menu}</span><Menu size={25} strokeWidth={1.2} /></button>
        </div>
      </header>

      <main>
        <section className="hero" id="accueil" aria-labelledby="hero-heading">
          <div className="hero-image"><picture><source media="(max-width: 700px)" srcSet="/images/domaine-mobile.webp" width={750} height={884} /><img src="/images/domaine.webp" width={1600} height={1067} alt={t.heroAlt} fetchPriority="high" loading="eager" decoding="sync" /></picture></div>
          <div className="hero-shade" />
          <motion.div className="hero-content" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.15, delay: 0.65 }}>
            <h1 className="eyebrow hero-eyebrow" id="hero-heading"><span /><span className="hero-h1-text">{t.heroH1.split(/(Saint-Émilion)/).map((part, i) => i % 2 ? <span key={i} className="nowrap">{part}</span> : part)}</span><span /></h1>
            <p className="hero-title">{t.heroTitle[0]}<br /><em>{t.heroTitle[1]}</em></p>
            <p className="hero-subtitle">{t.heroSubtitle[0]}{' '}<br />{t.heroSubtitle[1]}</p>
            <p className="hero-rating"><Star size={12} strokeWidth={1.5} fill="currentColor" aria-hidden="true" />{ratingLabel(lang)}</p>
            <a href="#les-suites" className="hero-discover">{t.heroDiscover(formatEuros(Math.min(...Object.values(RATES).map((rate) => rate.night)), locales[lang]))} <ArrowDown size={15} strokeWidth={1.5} /></a>
          </motion.div>
          <div className="hero-bottom">
            <span className="hero-location"><MapPin size={14} strokeWidth={1.25} />{t.heroLocation}</span>
            <a href="#univers" className="scroll-cue" aria-label={t.scrollCue}><span>{t.scrollCueText}</span><span className="scroll-line" /></a>
            <div className="heritage-mark"><ChateauSketch /><span>{t.heritage[0]}<br /><span>{t.heritage[1]}</span></span></div>
          </div>
        </section>

        <GiftBanner lang={lang} />

        <section className="universes-section section-space" id="univers" aria-labelledby="universes-heading">
          <div className="page-width">
            <Reveal className="section-heading triptych-heading">
              <div><p className="eyebrow">{t.universesEyebrow}</p><h2 id="universes-heading">{t.universesTitle[0]}<br className="mobile-break" /> <em>{t.universesTitle[1]}</em></h2></div>
              <p className="section-intro">{t.universesIntro[0]}{' '}<br />{t.universesIntro[1]}</p>
            </Reveal>
            <div className="triptych">
              {langUniverses.map((universe, index) => <Reveal key={universe.id} delay={index * 0.1} className="triptych-reveal"><a href={`#${universe.id}`} className={`universe-card universe-${universe.id}`}>
                <Picture name={universe.image} alt={universe.imageAlt} sizes="(max-width: 700px) 100vw, 33vw" />
                <div className="universe-shade" />
                <div className="universe-top"><span>{universe.number}</span><span>{universe.art}</span></div>
                <div className="universe-bottom"><h3>{universe.title[0]}<br /><em>{universe.title[1]}</em></h3><p>{universe.tagline}</p><span className="universe-link">{t.discoverUniverse} <span className="arrow-circle"><ArrowUpRight size={21} strokeWidth={1.2} /></span></span></div>
              </a></Reveal>)}
            </div>
            <Reveal className="triptych-footnote"><span />{t.triptychNote}<span /></Reveal>
          </div>
        </section>

        <section className="domain-section section-space" id="domaine" aria-labelledby="domain-heading">
          <div className="domain-grid page-width">
            <Reveal className="domain-visual"><div className="domain-main-photo"><Picture name="parc" alt={t.domainParcAlt} /></div><div className="domain-small-photo"><Picture name="chateau-panorama" alt={t.domainStoneAlt} /><span>{t.domainSmall}</span></div><span className="vertical-caption">{t.domainVertical}</span></Reveal>
            <Reveal className="domain-copy" delay={0.12}>
              <p className="eyebrow">{t.domainEyebrow}</p>
              <h2 id="domain-heading">{t.domainTitle[0]}<br /><em>{t.domainTitle[1]}</em></h2>
              <p>{t.domainLead[0]}<br />{t.domainLead[1]}</p>
              <p>{t.domainText}</p>
              <blockquote>{t.domainQuote}</blockquote>
              <div className="host-signature"><span>Corinne & André</span><span className="eyebrow">{t.hosts}</span></div>
              <button className="text-link" onClick={() => setModal({ type: 'story' })}>{t.storyLink} <ArrowUpRight size={18} strokeWidth={1.2} /></button>
            </Reveal>
          </div>
          <Reveal className="domain-values page-width"><div><ChateauSketch /><span>{t.values.house[0]}<br /><em>{t.values.house[1]}</em></span></div><span className="value-separator" /><p>{t.values.calm[0]}<br /><em>{t.values.calm[1]}</em></p><span className="value-separator" /><div className="domain-address"><MapPin size={25} strokeWidth={0.8} /><span>{t.values.vines[0]}<br /><em>{t.values.vines[1]}</em></span></div></Reveal>
        </section>

        <div className="chapters">{langUniverses.map((universe) => <Fragment key={universe.id}>
          {universe.id === 'suites' && <SuitesShowcase universe={universe} lang={lang} />}
          {universe.id === 'spa' && <Chapter universe={universe} caption={t.photoCaption} href={spaUrl('chapitre', lang)} external newWindow={t.newWindow} perk={{ text: DIRECT_PERK_LINE[lang], link: t.seeSuites }} />}
          {universe.id === 'evenements' && <Chapter universe={universe} caption={t.photoCaption} href={eventsPaths[lang]} newWindow={t.newWindow} />}
        </Fragment>)}</div>

        <section className="escapes-section section-space" id="echappees" aria-labelledby="escapes-heading"><div className="page-width">
          <Reveal className="section-heading"><div><p className="eyebrow">{t.escapesEyebrow}</p><h2 id="escapes-heading">{t.escapesTitle[0]} <em>{t.escapesTitle[1]}</em></h2></div><p className="section-intro">{t.escapesIntro[0]}{' '}<br />{t.escapesIntro[1]}</p></Reveal>
          <div className="escape-grid">{escapes[lang].map((escape, index) => <Reveal key={escape.id} delay={index * 0.1}>{(() => { const content = <><div className="escape-image"><Picture name={escape.image} alt={escape.alt} sizes="(max-width: 700px) 100vw, 33vw" /><span className="escape-image-arrow"><ArrowUpRight size={20} strokeWidth={1.25} /></span></div><div className="escape-card-content"><p className="eyebrow">{escape.label}</p><h3>{escape.title}</h3><p>{escape.text}</p><span className="text-link">{escape.href ? t.spaSite : t.composeEscape} <ArrowRight size={16} strokeWidth={1.25} /></span></div></>; return escape.href ? <a className="escape-card" href={escape.href} {...externalProps(`${escape.title} — ${t.spaSite}`)}>{content}</a> : <button className="escape-card" onClick={() => setModal({ type: 'escape', id: escape.id })}>{content}</button> })()}</Reveal>)}</div>
          <Reveal className="gift-note"><span>{t.gift[0]} <em>{t.gift[1]}</em></span>{giftLink('text-link', t.giftCta)}</Reveal>
        </div></section>

        <section className="interlude" aria-label={t.interludeLabel}><Picture name="chateau-panorama" alt={t.interludeAlt} sizes="100vw" /><div className="interlude-shade" /><Reveal className="interlude-content"><p className="eyebrow">{t.interludeEyebrow}</p><p className="interlude-quote">{t.interludeQuote[0]}{' '}<br />{t.interludeQuote[1]} <em>{t.interludeQuote[2]}</em></p><span className="interlude-line" /></Reveal></section>

        <section className="gallery-section section-space" id="galerie" aria-labelledby="gallery-heading"><div className="page-width">
          <Reveal className="gallery-heading"><p className="eyebrow">{t.galleryEyebrow}</p><h2 id="gallery-heading">{t.galleryTitle[0]} <em>{t.galleryTitle[1]}</em></h2><p>{t.galleryIntro}</p></Reveal>
          <div className="gallery-filters" aria-label={t.galleryFilterLabel}>{galleryFilterIds.map((id) => <button key={id} className={filter === id ? 'is-active' : ''} onClick={() => setFilter(id)} aria-pressed={filter === id}>{t.galleryFilters[id]}{filter === id && <motion.span className="filter-underline" layoutId="gallery-filter" transition={{ duration: 0.4 }} />}</button>)}</div>
          <motion.div layout className={`gallery-grid ${filter !== 'tous' ? 'is-filtered' : ''}`}><AnimatePresence mode="popLayout">{visiblePhotos.map((photo, index) => <motion.button layout key={photo.id} className="gallery-photo" onClick={() => setLightbox({ index, photos: visiblePhotos.map((item) => ({ id: item.id, src: photoSrc(item), alt: item.alt, title: item.title })) })} aria-label={`${t.enlarge} ${photo.title}`} initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>{photo.image ? <Picture name={photo.image} alt={photo.alt} sizes="(max-width: 640px) 50vw, 33vw" /> : <img src={photoSrc(photo)} alt={photo.alt} loading="lazy" decoding="async" />}<span className="gallery-photo-overlay" /><span className="gallery-photo-title">{photo.title}</span><span className="gallery-plus"><Plus size={19} strokeWidth={1.2} /></span></motion.button>)}</AnimatePresence></motion.div>
          {filteredPhotos.length > GALLERY_PREVIEW && <div className="gallery-more"><button type="button" className="text-link" onClick={() => setGalleryExpanded((open) => !open)} aria-expanded={galleryExpanded}>{galleryExpanded ? t.showFewerPhotos : t.showAllPhotos(filteredPhotos.length)}</button></div>}
          <p className="gallery-note">{t.galleryNote}</p>
        </div></section>

        <PracticalInfo lang={lang} onBook={() => book('suites')} />

        <section className="closing-section" id="contact" aria-labelledby="closing-heading"><ChateauSketch className="closing-sketch" /><Reveal className="closing-content"><p className="eyebrow">{t.closingEyebrow}</p><h2 id="closing-heading">{t.closingTitle[0]}<br /><em>{t.closingTitle[1]}</em></h2><p>{t.closingText[0]}<br />{t.closingText[1]}</p><div className="closing-choices">{langUniverses.map((universe) => universe.id === 'spa' ? <a key={universe.id} href={spaUrl('contact', lang)} {...externalProps(t.closingChoices[universe.id])}>{t.closingChoices[universe.id]}<ArrowUpRight size={17} strokeWidth={1.25} /></a> : universe.id === 'evenements' ? <Link key={universe.id} to={`${eventsPaths[lang]}#devis`}>{t.closingChoices[universe.id]}<ArrowUpRight size={17} strokeWidth={1.25} /></Link> : <button key={universe.id} onClick={() => book(universe.id)}>{t.closingChoices[universe.id]}<ArrowUpRight size={17} strokeWidth={1.25} /></button>)}</div><span className="closing-signature">Corinne & André</span></Reveal></section>
      </main>

      <footer className="site-footer"><div className="footer-main page-width">
        <div className="footer-brand"><a href="#accueil" aria-label={t.backToTop}><Brand sketch /></a><p className="footer-keyword"><Link to={paths.home[lang]}>{t.homeKeywordLink}</Link></p><p>{t.footerTagline[0]}<br />{t.footerTagline[1]}</p><p className="ancv"><img src="/images/ancv.svg" alt="ANCV" width="45" height="25" loading="lazy" />{t.ancv}</p></div>
        <div className="footer-column"><h3>{t.footerHouse}</h3><a href="#domaine">{t.menuLinks.domaine}</a><a href="#les-suites">{t.menuLinks.suites}</a>{spaLink('footer-external', t.menuLinks.spa, 'footer')}<Link to={eventsPaths[lang]}>{t.menuLinks.evenements}</Link></div>
        <div className="footer-column"><h3>{t.footerMoments}</h3><a href="#echappees">{t.menuLinks.echappees}</a><a href={GIFT_URL} {...externalProps(t.footerGift)}>{t.footerGift}</a><a href="#galerie">{t.menuLinks.galerie}</a><a href="#infos">{t.menuLinks.infos}</a><Link to={guidesIndexPaths[lang]}>{t.guidesLink}</Link><button onClick={() => book('suites')}>{t.footerPlan}</button></div>
        <div className="footer-column footer-contact"><h3>{t.footerContact}</h3><address>{contact.address}<br />{contact.locality}</address><a href={`tel:${contact.phoneLink}`}>{contact.phone}</a><a className="footer-email" href={`mailto:${contact.email}`}>{contact.email}</a><a href={contact.map} target="_blank" rel="noopener noreferrer" className="footer-map">{t.directions} <ArrowUpRight size={14} /></a></div>
      </div><div className="footer-bottom page-width"><p>© {new Date().getFullYear()} Château Latour Ségur Suites & Spa</p><div><Link to={paths.legal[lang]}>{t.legal}</Link><Link to={paths.privacy[lang]}>{t.privacy}</Link><Link to={paths.home[other]} hrefLang={other} lang={other}>{t.switchLang}</Link></div><a className="instagram-link" href="https://www.instagram.com/chateaulatoursegur/" target="_blank" rel="noopener noreferrer" aria-label={t.instagramLabel}><Instagram size={17} strokeWidth={1.2} /><span>{t.instagramText}</span><ArrowUpRight size={13} /></a></div><DevCredit lang={lang} className="page-width" /></footer>

      {menuOpen && <Modal title={t.menuTitle} onClose={() => setMenuOpen(false)} className="mobile-menu"><Brand sketch /><p className="eyebrow">{t.menuWelcome}</p><nav aria-label={t.mobileNav}>{([['domaine', t.menuLinks.domaine], ['les-suites', t.menuLinks.suites], ['spa', t.menuLinks.spa], ['evenements', t.menuLinks.evenements], ['echappees', t.menuLinks.echappees], ['galerie', t.menuLinks.galerie], ['infos', t.menuLinks.infos]] as const).map(([id, text], index) => <button key={id} onClick={() => navigateFromMenu(id)}><span>0{index + 1}</span>{text}<ArrowUpRight size={18} strokeWidth={1.2} /></button>)}<a href={GIFT_URL} {...externalProps(t.footerGift)} onClick={() => setMenuOpen(false)}><span>08</span>{t.footerGift}<ArrowUpRight size={18} strokeWidth={1.2} /></a></nav><button className="button button-burgundy" onClick={() => book('suites')}>{t.cta} <ArrowUpRight size={17} /></button><a className="mobile-menu-phone" href={`tel:${contact.phoneLink}`}>{contact.phone}</a><Link className="mobile-menu-lang" to={paths.home[other]} hrefLang={other} lang={other} onClick={() => setMenuOpen(false)}><Globe size={15} strokeWidth={1.25} />{t.switchLang}</Link></Modal>}

      {modal && <Modal key={modal.type} title={modal.type === 'booking' ? t.bookingModal : t.discoverModal} onClose={() => setModal(null)} className={`content-modal ${modal.type === 'booking' ? 'booking-modal' : ''}`}>
        {modal.type === 'booking' && <BookingForm initialUniverse={modal.universe} initialMessage={modal.message} initialSuite={modal.link?.suite} initialArrival={modal.link?.arrival} initialDeparture={modal.link?.departure} initialGuests={modal.link?.guests} />}
        {modal.type === 'universe' && (() => { const universe = langUniverses.find((item) => item.id === modal.id)!; return <><div className="detail-image"><Picture name={universe.image} alt={universe.imageAlt} /></div><div className="detail-body"><p className="eyebrow">{universe.art}</p><h2>{universe.title[0]}<br /><em>{universe.title[1]}</em></h2><p>{universe.description}</p><div className="detail-options">{universe.options.map((option, index) => <details key={option.title} open={index === 0}><summary>{option.title}<ChevronDown size={18} strokeWidth={1.25} /></summary><p>{option.text}</p></details>)}</div><p className="detail-note">{t.detailNote}</p><div className="detail-actions"><button className="button button-burgundy" onClick={() => book(universe.id)}>{t.detailCta} <ArrowRight size={17} /></button></div></div></> })()}
        {modal.type === 'escape' && (() => { const escape = escapes[lang].find((item) => item.id === modal.id)!; return <><div className="detail-image"><Picture name={escape.image} alt={escape.alt} /></div><div className="detail-body"><p className="eyebrow">{escape.label}</p><h2>{escape.title}</h2><p>{escape.text}</p><p>{t.escapeText}</p><p className="detail-note">{t.escapeNote}</p><button className="button button-burgundy" onClick={() => book(escape.universe, escape.request)}>{t.composeEscape} <ArrowRight size={17} /></button></div></> })()}
        {modal.type === 'story' && <><div className="detail-image"><Picture name="domaine" alt={t.storyAlt} /></div><div className="detail-body"><p className="eyebrow">{t.storyEyebrow}</p><h2>{t.storyTitle[0]}<br /><em>{t.storyTitle[1]}</em></h2>{t.story.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}<span className="story-signature">{t.storySignature}</span><button className="button button-burgundy" onClick={() => book()}>{t.storyCta} <ArrowRight size={17} /></button></div></>}
      </Modal>}

      {pastHero && !menuOpen && !modal && !lightbox && <aside className="home-book-bar" aria-label={t.cta}>
        <a className="home-book-phone" href={`tel:${contact.phoneLink}`} aria-label={`${t.callLabel} ${contact.phone}`}><Phone size={18} strokeWidth={1.25} /></a>
        <span><strong>{t.bookBarTitle}</strong>{t.bookBarFrom(formatEuros(Math.min(...Object.values(RATES).map((rate) => rate.night)), lang === 'fr' ? 'fr-FR' : 'en-GB'))}</span>
        <button className="button button-burgundy" onClick={() => book('suites')}>{t.cta}</button>
      </aside>}

      <MomentNotice lang={lang} onBook={book} />

      {lightbox && lightboxPhoto && <Modal title={`${t.photo} ${lightboxPhoto.title}`} onClose={() => setLightbox(null)} className="lightbox"><div className="lightbox-image"><AnimatePresence mode="wait"><motion.img key={lightboxPhoto.id} src={lightboxPhoto.src} alt={lightboxPhoto.alt} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }} /></AnimatePresence></div><div className="lightbox-bottom"><div><p>{lightboxPhoto.title}</p><span>{String(lightbox.index + 1).padStart(2, '0')} / {String(lightbox.photos.length).padStart(2, '0')}</span></div><div className="lightbox-controls"><button className="icon-button" aria-label={t.prevPhoto} onClick={() => showPhoto(-1)}><ArrowLeft size={22} strokeWidth={1.25} /></button><button className="icon-button" aria-label={t.nextPhoto} onClick={() => showPhoto(1)}><ArrowRight size={22} strokeWidth={1.25} /></button></div></div></Modal>}
    </MotionConfig>
    </LangContext.Provider>
  )
}

export default App
