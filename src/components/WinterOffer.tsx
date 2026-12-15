import { winterOfferText } from '../lib/pricing'
import { useWinterOffer } from '../lib/winterOffer'
import type { Lang } from '../lib/i18n'

/** Bandeau discret de l'offre d'hiver : une ligne de texte entre deux filets, sans encadré. */
export function WinterOfferBanner({ lang, className = '' }: { lang: Lang; className?: string }) {
  const visible = useWinterOffer()
  if (!visible) return null
  const t = winterOfferText(lang)
  return (
    <p className={`winter-offer ${className}`.trim()}>
      <span className="winter-offer-name">{t.name}</span>
      <span className="winter-offer-terms">{t.terms} <span className="winter-offer-auto">{t.auto}</span></span>
    </p>
  )
}
