// Rubrique « Actualités » (/actualites, /en/news) et son aperçu sur l'accueil.
// Ajouter une actualité : un objet en tête de `news` (la plus récente d'abord), texte FR + EN,
// une vraie photo du domaine (public/images) et, si elle existe, l'adresse de la publication Instagram.
// `until` (facultatif, aaaa-mm-jj) : l'actualité disparaît d'elle-même après cette date.
// Les dernières publications Instagram s'affichent en plus, automatiquement (api/instagram.ts).

import { locales, paths, type Lang } from './i18n'
import { guidesIndexPaths } from './guides'

export const newsPaths: Record<Lang, string> = { fr: '/actualites', en: '/en/news' }

export const socials = {
  instagram: { label: 'Instagram', handle: '@chateaulatoursegur', url: 'https://www.instagram.com/chateaulatoursegur/' },
  facebook: { label: 'Facebook', handle: 'Château Latour Ségur', url: 'https://www.facebook.com/chateaulatoursegur' },
} as const

/** Lien d'une actualité : une page du site (chemin par langue), la réservation des suites, ou une adresse externe. */
export type NewsLink = { to: Record<Lang, string> } | { book: true } | { href: string }

export interface NewsItem {
  id: string
  date: string
  until?: string
  image: string
  instagram?: string
  link?: NewsLink
  text: Record<Lang, { title: string; text: string; alt: string; cta?: string }>
}

export const news: NewsItem[] = [
  {
    id: 'depart-tardif',
    date: '2026-12-19',
    image: 'suite-bain',
    link: { book: true },
    text: {
      fr: { title: 'Départ tardif offert en réservant sur le site', text: 'Réservez votre suite directement sur notre site : le départ tardif vous est offert, pour profiter du château un peu plus longtemps le dernier jour.', alt: 'Salle de bain d’une suite du château', cta: 'Réserver en direct' },
      en: { title: 'Late check-out on us when you book on our site', text: 'Book your suite directly on our website and enjoy a free late check-out, so you can make the most of your last morning at the château.', alt: 'Bathroom of one of the château suites', cta: 'Book direct' },
    },
  },
  {
    id: 'offre-hiver',
    date: '2026-12-15',
    until: '2027-03-31',
    image: 'domaine-automne',
    link: { book: true },
    text: {
      fr: { title: '−20 % les nuits de semaine cet hiver', text: 'Du 4 janvier au 31 mars 2027, les nuits du dimanche au jeudi sont à −20 % dans toutes les suites, uniquement en réservant sur notre site.', alt: 'Le domaine du château en hiver', cta: 'Voir les dates' },
      en: { title: '20% off weeknights this winter', text: 'From 4 January to 31 March 2027, Sunday to Thursday nights are 20% off in every suite, only when you book on our website.', alt: 'The château estate in winter', cta: 'See dates' },
    },
  },
  {
    id: 'report-gratuit',
    date: '2026-12-15',
    image: 'domaine-allee-arbres',
    link: { to: paths.manageBooking },
    text: {
      fr: { title: 'Changer de dates une fois, gratuitement', text: 'Un imprévu ? Pour une réservation faite sur le site, vous pouvez déplacer votre séjour une fois sans frais, jusqu’à 7 jours avant l’arrivée, dans la même suite.', alt: 'Allée d’arbres sur le domaine', cta: 'Gérer ma réservation' },
      en: { title: 'Change your dates once, free of charge', text: 'Plans changed? If you booked on our website, you can move your stay once at no cost, up to 7 days before arrival, in the same suite.', alt: 'Tree-lined path on the estate', cta: 'Manage my booking' },
    },
  },
  {
    id: 'guides',
    date: '2026-11-25',
    image: 'domaine-vignes-aube',
    link: { to: guidesIndexPaths },
    text: {
      fr: { title: 'Nos guides de Saint-Émilion', text: 'Itinéraire de deux jours, week-end à deux, que faire en hiver : nos conseils pour préparer votre séjour, écrits au château.', alt: 'Les vignes du domaine à l’aube', cta: 'Lire les guides' },
      en: { title: 'Our Saint-Émilion guides', text: 'A two-day itinerary, a weekend for two, what to do in winter: our tips for planning your stay, written at the château.', alt: 'The estate vineyards at dawn', cta: 'Read the guides' },
    },
  },
]

/** Actualités encore d'actualité à la date donnée (aaaa-mm-jj, heure de Paris). */
export function currentNews(today: string) {
  return news.filter((item) => !item.until || today <= item.until)
}

export const newsText = {
  fr: {
    eyebrow: 'Actualités',
    title: ['La vie', 'au château'],
    intro: 'Offres, nouveautés et moments du domaine, à suivre aussi sur Instagram.',
    all: 'Toutes les actualités',
    follow: 'Suivez-nous',
    instagramTitle: 'Sur Instagram',
    seePost: 'Voir la publication sur Instagram',
    video: 'Vidéo',
  },
  en: {
    eyebrow: 'News',
    title: ['Life', 'at the château'],
    intro: 'Offers, news and moments from the estate, also on Instagram.',
    all: 'All news',
    follow: 'Follow us',
    instagramTitle: 'On Instagram',
    seePost: 'See the post on Instagram',
    video: 'Video',
  },
}

export const formatNewsDate = (date: string, lang: Lang) => new Date(`${date.slice(0, 10)}T12:00:00Z`).toLocaleDateString(locales[lang], { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

