import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowRight, Check, Copy, Mail, Phone, Plus, Star } from 'lucide-react'
import { contact, ratingLabel, suites, universes, type SuiteId, type UniverseId } from '../lib/content'
import { Link } from 'react-router-dom'
import { locales, paths, useLang, type Lang } from '../lib/i18n'
import { bookingUi, payUi } from '../lib/ui'
import { BREAKFAST_PER_GUEST_NIGHT, MIN_DAYS_BEFORE_ARRIVAL, breakfastIncluded, RATES, formatEuros, isPricedSuite, parisToday, quote, type Quote, DIRECT_PERK_ITEM, WINTER_OFFER, winterOfferText, winterOfferVisible } from '../lib/pricing'
import { AvailabilityCalendar } from './AvailabilityCalendar'
import { track } from '../lib/track'
import { addDays, freeResource, isBooked, nightsBetween, type AvailabilityBlock } from '../lib/availability'

interface BookingFormProps {
  initialUniverse?: UniverseId
  initialMessage?: string
  initialSuite?: SuiteId
  /** Dates et nombre de personnes venus d'un lien (voir lib/deeplink.ts). */
  initialArrival?: string
  initialDeparture?: string
  initialGuests?: string
}

/** Photo de l'option petit-déjeuner. Provisoire (salle à manger) : à remplacer par la photo du petit-déjeuner. */
const BREAKFAST_PHOTO = '/images/salle-a-manger-small.webp'
const SPA_PHOTO = '/images/spa-bain-small.webp'

function dateLabel(value: string, lang: Lang) {
  if (!value) return bookingUi[lang].toAgree
  return new Intl.DateTimeFormat(locales[lang], { dateStyle: 'long' }).format(new Date(`${value}T12:00:00`))
}

/** « dim. 10 janv. » : nuits concernées par l'offre d'hiver, dans le récapitulatif. */
function shortNight(value: string, lang: Lang) {
  return new Intl.DateTimeFormat(locales[lang], { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${value}T12:00:00Z`))
}

function resourcesFor(universe: UniverseId | undefined, suite: SuiteId | '') {
  if (universe === 'suites') return suite ? [suite] : suites.fr.map((item) => item.id)
  return universe ? [universe] : []
}

async function loadAvailability(): Promise<AvailabilityBlock[] | null> {
  // Servi par api/availability.ts (clé Supabase uniquement côté serveur).
  try {
    const response = await fetch('/api/availability')
    if (!response.ok) return null
    const blocks: unknown = await response.json()
    return Array.isArray(blocks) ? blocks as AvailabilityBlock[] : null
  } catch {
    return null
  }
}

/** Le paiement en ligne n'est proposé que s'il est configuré côté serveur (api/checkout.ts). */
async function loadOnlineBooking() {
  try {
    const response = await fetch('/api/checkout')
    if (!response.ok) return false
    const body = await response.json() as { enabled?: unknown }
    return body.enabled === true
  } catch {
    return false
  }
}

function fullName(values: FormData) {
  return [values.get('given-name'), values.get('family-name')].map((part) => String(part || '').trim()).filter(Boolean).join(' ')
}

async function saveRequest(values: FormData, universe?: UniverseId, suite?: SuiteId | '') {
  if (values.get('website')) return
  try {
    // Enregistré par api/booking-request.ts (clé Supabase uniquement côté serveur).
    await fetch('/api/booking-request', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: fullName(values),
        email: String(values.get('email') || '').trim(),
        phone: String(values.get('phone') || '').trim() || null,
        universe: universe ?? null,
        suite: universe === 'suites' && suite ? suite : null,
        arrival: String(values.get('arrival') || '') || null,
        departure: String(values.get('departure') || '') || null,
        guests: Number(values.get('guests')) || null,
        message: String(values.get('message') || '').trim() || null,
        breakfast: universe === 'suites' && (values.get('breakfast') === 'on' || breakfastIncluded(suite)),
        spaCallback: values.get('spa') === 'on',
      }),
      keepalive: true,
    })
  } catch {
    // ponytail: échec silencieux, le brouillon e-mail reste disponible
  }
}

export function BookingForm({ initialUniverse, initialMessage = '', initialSuite, initialArrival = '', initialDeparture = '', initialGuests = '2' }: BookingFormProps) {
  const lang = useLang()
  const t = bookingUi[lang]
  const [universe, setUniverse] = useState<UniverseId | undefined>(initialUniverse)
  // Dates venues d'un lien : ignorées si elles tombent avant la première arrivée possible.
  const linkDatesOk = Boolean(initialArrival) && initialArrival >= addDays(parisToday(), MIN_DAYS_BEFORE_ARRIVAL)
  const [arrival, setArrival] = useState(linkDatesOk ? initialArrival : '')
  const [departure, setDeparture] = useState(linkDatesOk ? initialDeparture : '')
  const [draft, setDraft] = useState('')
  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState(false)
  const [guestName, setGuestName] = useState('')
  const [savedValues, setSavedValues] = useState<Record<string, string>>({})
  const [suite, setSuite] = useState<SuiteId | ''>(initialSuite ?? '')
  const [blocks, setBlocks] = useState<AvailabilityBlock[]>([])
  const [availability, setAvailability] = useState<'loading' | 'ready' | 'offline'>('loading')
  const [dateError, setDateError] = useState('')
  // Réservation en ligne coupée côté serveur (ou injoignable) : on invite à appeler, il n'y a plus de demande sans paiement pour les suites.
  const [onlineOff, setOnlineOff] = useState(false)
  const [paying, setPaying] = useState(false)
  const [payError, setPayError] = useState('')
  const [guests, setGuests] = useState(initialGuests)
  const [breakfast, setBreakfast] = useState(false)
  const [spaCallback, setSpaCallback] = useState(false)
  // Message facultatif replié pour les suites (un champ de moins avant le paiement) ; toujours ouvert pour un devis.
  const [messageClicked, setMessageOpen] = useState(false)
  const p = payUi[lang]
  const datesRef = useRef<HTMLFieldSetElement>(null)
  const suitesRef = useRef<HTMLFieldSetElement>(null)
  const now = new Date()
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  const resources = resourcesFor(universe, suite)
  const nights = arrival && departure ? nightsBetween(arrival, departure) : 0
  const online = universe === 'suites'
  const messageOpen = messageClicked || !online || Boolean(initialMessage) || Boolean(savedValues.message)
  // Même date du jour que le serveur (heure de Paris), quel que soit le fuseau du visiteur.
  const firstBookable = addDays(parisToday(), MIN_DAYS_BEFORE_ARRIVAL)
  const maxGuests = online && isPricedSuite(suite) ? RATES[suite].maxGuests : 500
  // Eau et Bois : petit-déjeuner offert, coché d'office et sans supplément.
  const breakfastFree = universe === 'suites' && breakfastIncluded(suite)
  const priced = online && suite && arrival && departure ? quote(suite, arrival, departure, Number(guests), parisToday(), { breakfast }) : null
  const currentQuote: Quote | null = priced && !('error' in priced) ? priced : null
  const money = (cents: number) => formatEuros(cents, locales[lang])
  // Offre d'hiver (−20 % du dimanche au jeudi) : annoncée tant que la période n'est pas finie, déduite automatiquement du prix.
  const offerOn = online && winterOfferVisible()
  const offer = winterOfferText(lang)
  const offerNights = currentQuote ? currentQuote.nightly.filter((night) => night.price < night.full) : []

  useEffect(() => {
    let active = true
    void loadAvailability().then((result) => {
      if (!active) return
      setBlocks(result ?? [])
      setAvailability(result ? 'ready' : 'offline')
      // Dates venues d'un lien : retirées si la suite n'est plus libre.
      if (linkDatesOk && result && !freeResource(result, resourcesFor(initialUniverse, initialSuite ?? ''), initialArrival, initialDeparture || addDays(initialArrival, 1))) changeDates('', '')
    })
    void loadOnlineBooking().then((enabled) => { if (active) setOnlineOff(!enabled) })
    track('booking_open', { universe: initialUniverse ?? 'choix', suite: initialSuite || 'aucune', page: window.location.pathname, lang })
    return () => { active = false }
  // eslint-disable-next-line react-hooks/exhaustive-deps -- une seule fois, au chargement du formulaire
  }, [])

  // Statistiques : une fois par ouverture du formulaire, quand les dates du séjour sont choisies.
  const datesTracked = useRef(false)
  useEffect(() => {
    if (!online || !arrival || !departure || datesTracked.current) return
    datesTracked.current = true
    track('booking_dates', { suite: suite || 'aucune', nights, lang })
  }, [online, arrival, departure, suite, nights, lang])

  // Statistiques : le visiteur commence à remplir ses coordonnées (entre le choix des dates et le paiement).
  const detailsTracked = useRef(false)
  function trackDetails() {
    if (!online || detailsTracked.current) return
    detailsTracked.current = true
    track('booking_details', { suite: suite || 'aucune', nights, lang })
  }

  async function refreshAvailability() {
    const result = await loadAvailability()
    if (result) setBlocks(result)
  }

  function changeDates(nextArrival: string, nextDeparture: string) {
    setArrival(nextArrival)
    setDeparture(nextDeparture)
    setDateError('')
    setPayError('')
  }

  function stepGuests(delta: number) {
    setGuests(String(Math.min(maxGuests, Math.max(1, (Number(guests) || 1) + delta))))
    setPayError('')
  }

  function changeUniverse(next: UniverseId) {
    setUniverse(next)
    changeDates('', '')
  }

  function changeSuite(next: SuiteId | '') {
    setSuite(next)
    const nextResources = resourcesFor(universe, next)
    if (arrival && departure ? !freeResource(blocks, nextResources, arrival, departure) : arrival && nextResources.every((resource) => isBooked(blocks, resource, arrival))) changeDates('', '')
  }

  async function pay(values: FormData) {
    if (paying) return
    setPaying(true)
    setPayError('')
    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lang,
          suite,
          arrival,
          departure,
          guests: Number(values.get('guests')),
          name: fullName(values),
          email: String(values.get('email') || '').trim(),
          phone: String(values.get('phone') || '').trim() || null,
          message: String(values.get('message') || '').trim() || null,
          breakfast,
          spaCallback,
          website: String(values.get('website') || ''),
        }),
      })
      const body = await response.json().catch(() => ({})) as { url?: string; error?: string }
      if (response.ok && body.url) {
        track('checkout_start', { suite, nights, guests: Number(values.get('guests')), amount: currentQuote ? Math.round(currentQuote.total / 100) : 0, lang })
        window.location.assign(body.url)
        return
      }
      if (body.error === 'unavailable') {
        changeDates('', '')
        void refreshAvailability()
      }
      track('checkout_error', { suite, error: body.error ?? String(response.status), lang })
      setPayError(p.errors[body.error ?? ''] ?? p.errors.default)
    } catch {
      setPayError(p.errors.default)
    }
    setPaying(false)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (universe === 'suites' && !suite) {
      setPayError(p.pickSuite)
      suitesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }
    if (universe === 'suites' && (!arrival || !departure)) {
      setDateError(arrival ? t.pickDeparture : t.pickDates)
      datesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      datesRef.current?.querySelector<HTMLButtonElement>('.calendar-day:not([aria-disabled])')?.focus({ preventScroll: true })
      return
    }
    const values = new FormData(event.currentTarget)
    if (online) {
      if (onlineOff) return setPayError(p.unavailable)
      if (priced && 'error' in priced) return setPayError(p.errors[priced.error] ?? p.errors.default)
      void pay(values)
      return
    }
    void saveRequest(values, universe)
    setSavedValues(Object.fromEntries(Array.from(values.entries()).map(([key, value]) => [key, String(value)])))
    setCopied(false)
    setCopyError(false)
    const name = fullName(values)
    setGuestName(name)
    const category = universes[lang].find((item) => item.id === universe)?.label || t.defaultCategory
    const sep = lang === 'fr' ? ' : ' : ': '
    // Demande (sans paiement) : seulement pour les événements et séminaires. Les suites se réservent et se paient en ligne.
    const message = [
      t.greeting,
      '',
      t.wantVisit(category),
      '',
      `${t.wishedDate}${sep}${dateLabel(arrival, lang)}`,
      `${t.guestsLine}${sep}${values.get('guests')}`,
      '',
      String(values.get('message') || t.defaultMessage),
      '',
      `${t.nameLine}${sep}${name}`,
      `${t.emailLine}${sep}${values.get('email')}`,
      ...(values.get('phone') ? [`${t.phoneLine}${sep}${values.get('phone')}`] : []),
      '',
      t.thanks,
    ].join('\n')
    setDraft(message)
    window.setTimeout(() => document.getElementById('draft-heading')?.focus(), 50)
  }

  async function copyDraft() {
    try {
      await navigator.clipboard.writeText(draft)
      setCopied(true)
      setCopyError(false)
    } catch {
      setCopyError(true)
    }
  }

  if (draft) {
    const mailto = `mailto:${contact.email}?subject=${encodeURIComponent(t.subject(guestName))}&body=${encodeURIComponent(draft)}`
    return (
      <div className="booking-confirmation">
        <span className="confirmation-icon"><Check size={28} strokeWidth={1.2} /></span>
        <p className="eyebrow">{t.confirmEyebrow}</p>
        <h2 id="draft-heading" tabIndex={-1}>{t.confirmTitle[0]}<br /><em>{t.confirmTitle[1]}</em></h2>
        <p>{t.confirmText}</p>
        <div className="draft-preview" tabIndex={0} role="region" aria-label={t.draftLabel}><pre>{draft}</pre></div>
        <a className="button button-burgundy" href={mailto}><Mail size={16} /> {t.sendEmail} <ArrowRight size={17} /></a>
        <button type="button" className="copy-button" onClick={copyDraft}>{copied ? <Check size={15} /> : <Copy size={15} />}{copied ? t.copied : t.copy}</button>
        <div role="status" className="form-status">{copyError && t.copyError}</div>
        <p className="form-note">{t.confirmNote}</p>
        <button type="button" className="text-link" onClick={() => setDraft('')}>{t.edit} <ArrowRight size={16} /></button>
      </div>
    )
  }

  return (
    <div className="booking-content">
      <p className="eyebrow">{t.eyebrow}</p>
      <h2>{t.title[0]}<br /><em>{t.title[1]}</em></h2>
      <p className="booking-intro">{online ? p.intro : t.intro}</p>
      <form onSubmit={handleSubmit}>
        {/* Choix suites / événements seulement si le visiteur n'a pas déjà dit ce qu'il venait réserver. */}
        {!initialUniverse && <fieldset className="universe-fieldset">
          <legend>{t.comingFor}</legend>
          <div className="booking-universes">
            {universes[lang].filter((item) => item.id !== 'spa').map((item, index) => <label key={item.id} className={`universe-choice ${universe === item.id ? 'is-selected' : ''}`}>
              <input type="radio" name="universe" value={item.id} checked={universe === item.id} onChange={() => changeUniverse(item.id)} required />
              <span className="choice-number">{String(index + 1).padStart(2, '0')}</span>
              <span>{t.choices[item.id]}</span>
              <Check size={14} className="choice-check" />
            </label>)}
          </div>
        </fieldset>}
        {universe === 'suites' && <fieldset className="universe-fieldset" ref={suitesRef}>
          <legend>{t.mySuite} <span aria-hidden="true">*</span></legend>
          <div className="suite-choices">
            {suites[lang].map((item) => {
              const taken = online && Boolean(item.id) && Boolean(arrival && departure) && !freeResource(blocks, [item.id], arrival, departure)
              const fromPrice = online && isPricedSuite(item.id) ? `${p.fromPerNight(money(RATES[item.id].night))}${breakfastIncluded(item.id) ? ` · ${p.withBreakfast}` : ''}${offerOn ? ` · ${offer.short}` : ''}` : ''
              return <label key={item.id} className={`suite-choice ${suite === item.id ? 'is-selected' : ''} ${taken ? 'is-taken' : ''}`}>
                <input type="radio" name="suite" value={item.id} checked={suite === item.id} onChange={() => { changeSuite(item.id); setPayError('') }} disabled={taken} required aria-describedby={fromPrice || taken ? `suite-hint-${item.id}` : undefined} />
                {item.label}
                {(fromPrice || taken) && <small id={`suite-hint-${item.id}`} className="suite-choice-hint">{taken ? p.suiteTaken : fromPrice}</small>}
              </label>
            })}
          </div>
          {breakfastFree && <p className="suite-breakfast-note" role="status"><Check size={15} strokeWidth={1.6} aria-hidden="true" /> {p.breakfastNote}</p>}
        </fieldset>}
        <fieldset className="universe-fieldset dates-fieldset" ref={datesRef}>
          <legend>{universe === 'suites' ? <>{t.myStayDates} <span aria-hidden="true">*</span></> : t.myDate}</legend>
          {universe
            ? <AvailabilityCalendar key={universe} mode={universe === 'suites' ? 'range' : 'single'} resources={resources} blocks={blocks} min={online && firstBookable > today ? firstBookable : today} arrival={arrival} departure={departure} onChange={changeDates} />
            : <p className="dates-placeholder">{t.datesPlaceholder}</p>}
          <input type="hidden" name="arrival" autoComplete="off" value={arrival} />
          <input type="hidden" name="departure" autoComplete="off" value={universe === 'suites' ? departure : ''} />
          <div className="dates-summary" role="status">
            {dateError
              ? <span className="dates-error">{dateError}</span>
              : universe === 'suites' && arrival
                ? <>{t.arrivalOn} <strong>{dateLabel(arrival, lang)}</strong>{departure && <> · {t.departureOn} <strong>{dateLabel(departure, lang)}</strong> · {t.nightsCount(nights)}</>}</>
                : universe && arrival ? <>{t.on} <strong>{dateLabel(arrival, lang)}</strong></> : null}
          </div>
          {/* Le prix dès le choix des dates, avant de demander les coordonnées (le détail reste en bas, près du bouton). */}
          {online && universe === 'suites' && departure && currentQuote && !dateError && <p className="dates-total">{p.datesTotal(money(currentQuote.total), currentQuote.guests)}</p>}
          {offerOn && <p className="booking-offer-note"><strong>{offer.name}</strong> {offer.terms}</p>}
          {universe && availability === 'offline' && <p className="dates-note">{t.offline}</p>}
          {universe && universe !== 'suites' && <p className="dates-note">{t.optional}</p>}
        </fieldset>
        {/* Nombre de personnes juste après les dates : il change le prix (taxe de séjour, petit-déjeuner) et les suites possibles. */}
        <div className="guests-row">
          <label htmlFor="booking-guests" className="guests-label">{t.guests} <span aria-hidden="true">*</span></label>
          <div className="guests-stepper">
            <button type="button" aria-label={t.fewerGuests} onClick={() => stepGuests(-1)} disabled={Number(guests) <= 1}>−</button>
            <input id="booking-guests" name="guests" type="number" inputMode="numeric" autoComplete="off" data-1p-ignore data-lpignore="true" data-form-type="other" min="1" max={maxGuests} step="1" value={guests} onChange={(event) => { setGuests(event.target.value); setPayError('') }} required aria-describedby={online && Number(guests) > maxGuests ? 'guests-error' : undefined} />
            <button type="button" aria-label={t.moreGuests} onClick={() => stepGuests(1)} disabled={Number(guests) >= maxGuests}>+</button>
          </div>
          {online && Number(guests) > maxGuests && <small id="guests-error" className="dates-error">{p.maxGuests(maxGuests)}</small>}
        </div>
        {universe === 'suites' && <fieldset className="universe-fieldset booking-options">
          <legend>{t.options}</legend>
          {(BREAKFAST_PER_GUEST_NIGHT > 0 || breakfastFree) && <label className={`booking-option ${breakfast || breakfastFree ? 'is-selected' : ''} ${breakfastFree ? 'is-included' : ''}`}>
            <img src={BREAKFAST_PHOTO} alt="" width={96} height={72} loading="lazy" decoding="async" />
            <span className="booking-option-text">
              <strong>{t.breakfast}</strong>
              <small>{breakfastFree ? t.breakfastOffered : <>{t.breakfastPrice(money(BREAKFAST_PER_GUEST_NIGHT))}{breakfast && currentQuote ? ` · ${t.breakfastStay(money(currentQuote.breakfast))}` : ''}</>}</small>
            </span>
            <input type="checkbox" name="breakfast" checked={breakfast || breakfastFree} disabled={breakfastFree} onChange={(event) => setBreakfast(event.target.checked)} />
            <span className="booking-option-check" aria-hidden="true"><Check size={13} strokeWidth={2} /></span>
          </label>}
          <label className={`booking-option ${spaCallback ? 'is-selected' : ''}`}>
            <img src={SPA_PHOTO} alt="" width={96} height={72} loading="lazy" decoding="async" />
            <span className="booking-option-text">
              <strong>{t.spa}</strong>
              <small>{t.spaHint}</small>
            </span>
            <input type="checkbox" name="spa" checked={spaCallback} onChange={(event) => setSpaCallback(event.target.checked)} />
            <span className="booking-option-check" aria-hidden="true"><Check size={13} strokeWidth={2} /></span>
          </label>
        </fieldset>}
        {online && currentQuote && <dl className="price-summary" aria-label={p.summary}>
          <div><dt>{p.lodging(currentQuote.nights)}</dt><dd>{currentQuote.discount > 0 && <><s aria-label={p.usualPrice(money(currentQuote.lodgingFull))}>{money(currentQuote.lodgingFull)}</s> </>}{money(currentQuote.lodging)}</dd></div>
          {currentQuote.discount > 0 && <div className="price-offer">
            <dt>{offer.item} · {offer.nights(offerNights.length)}<small>{offerNights.length <= 7 ? p.offerNights(offerNights.map((night) => shortNight(night.date, lang))) : p.offerNightsMany}</small></dt>
          </div>}
          {currentQuote.breakfastIncluded
            ? <div><dt>{p.breakfastSummary(currentQuote.guests, currentQuote.nights)}</dt><dd>{p.breakfastOffered}</dd></div>
            : currentQuote.breakfast > 0 && <div><dt>{p.breakfastSummary(currentQuote.guests, currentQuote.nights)}</dt><dd>{money(currentQuote.breakfast)}</dd></div>}
          {currentQuote.touristTax > 0 && <div><dt>{p.touristTax}</dt><dd>{money(currentQuote.touristTax)}</dd></div>}
          <div className="price-perk"><dt>{DIRECT_PERK_ITEM[lang]}</dt><dd>{p.perkOffered}</dd></div>
          <div className="price-total"><dt>{p.total}</dt><dd>{money(currentQuote.total)}</dd></div>
        </dl>}
        {online && currentQuote && currentQuote.discount > 0 && <p className="booking-offer-saving">{p.offerSaving(money(currentQuote.discount))} <span>{offer.auto}</span></p>}
        {online && currentQuote && currentQuote.discount === 0 && offerOn && currentQuote.arrival <= WINTER_OFFER.lastNight && currentQuote.departure > WINTER_OFFER.firstNight && <p className="booking-offer-saving is-none">{p.offerNone}</p>}
        {online && currentQuote && <p className="form-note booking-cancellation">{p.cancellation}</p>}
        {/* Coordonnées en dernier, juste au-dessus du bouton de paiement : le prix et les options sont déjà réglés. */}
        <div className="form-grid" onFocus={trackDetails} onInput={trackDetails}>
          <label className="form-field"><span>{t.firstName} <span aria-hidden="true">*</span></span><input id="booking-given-name" name="given-name" autoComplete="given-name" required maxLength={50} defaultValue={savedValues['given-name'] || ''} placeholder={t.firstNamePlaceholder} /></label>
          <label className="form-field"><span>{t.lastName} <span aria-hidden="true">*</span></span><input id="booking-family-name" name="family-name" autoComplete="family-name" required maxLength={50} defaultValue={savedValues['family-name'] || ''} placeholder={t.lastNamePlaceholder} /></label>
          <label className="form-field"><span>{t.email} <span aria-hidden="true">*</span></span><input id="booking-email" name="email" type="email" autoComplete="email" required maxLength={200} defaultValue={savedValues.email || ''} placeholder={t.emailPlaceholder} /></label>
          <label className="form-field"><span>{t.phone}</span><input id="booking-tel" type="tel" name="phone" autoComplete="tel" maxLength={40} defaultValue={savedValues.phone || ''} placeholder={t.phonePlaceholder} /></label>
          {messageOpen
            ? <label className="form-field form-field-wide"><span>{t.message}</span><textarea id="booking-message" name="message" autoComplete="off" rows={3} maxLength={2000} defaultValue={savedValues.message ?? initialMessage} placeholder={t.messagePlaceholder} /></label>
            : <button type="button" className="form-add-message" onClick={() => setMessageOpen(true)}><Plus size={14} strokeWidth={1.5} aria-hidden="true" /> {p.addMessage}</button>}
        </div>
        <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: 'absolute', left: '-9999px' }} />
        <p className="form-note consent-note">{t.consent} <Link to={paths.privacy[lang]} target="_blank">{t.privacyLink}</Link></p>
        {/* Réassurance juste avant de payer : note Google et une voix humaine. */}
        {online && <p className="booking-trust">
          <span><Star size={14} strokeWidth={1.4} aria-hidden="true" /> {ratingLabel(lang)}</span>
          <a href={`tel:${contact.phoneLink}`}><Phone size={14} strokeWidth={1.4} aria-hidden="true" /> {p.question} <strong>{contact.phone}</strong></a>
        </p>}
        <div role="status" className="form-status pay-error">{payError}</div>
        {online && onlineOff && <p className="dates-error booking-offline">{p.unavailable}</p>}
        <button className="button button-burgundy form-submit" type="submit" disabled={paying || (online && onlineOff)} aria-busy={paying || undefined}>
          {online ? (paying ? p.submitting : currentQuote ? p.submit(money(currentQuote.total)) : p.submit('').trim()) : t.submit} <ArrowRight size={17} />
        </button>
        <p className="form-note">{online ? p.note : t.formNote}</p>
      </form>
      {!online && <a className="booking-phone" href={`tel:${contact.phoneLink}`}><Phone size={15} strokeWidth={1.25} /> {t.callUs} <span>{contact.phone}</span></a>}
    </div>
  )
}
