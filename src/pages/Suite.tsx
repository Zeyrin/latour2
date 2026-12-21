import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, ArrowUpRight, Expand, Globe, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Brand } from '../components/Brand'
import { DevCredit } from '../components/DevCredit'
import { InstallApp } from '../components/InstallApp'
import { BookingForm } from '../components/BookingForm'
import { Modal } from '../components/Modal'
import { Picture } from '../components/Picture'
import { Seo } from '../components/Seo'
import { GIFT_URL, SITE_URL, contact, guestReviews, ratingLabel, suiteCommon, suiteDetails, suiteIds, suitePhotos, suites, type SuiteId } from '../lib/content'
import { LangContext, locales, paths, suitePaths, type Lang } from '../lib/i18n'
import { DIRECT_PERK_LINE, MIN_NIGHTS, RATES, breakfastIncluded, formatEuros, offerPrice, winterOfferText } from '../lib/pricing'
import { useWinterOffer } from '../lib/winterOffer'
import { track } from '../lib/track'
import { ui } from '../lib/ui'
import { guidesIndexPaths } from '../lib/guides'
import { readBookingLink, type BookingLink } from '../lib/deeplink'

/** Données structurées de la fiche : la chambre, son prix de départ et le fil d'Ariane (schema.org). */
function suiteJsonLd(id: SuiteId, lang: Lang) {
  const t = ui[lang]
  const detail = suiteDetails[lang][id]
  const label = suites[lang].find((suite) => suite.id === id)!.label
  const url = `${SITE_URL}${suitePaths(id)[lang]}`
  const home = `${SITE_URL}${paths.home[lang]}`
  const maxGuests = RATES[id].maxGuests
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'HotelRoom',
        '@id': `${url}#suite`,
        name: label,
        description: [detail.tagline, ...detail.story].join(' '),
        url,
        image: suitePhotos[id].map((src) => `${SITE_URL}${src}`),
        floorSize: { '@type': 'QuantitativeValue', value: Number.parseInt(detail.surface, 10) || undefined, unitCode: 'MTK' },
        occupancy: { '@type': 'QuantitativeValue', minValue: 1, maxValue: maxGuests },
        bed: detail.beds,
        amenityFeature: [...detail.features, ...suiteCommon[lang]].map((name) => ({ '@type': 'LocationFeatureSpecification', name, value: true })),
        containedInPlace: { '@id': `${SITE_URL}/#etablissement` },
      },
      {
        '@type': 'Offer',
        '@id': `${url}#offre`,
        name: t.suitePage.book,
        url,
        itemOffered: { '@id': `${url}#suite` },
        priceSpecification: { '@type': 'UnitPriceSpecification', price: RATES[id].night / 100, priceCurrency: 'EUR', unitText: lang === 'fr' ? 'nuit' : 'night', referenceQuantity: { '@type': 'QuantitativeValue', value: 1, unitCode: 'DAY' } },
        availability: 'https://schema.org/InStock',
      },
      {
        '@type': 'WebPage',
        '@id': `${url}#page`,
        url,
        name: t.suitePage.seoTitle(detail.seo.title),
        inLanguage: lang,
        isPartOf: { '@id': `${SITE_URL}/#website` },
        about: { '@id': `${url}#suite` },
        breadcrumb: { '@id': `${url}#ariane` },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${url}#ariane`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: t.homeKeywordLink, item: home },
          { '@type': 'ListItem', position: 2, name: label, item: url },
        ],
      },
    ],
  }
}

/** La page détaillée d'une suite : caractéristiques, photographies et réservation. */
export function SuitePage({ id, lang = 'fr' }: { id: SuiteId; lang?: Lang }) {
  const t = ui[lang]
  const p = t.suitePage
  const other: Lang = lang === 'fr' ? 'en' : 'fr'
  const detail = suiteDetails[lang][id]
  const label = suites[lang].find((suite) => suite.id === id)!.label
  const number = suiteIds.indexOf(id) + 1
  const photos = suitePhotos[id]
  const rate = RATES[id]
  const price = p.fromPerNight(formatEuros(rate.night, locales[lang]))
  const minNights = rate.minNights ?? MIN_NIGHTS
  const offerOn = useWinterOffer()
  const offer = winterOfferText(lang)
  const [booking, setBooking] = useState(false)
  const [link, setLink] = useState<BookingLink | null>(null)
  const [photoIndex, setPhotoIndex] = useState<number | null>(null)
  const [slideIndex, setSlideIndex] = useState(0)
  const trackRef = useRef<HTMLDivElement>(null)
  const showPhoto = (step: number) => setPhotoIndex((current) => current === null ? null : (current + step + photos.length) % photos.length)

  useEffect(() => { track('suite_view', { suite: id, lang }) }, [id, lang])

  // Lien « /suites/eau?reserver&arrivee=…&depart=…&personnes=2 » : ouvre la réservation pré-remplie.
  useEffect(() => {
    const fromUrl = readBookingLink(window.location.search)
    if (!fromUrl) return
    const timer = window.setTimeout(() => { setLink(fromUrl); setBooking(true) }, 0)
    return () => window.clearTimeout(timer)
  }, [id])

  // Une fiche s'ouvre toujours en haut de page (le lien vient souvent du bas de l'accueil ou d'une autre fiche).
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    trackRef.current?.scrollTo({ left: 0, behavior: 'instant' })
  }, [id])

  /** La photo dont le bord gauche est le plus proche du bord gauche de la galerie. */
  function onTrackScroll() {
    const track = trackRef.current
    if (!track) return
    const slides = Array.from(track.children) as HTMLElement[]
    const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4
    const nearest = atEnd ? slides.length - 1 : slides.reduce((best, el, i) => Math.abs(el.offsetLeft - track.scrollLeft) < Math.abs(slides[best].offsetLeft - track.scrollLeft) ? i : best, 0)
    setSlideIndex(nearest)
  }

  // Glisser du doigt dans la visionneuse plein écran.
  const touchStart = useRef<number | null>(null)

  useEffect(() => {
    if (photoIndex === null) return
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') showPhoto(1)
      if (event.key === 'ArrowLeft') showPhoto(-1)
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  })

  const facts = [
    { label: p.surface, value: detail.surface },
    { label: p.guests, value: detail.guests },
    { label: p.beds, value: detail.beds },
  ]

  return (
    <LangContext.Provider value={lang}>
      <div className={`suite-page suite-page-${id}`}>
        <Seo lang={lang} page={suitePaths(id)} title={p.seoTitle(detail.seo.title)} description={p.seoDescription(detail.seo.description, formatEuros(rate.night, locales[lang]))} image={photos[0] ? `${SITE_URL}${photos[0]}` : undefined}><script type="application/ld+json">{JSON.stringify(suiteJsonLd(id, lang))}</script></Seo>
        <header className="suite-header">
          <Link to={paths.home[lang]} className="suite-header-brand" aria-label={t.homeLabel}><Brand /></Link>
          <Link to={`${paths.home[lang]}#les-suites`} className="suite-back"><ArrowLeft size={15} strokeWidth={1.25} />{p.back}</Link>
          <div className="suite-header-actions">
            <Link to={suitePaths(id)[other]} className="lang-switch" hrefLang={other} lang={other} aria-label={t.switchLang}><Globe size={14} strokeWidth={1.25} />{t.switchLabel}</Link>
            <button className="button header-cta" onClick={() => setBooking(true)}>{p.book} <ArrowUpRight size={15} strokeWidth={1.5} /></button>
          </div>
        </header>

        <main>
          <section className="suite-hero page-width" aria-labelledby="suite-heading">
            <div className="suite-hero-head">
              <div>
                <nav className="suite-breadcrumb" aria-label={t.breadcrumbLabel}><ol><li><Link to={paths.home[lang]}>{t.homeKeywordLink}</Link></li><li aria-current="page">{label}</li></ol></nav>
                <p className="eyebrow">{String(number).padStart(2, '0')} / 05 · {t.suitesListEyebrow}</p>
                <h1 id="suite-heading">{label}</h1>
              </div>
              <ul className="suite-facts" aria-label={p.facts}>{facts.map((fact) => <li key={fact.label}><span className="suite-key-label">{fact.label}</span>{fact.value}</li>)}</ul>
            </div>

            <div className="suite-gallery" aria-label={p.photos}>
              {photos.length > 0
                ? <>
                  <div className="suite-gallery-track" ref={trackRef} onScroll={onTrackScroll} tabIndex={0} aria-label={p.photos}>
                    {photos.map((src, index) => <button key={src} className="suite-shot" onClick={() => setPhotoIndex(index)} aria-label={`${t.enlarge} ${t.suitePhotoAlt(label, index + 1)}`}><img src={src} alt={t.suitePhotoAlt(label, index + 1)} loading={index < 5 ? 'eager' : 'lazy'} decoding="async" {...(index === 0 ? { fetchPriority: 'high' as const } : {})} /></button>)}
                  </div>
                  <div className="suite-gallery-bar">
                    <span className="suite-gallery-count" aria-hidden="true">{String(slideIndex + 1).padStart(2, '0')} / {String(photos.length).padStart(2, '0')}</span>
                    <span className="suite-gallery-progress" aria-hidden="true"><span style={{ width: `${((slideIndex + 1) / photos.length) * 100}%` }} /></span>
                    <button type="button" className="suite-gallery-all" onClick={() => setPhotoIndex(0)}><Expand size={14} strokeWidth={1.25} />{t.showAllPhotos(photos.length)}</button>
                  </div>
                </>
                : <div className="suite-gallery-empty"><Picture name="chateau-panorama" alt={t.domainStoneAlt} priority sizes="100vw" /><p>{p.noPhotos}</p></div>}
            </div>
          </section>

          <section className="suite-body page-width" aria-label={p.features}>
            <div className="suite-story">
              <p className="suite-lead">{detail.tagline}</p>
              {detail.story.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              <h2 className="suite-subheading">{p.features}</h2>
              <ul className="suite-features">{detail.features.map((feature) => <li key={feature}>{feature}</li>)}</ul>
              <h2 className="suite-subheading">{p.common}</h2>
              <p className="suite-common">{suiteCommon[lang].map((item) => rate.breakfastIncluded && /petit-déjeuner|breakfast/i.test(item) ? p.breakfastOffered : item).join(' · ')}</p>
              <h2 className="suite-subheading">{p.reviews}</h2>
              <div className="suite-reviews">{guestReviews[lang].map((review) => <figure key={review.quote}><blockquote>{lang === 'fr' ? `«\u00a0${review.quote}\u00a0»` : `“${review.quote}”`}</blockquote><figcaption>{review.author} · {review.date}{review.translated ? ` · ${review.translated}` : ''}</figcaption></figure>)}</div>
            </div>
            <aside className="suite-book" aria-label={p.book}>
              <p className="suite-book-price"><span>{p.from}</span><strong>{formatEuros(rate.night, locales[lang])}</strong><span>{p.perNight}</span></p>
              {offerOn && <div className="suite-book-offer">
                <p className="suite-book-offer-price"><span className="winter-offer-name">{offer.name}</span>{p.offerNight(formatEuros(offerPrice(rate.night), locales[lang]))}</p>
                <p className="suite-book-offer-terms">{offer.terms} {offer.auto}</p>
              </div>}
              {rate.breakfastIncluded && <p className="suite-book-min suite-book-breakfast">{p.breakfastOffered}</p>}
              {minNights > 1 && <p className="suite-book-min">{p.minNights(minNights)}</p>}
              <p className="suite-rating"><Star size={12} strokeWidth={1.5} fill="currentColor" aria-hidden="true" />{ratingLabel(lang)}</p>
              <button className="button button-burgundy" onClick={() => setBooking(true)}>{p.book} <ArrowRight size={17} /></button>
              <p className="direct-perk">{DIRECT_PERK_LINE[lang]}</p>
              <p className="suite-note">{p.note}</p>
              <p className="ancv"><img src="/images/ancv.svg" alt="ANCV" width="45" height="25" loading="lazy" />{t.ancv}</p>
            </aside>
          </section>

          <nav className="suite-others" aria-labelledby="suite-others-heading">
            <h2 id="suite-others-heading" className="page-width">{p.others}</h2>
            <ul>{suites[lang].filter((suite) => suite.id !== id).map((suite) => { const cover = suitePhotos[suite.id][0]; const otherDetail = suiteDetails[lang][suite.id]; return <li key={suite.id}><Link to={suitePaths(suite.id)[lang]}><span className="suite-others-image">{cover && <img src={cover} alt="" loading="lazy" decoding="async" />}</span><span className="suite-others-name">{suite.label}<ArrowUpRight size={18} strokeWidth={1.25} /></span><span className="suite-others-facts">{otherDetail.surface} · {otherDetail.guests} · {p.fromPerNight(formatEuros(RATES[suite.id].night, locales[lang]))}{breakfastIncluded(suite.id) ? ` · ${p.breakfastOffered.toLowerCase()}` : ''}</span></Link></li> })}</ul>
          </nav>
        </main>

        <aside className="suite-mobile-bar" aria-label={p.bookShort}><span><strong>{label}</strong>{price}{offerOn && <em className="suite-mobile-offer">{p.offerMobile}</em>}</span><button className="button button-burgundy" onClick={() => setBooking(true)}>{p.bookShort}</button></aside>

        <footer className="suite-footer">
          <div className="page-width">
            <Link to={paths.home[lang]} aria-label={t.backToTop}><Brand /></Link>
            <address>{contact.address}, {contact.locality}<br /><a href={`tel:${contact.phoneLink}`}>{contact.phone}</a> · <a href={`mailto:${contact.email}`}>{contact.email}</a></address>
            <div className="suite-footer-links"><Link to={paths.home[lang]}>{t.homeKeywordLink}</Link><Link to={guidesIndexPaths[lang]}>{t.guidesLink}</Link><a href={GIFT_URL} target="_blank" rel="noopener" aria-label={`${t.footerGift} ${ui[lang].newWindow}`}>{t.footerGift}</a><Link to={paths.legal[lang]}>{t.legal}</Link><Link to={paths.privacy[lang]}>{t.privacy}</Link></div>
          </div>
          <InstallApp lang={lang} className="page-width suite-install" />
          <DevCredit lang={lang} className="page-width" />
        </footer>

        {booking && <Modal title={t.bookingModal} onClose={() => { setBooking(false); setLink(null) }} className="content-modal booking-modal"><BookingForm initialUniverse="suites" initialSuite={id} initialArrival={link?.arrival} initialDeparture={link?.departure} initialGuests={link?.guests} /></Modal>}
        {photoIndex !== null && <Modal title={`${t.photo} ${label}`} onClose={() => setPhotoIndex(null)} className="lightbox"><div className="lightbox-image" onTouchStart={(event) => { touchStart.current = event.touches[0].clientX }} onTouchEnd={(event) => { if (touchStart.current === null) return; const dx = event.changedTouches[0].clientX - touchStart.current; touchStart.current = null; if (Math.abs(dx) > 40) showPhoto(dx < 0 ? 1 : -1) }}><AnimatePresence mode="wait"><motion.img key={photos[photoIndex]} src={photos[photoIndex]} alt={t.suitePhotoAlt(label, photoIndex + 1)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }} /></AnimatePresence></div><div className="lightbox-bottom"><div><p>{label}</p><span>{String(photoIndex + 1).padStart(2, '0')} / {String(photos.length).padStart(2, '0')}</span></div><div className="lightbox-controls"><button className="icon-button" aria-label={t.prevPhoto} onClick={() => showPhoto(-1)}><ArrowLeft size={22} strokeWidth={1.25} /></button><button className="icon-button" aria-label={t.nextPhoto} onClick={() => showPhoto(1)}><ArrowRight size={22} strokeWidth={1.25} /></button></div></div></Modal>}
      </div>
    </LangContext.Provider>
  )
}
