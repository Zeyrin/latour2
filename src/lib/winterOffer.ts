import { useSyncExternalStore } from 'react'
import { winterOfferVisible } from './pricing'

const noSubscribe = () => () => {}

/**
 * Offre d'hiver visible ? Les pages sont pré-générées au déploiement (BUILD_DAY, voir vite.config.ts) :
 * le navigateur revérifie ensuite la date du jour, pour que les mentions disparaissent d'elles-mêmes
 * après le 31 mars, même sans nouveau déploiement.
 */
export function useWinterOffer() {
  return useSyncExternalStore(noSubscribe, () => winterOfferVisible(), () => winterOfferVisible(process.env.BUILD_DAY || undefined))
}
