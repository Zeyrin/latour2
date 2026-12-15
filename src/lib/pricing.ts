// Tarifs des suites pour la réservation en ligne.
// Fichier partagé par le site (affichage du prix) et par api/checkout.ts (montant réellement facturé) :
// le serveur recalcule toujours le prix, le navigateur ne fait que l'afficher.
// Aucun import ici : ce fichier est aussi chargé par les fonctions serveur de api/.
//
// Tarifs et durées minimum repris de Beds24 (novembre 2026). Les modifier ici si les prix changent dans Beds24.

export type PricedSuite = 'terre' | 'eau' | 'metal' | 'feu' | 'bois'

export const PRICED_SUITES: PricedSuite[] = ['terre', 'eau', 'metal', 'feu', 'bois']

export interface SuiteRate {
  /** Prix d'une nuit, en centimes d'euro (taxe de séjour non comprise). */
  night: number
  /** Prix d'une nuit du vendredi ou du samedi, en centimes. Sinon `night`. */
  weekend?: number
  /** Nombre maximum de personnes. */
  maxGuests: number
  /** Durée minimum du séjour, en nuits. Sinon `MIN_NIGHTS`. */
  minNights?: number
  /** Petit-déjeuner offert, compris dans le prix de la nuit (ajouté d'office, sans supplément). */
  breakfastIncluded?: boolean
}

export const RATES: Record<PricedSuite, SuiteRate> = {
  terre: { night: 24000, maxGuests: 3, minNights: 2 },
  eau: { night: 19500, maxGuests: 2, breakfastIncluded: true },
  metal: { night: 39500, maxGuests: 4, minNights: 2 },
  feu: { night: 24000, maxGuests: 2, minNights: 2 },
  bois: { night: 19500, maxGuests: 2, breakfastIncluded: true },
}

/** Durée minimum d'un séjour par défaut, en nuits. */
export const MIN_NIGHTS = 1
/** Durée maximum d'un séjour réservable en ligne, en nuits. */
export const MAX_NIGHTS = 30
/** Taxe de séjour, en centimes, par personne et par nuit (0 pour ne pas l'ajouter). */
export const TOURIST_TAX_PER_GUEST_NIGHT = 114
/** Délai minimum entre la réservation et l'arrivée, en jours (0 : arrivée possible le jour même). */
export const MIN_DAYS_BEFORE_ARRIVAL = 1

/** Petit-déjeuner en option, en centimes, par personne et par nuit (0 pour ne plus le proposer). */
export const BREAKFAST_PER_GUEST_NIGHT = 1800

/** Vrai si le petit-déjeuner est offert avec cette suite. */
export function breakfastIncluded(suite: unknown) {
  return isPricedSuite(suite) && Boolean(RATES[suite].breakfastIncluded)
}

export const CURRENCY = 'eur'

/** Délai pendant lequel le client peut annuler (remboursement intégral) ou modifier lui-même sa réservation, en heures après le paiement. */
export const FREE_CHANGE_HOURS = 24

/** Fin du délai d'annulation et de modification gratuites (paid_at : date du paiement). */
export function manageDeadline(paidAt: string | Date) {
  return new Date(new Date(paidAt).getTime() + FREE_CHANGE_HOURS * 3600_000)
}

/**
 * Report gratuit (validé par le château le 2026-12-15) : après les 24 h, le séjour n'est plus remboursable,
 * mais le client peut changer ses dates une fois, pour la même suite, jusqu'à POSTPONE_DAYS_BEFORE_ARRIVAL jours avant l'arrivée.
 * Nouveau séjour plus cher : il paie la différence. Moins cher : rien n'est remboursé.
 */
export const POSTPONE_DAYS_BEFORE_ARRIVAL = 7

/** Dernier jour (aaaa-mm-jj, heure de Paris) où le report est possible pour cette date d'arrivée. */
export function postponeLastDay(arrival: string) {
  const date = new Date(`${arrival}T12:00:00Z`)
  date.setUTCDate(date.getUTCDate() - POSTPONE_DAYS_BEFORE_ARRIVAL)
  return date.toISOString().slice(0, 10)
}

/** Vrai si le report gratuit a déjà servi : une modification enregistrée après la fin des 24 h. */
export function postponeUsed(paidAt: string | null | undefined, changedAt: string | null | undefined) {
  return Boolean(paidAt && changedAt) && new Date(changedAt!) >= manageDeadline(paidAt!)
}

/**
 * Avantage réservé aux réservations faites sur le site (choisi par le château le 2026-12-11) : un accès au spa offert.
 * Mettre la durée ou le contenu dans SPA_ACCESS_DETAIL (ex. { fr: '1 h pour deux', en: '1 hour for two' }) quand le château l'aura fixé.
 */
export const SPA_ACCESS_DETAIL = null as { fr: string; en: string } | null
export const DIRECT_PERK = {
  fr: `Accès au spa offert${SPA_ACCESS_DETAIL ? ` (${SPA_ACCESS_DETAIL.fr})` : ''}`,
  en: `Complimentary spa access${SPA_ACCESS_DETAIL ? ` (${SPA_ACCESS_DETAIL.en})` : ''}`,
} as const
/** Ligne du récapitulatif de prix (suivie de « Offert »). */
export const DIRECT_PERK_ITEM = {
  fr: `Accès au spa${SPA_ACCESS_DETAIL ? ` · ${SPA_ACCESS_DETAIL.fr}` : ''}`,
  en: `Spa access${SPA_ACCESS_DETAIL ? ` · ${SPA_ACCESS_DETAIL.en}` : ''}`,
} as const
/** Libellé court près des boutons Réserver. */
export const DIRECT_PERK_LINE = {
  fr: `En réservant ici : ${DIRECT_PERK.fr.charAt(0).toLowerCase()}${DIRECT_PERK.fr.slice(1)}`,
  en: `Book here: ${DIRECT_PERK.en.charAt(0).toLowerCase()}${DIRECT_PERK.en.slice(1)}`,
} as const

/** Conditions d'annulation, affichées sur le formulaire, la page de paiement Stripe et la confirmation. */
export const CANCELLATION_TERMS = {
  fr: `Annulation gratuite pendant 24 h, remboursée intégralement, en un clic depuis le lien « Gérer ma réservation » de votre e-mail. Ensuite, le séjour n’est plus remboursable, mais vous pouvez reporter vos dates une fois, sans frais, jusqu’à ${POSTPONE_DAYS_BEFORE_ARRIVAL} jours avant l’arrivée.`,
  en: `Free cancellation within 24 hours, fully refunded, in one click from the “Manage my booking” link in your email. After that, the stay is non-refundable, but you can move your dates once, free of charge, up to ${POSTPONE_DAYS_BEFORE_ARRIVAL} days before arrival.`,
} as const

/**
 * Offre d'hiver (validée par le château le 2026-12-15) : −20 % sur les nuits du dimanche au jeudi,
 * pour les nuits du 4 janvier au 31 mars 2027, uniquement en réservant sur le site (Beds24 et les OTA gardent leurs prix).
 * Appliquée automatiquement, sans code. Ne touche que l'hébergement : petit-déjeuner, taxe de séjour et spa restent au même prix.
 * Le bandeau et les mentions disparaissent d'eux-mêmes après `lastNight`. Pour la prolonger, changer les dates ici.
 */
export const WINTER_OFFER = {
  /** Première et dernière nuit concernées (date d'arrivée de la nuit, aaaa-mm-jj). */
  firstNight: '2027-01-04',
  lastNight: '2027-03-31',
  percent: 20,
  /** Jours d'arrivée de la nuit concernés : 0 dimanche … 4 jeudi. */
  days: [0, 1, 2, 3, 4] as number[],
} as const

/** Vrai si la nuit qui commence ce jour-là (aaaa-mm-jj) bénéficie de l'offre d'hiver. */
export function isOfferNight(iso: string) {
  if (iso < WINTER_OFFER.firstNight || iso > WINTER_OFFER.lastNight) return false
  return WINTER_OFFER.days.includes(new Date(`${iso}T12:00:00Z`).getUTCDay())
}

/** L'offre est annoncée tant qu'il reste une nuit réservable dans la période (heure de Paris). */
export function winterOfferVisible(today = parisToday()) {
  return today < WINTER_OFFER.lastNight
}

/** Prix d'une nuit avec l'offre, en centimes. */
export function offerPrice(night: number) {
  return night - Math.round(night * WINTER_OFFER.percent / 100)
}

function offerDate(iso: string, lang: 'fr' | 'en', withYear: boolean) {
  return new Intl.DateTimeFormat(lang === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'long', ...(withYear ? { year: 'numeric' } : {}), timeZone: 'UTC' }).format(new Date(`${iso}T12:00:00Z`))
}

/** Textes de l'offre, partagés par le site et les e-mails. */
export function winterOfferText(lang: 'fr' | 'en') {
  const from = offerDate(WINTER_OFFER.firstNight, lang, false)
  const to = offerDate(WINTER_OFFER.lastNight, lang, true)
  const pct = `−${WINTER_OFFER.percent}\u00a0%`
  return lang === 'fr'
    ? {
      name: 'Offre d’hiver',
      short: `${pct} en semaine`,
      /** Phrase complète des conditions. */
      terms: `${pct} sur les nuits du dimanche au jeudi, du ${from} au ${to}, en réservant sur ce site.`,
      auto: 'Remise appliquée automatiquement, sans code. Les nuits du vendredi et du samedi restent au tarif habituel.',
      item: `Offre d’hiver ${pct}`,
      nights: (n: number) => `${n} nuit${n > 1 ? 's' : ''} en semaine`,
    }
    : {
      name: 'Winter offer',
      short: `${pct} on weeknights`,
      terms: `${pct} on Sunday to Thursday nights, ${from} to ${to}, when you book on this website.`,
      auto: 'Applied automatically, no code needed. Friday and Saturday nights stay at the usual rate.',
      item: `Winter offer ${pct}`,
      nights: (n: number) => `${n} weeknight${n > 1 ? 's' : ''}`,
    }
}

export interface QuoteNight {
  /** Date d'arrivée de la nuit (aaaa-mm-jj). */
  date: string
  /** Prix habituel, en centimes. */
  full: number
  /** Prix payé, en centimes (moins que `full` si la nuit bénéficie de l'offre d'hiver). */
  price: number
}

/** Détail nuit par nuit de l'hébergement, avec l'offre d'hiver. Ne vérifie pas les dates : à appeler sur un séjour valide. */
export function nightlyPrices(suite: PricedSuite, arrival: string, departure: string): QuoteNight[] {
  const rate = RATES[suite]
  const nights: QuoteNight[] = []
  for (let day = arrival; day < departure && nights.length <= MAX_NIGHTS; day = nextDay(day)) {
    const full = isWeekendNight(day) && rate.weekend ? rate.weekend : rate.night
    nights.push({ date: day, full, price: isOfferNight(day) ? offerPrice(full) : full })
  }
  return nights
}

/** Remise de l'offre d'hiver sur un séjour déjà réservé (e-mails), en centimes, et nombre de nuits concernées. */
export function stayOffer(suite: unknown, arrival: string, departure: string) {
  if (!isPricedSuite(suite) || !isIsoDate(arrival) || !isIsoDate(departure)) return { discount: 0, nights: 0 }
  const offered = nightlyPrices(suite, arrival, departure).filter((night) => night.price < night.full)
  return { discount: offered.reduce((sum, night) => sum + night.full - night.price, 0), nights: offered.length }
}

export interface Quote {
  suite: PricedSuite
  arrival: string
  departure: string
  nights: number
  guests: number
  /** Hébergement payé, en centimes (offre d'hiver déduite). */
  lodging: number
  /** Hébergement au tarif habituel, en centimes. */
  lodgingFull: number
  /** Remise de l'offre d'hiver, en centimes (0 si aucune nuit concernée). */
  discount: number
  /** Détail nuit par nuit. */
  nightly: QuoteNight[]
  /** Petit-déjeuner (option), en centimes. 0 s'il n'est pas choisi ou s'il est offert. */
  breakfast: number
  /** Petit-déjeuner offert avec la suite (compris dans l'hébergement). */
  breakfastIncluded: boolean
  /** Taxe de séjour, en centimes. */
  touristTax: number
  /** Total à payer, en centimes. */
  total: number
}

export type QuoteError = 'suite' | 'dates' | 'too-short' | 'too-long' | 'too-soon' | 'guests'

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

function isIsoDate(value: string) {
  if (!ISO_DATE.test(value)) return false
  const date = new Date(`${value}T12:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

function nextDay(iso: string) {
  const date = new Date(`${iso}T12:00:00Z`)
  date.setUTCDate(date.getUTCDate() + 1)
  return date.toISOString().slice(0, 10)
}

/** Nuits du vendredi et du samedi (jour d'arrivée de la nuit). */
function isWeekendNight(iso: string) {
  const day = new Date(`${iso}T12:00:00Z`).getUTCDay()
  return day === 5 || day === 6
}

export function isPricedSuite(value: unknown): value is PricedSuite {
  return typeof value === 'string' && (PRICED_SUITES as string[]).includes(value)
}

/**
 * Calcule le prix d'un séjour. `today` est la date du jour (aaaa-mm-jj, heure de Paris).
 * Renvoie une erreur plutôt qu'un prix si le séjour n'est pas réservable en ligne.
 */
export function quote(suite: unknown, arrival: string, departure: string, guests: number, today: string, options: { breakfast?: boolean } = {}): Quote | { error: QuoteError } {
  if (!isPricedSuite(suite)) return { error: 'suite' }
  if (!isIsoDate(arrival) || !isIsoDate(departure) || departure <= arrival) return { error: 'dates' }
  const rate = RATES[suite]
  if (!Number.isInteger(guests) || guests < 1 || guests > rate.maxGuests) return { error: 'guests' }
  let earliest = today
  for (let i = 0; i < MIN_DAYS_BEFORE_ARRIVAL; i++) earliest = nextDay(earliest)
  if (arrival < earliest) return { error: 'too-soon' }
  const nightly = nightlyPrices(suite, arrival, departure)
  const nights = nightly.length
  if (nights > MAX_NIGHTS) return { error: 'too-long' }
  if (nights < (rate.minNights ?? MIN_NIGHTS)) return { error: 'too-short' }
  const lodgingFull = nightly.reduce((sum, night) => sum + night.full, 0)
  const lodging = nightly.reduce((sum, night) => sum + night.price, 0)
  const included = Boolean(rate.breakfastIncluded)
  const breakfast = options.breakfast && !included ? BREAKFAST_PER_GUEST_NIGHT * guests * nights : 0
  const touristTax = TOURIST_TAX_PER_GUEST_NIGHT * guests * nights
  return { suite, arrival, departure, nights, guests, lodging, lodgingFull, discount: lodgingFull - lodging, nightly, breakfast, breakfastIncluded: included, touristTax, total: lodging + breakfast + touristTax }
}

/** Date du jour à Paris (aaaa-mm-jj). */
export function parisToday(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(now)
}

export function formatEuros(cents: number, locale: string) {
  return new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR', minimumFractionDigits: cents % 100 ? 2 : 0 }).format(cents / 100)
}
