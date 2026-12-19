import { useSyncExternalStore } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { giftBanner, giftBannerVisible, giftPaths } from '../lib/gifts'
import type { Lang } from '../lib/i18n'

const noSubscribe = () => () => {}

/** Bandeau saisonnier des cartes cadeaux (dates et textes dans lib/gifts.ts) : une ligne, sans encadré. */
export function GiftBanner({ lang }: { lang: Lang }) {
  const visible = useSyncExternalStore(noSubscribe, () => giftBannerVisible(), () => giftBannerVisible(process.env.BUILD_DAY || undefined))
  if (!visible) return null
  const t = giftBanner.text[lang]
  return (
    <p className="gift-banner page-width">
      <span className="gift-banner-name">{t.name}</span>
      <span className="gift-banner-line">{t.line} <Link to={giftPaths[lang]}>{t.link} <ArrowRight size={14} strokeWidth={1.4} aria-hidden="true" /></Link></span>
    </p>
  )
}
