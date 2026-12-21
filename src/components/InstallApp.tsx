import { useEffect, useState } from 'react'
import { Share, Smartphone, SquarePlus } from 'lucide-react'
import type { Lang } from '../lib/i18n'
import { track } from '../lib/track'

/**
 * Bouton « Installer l'appli » (PWA).
 * - Android, Chrome, Edge : ouvre la fenêtre d'installation du navigateur
 *   (événement beforeinstallprompt, capté tôt dans index.html).
 * - iPhone / iPad : Safari n'a pas de bouton d'installation, on affiche les 2 gestes à faire.
 * - Rien n'est affiché si le site est déjà ouvert comme appli, ou si le navigateur ne sait pas installer.
 */
interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

declare global {
  interface Window { __installPrompt?: InstallPromptEvent | null }
}

const text = {
  fr: { button: "Installer l’appli", ios: ['Touchez', 'Partager', 'en bas de Safari,', 'puis', '«\u00a0Sur l’écran d’accueil\u00a0».'] },
  en: { button: 'Install the app', ios: ['Tap', 'Share', 'at the bottom of Safari,', 'then', '“Add to Home Screen”.'] },
}

const isIos = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true

export function InstallApp({ lang, className = '' }: { lang: Lang; className?: string }) {
  const t = text[lang]
  const [mode, setMode] = useState<'none' | 'prompt' | 'ios'>('none')
  const [showIos, setShowIos] = useState(false)

  useEffect(() => {
    if (isStandalone()) return
    const update = () => setMode(window.__installPrompt ? 'prompt' : isIos() ? 'ios' : 'none')
    update()
    window.addEventListener('installprompt-ready', update)
    window.addEventListener('appinstalled', update)
    return () => {
      window.removeEventListener('installprompt-ready', update)
      window.removeEventListener('appinstalled', update)
    }
  }, [])

  if (mode === 'none') return null

  const onClick = async () => {
    track('app_install', { action: 'click', platform: mode, lang })
    if (mode === 'ios') { setShowIos((open) => !open); return }
    const prompt = window.__installPrompt
    if (!prompt) return
    await prompt.prompt()
    const { outcome } = await prompt.userChoice
    track('app_install', { action: outcome, platform: mode, lang })
    window.__installPrompt = null
    setMode('none')
  }

  return (
    <div className={`install-app ${className}`}>
      <button type="button" className="install-app-button" onClick={onClick} aria-expanded={mode === 'ios' ? showIos : undefined}>
        <Smartphone size={16} strokeWidth={1.3} aria-hidden="true" />{t.button}
      </button>
      {mode === 'ios' && showIos && (
        <p className="install-app-ios" role="note">
          {t.ios[0]} <Share size={15} strokeWidth={1.4} aria-hidden="true" /> <strong>{t.ios[1]}</strong> {t.ios[2]} {t.ios[3]} <SquarePlus size={15} strokeWidth={1.4} aria-hidden="true" /> <strong>{t.ios[4]}</strong>
        </p>
      )}
    </div>
  )
}
