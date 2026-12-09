import type { Lang } from './i18n'

/**
 * Avis Google affichés sur l'accueil (extraits fidèles, coupures marquées « […] »).
 * `lang` : langue dans laquelle l'avis a été écrit. Dans l'autre langue, le texte est une traduction,
 * signalée comme telle sous l'avis.
 */
export interface Review {
  id: string
  author: string
  lang: Lang
  context: Record<Lang, string>
  text: Record<Lang, string>
}

export const reviews: Review[] = [
  {
    id: 'polina',
    author: 'Polina P.',
    lang: 'en',
    context: { fr: 'En couple · septembre', en: 'As a couple · September' },
    text: {
      en: 'Every morning, we were greeted with a lovely basket filled with local produce and freshly baked croissants […] Our hostess was exceptionally friendly, and welcoming, making us feel right at home.',
      fr: 'Chaque matin, un joli panier de produits locaux et de croissants tout juste sortis du four nous attendait […] Notre hôtesse, d’une gentillesse et d’un accueil exceptionnels, nous a fait nous sentir comme à la maison.',
    },
  },
  {
    id: 'marie',
    author: 'Marie L.',
    lang: 'fr',
    context: { fr: 'Spa entre amies · octobre', en: 'Spa with friends · October' },
    text: {
      // TODO : remplacer par le texte original de l'avis Google (ici retraduit depuis la traduction anglaise de Google).
      fr: 'Un accueil 100 % personnalisé dans un cadre intime et chaleureux. Corinne maîtrise l’art de recevoir […] Nous avons été chouchoutées toute une matinée d’automne : soins, bains, massages et hammam.',
      en: 'A 100% personalized welcome in an intimate and cozy setting. Corinne has mastered the art of hospitality […] We were completely pampered throughout an autumn morning, enjoying treatments, baths, massages, and a hammam.',
    },
  },
  {
    id: 'charlotte',
    author: 'Charlotte & Édouard',
    lang: 'fr',
    context: { fr: 'Cottage Bois · juillet', en: 'Cottage Bois · July' },
    text: {
      // TODO : remplacer par le texte original de l'avis Google (ici retraduit depuis la traduction anglaise de Google).
      fr: 'Nous avons passé deux nuits dans le Cottage Bois pour un week-end en amoureux. Nous sommes repartis avec l’envie de revenir : je crois que cela résume à lui seul notre séjour.',
      en: 'We had the opportunity to spend two nights in the Cottage Bois for a romantic weekend getaway. We left wanting to return; I think that alone sums up our experience.',
    },
  },
]

export const reviewsText = {
  fr: {
    eyebrow: 'Ils sont venus',
    title: ['Ce qu’ils', 'en disent.'],
    translated: 'Traduit de l’anglais',
    stars: '5 étoiles sur 5',
    all: 'Tous les avis sur Google',
  },
  en: {
    eyebrow: 'Our guests',
    title: ['In their', 'own words.'],
    translated: 'Translated from French',
    stars: '5 out of 5 stars',
    all: 'All reviews on Google',
  },
}
