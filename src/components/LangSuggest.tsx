import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, X } from 'lucide-react'
import { track } from '../lib/track'

const storageKey = 'lang-suggest-dismissed'

function dismissed() {
  try { return window.localStorage.getItem(storageKey) === '1' } catch { return false }
}
function remember() {
  try { window.localStorage.setItem(storageKey, '1') } catch { /* navigation privée : tant pis */ }
}

/**
 * Visiteur dont le navigateur n'est pas en français, sur une page française : petite proposition
 * de passer à la version anglaise (une fois ; la fermeture est mémorisée). Jamais de redirection automatique,
 * pour que Google et les visiteurs gardent la page qu'ils ont demandée.
 */
export function LangSuggest({ enPath }: { enPath: string }) {
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const preferred = (navigator.languages?.[0] || navigator.language || '').toLowerCase()
    if (!preferred || preferred.startsWith('fr') || dismissed()) return
    const timer = window.setTimeout(() => { setShown(true); track('lang_suggest', { action: 'shown', language: preferred }) }, 900)
    return () => window.clearTimeout(timer)
  }, [])

  if (!shown) return null
  const close = () => { setShown(false); remember(); track('lang_suggest', { action: 'dismissed' }) }
  return (
    <aside className="lang-suggest" lang="en" aria-label="English version">
      <span>This page is also in English.</span>
      <Link to={enPath} onClick={() => { remember(); track('lang_suggest', { action: 'accepted' }) }}>English version <ArrowRight size={14} strokeWidth={1.4} aria-hidden="true" /></Link>
      <button type="button" onClick={close} aria-label="Close"><X size={16} strokeWidth={1.4} /></button>
    </aside>
  )
}
