import type { Lang } from '../lib/i18n'

const text = {
  fr: { before: 'Développé avec', by: 'par', newWindow: '(nouvel onglet)' },
  en: { before: 'Made with', by: 'by', newWindow: '(opens in a new tab)' },
} as const

export function DevCredit({ lang, className = '' }: { lang: Lang; className?: string }) {
  const t = text[lang]
  return (
    <p className={`dev-credit ${className}`.trim()}>
      {t.before} <span role="img" aria-label={lang === 'fr' ? 'amour' : 'love'}>❤️</span> {t.by}{' '}
      <a href="https://mbonalair.fr" target="_blank" rel="noopener" aria-label={`Macéo Bonalair ${t.newWindow}`}>Macéo Bonalair</a>
    </p>
  )
}
