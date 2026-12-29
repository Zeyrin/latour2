/**
 * Événements Rybbit (statistiques sans cookie) pour les entonnoirs du tableau de bord.
 * Noms stables, à ne pas renommer sans mettre à jour les entonnoirs dans Rybbit :
 * - suite_view       fiche suite affichée            { suite, lang }
 * - booking_open     formulaire de réservation ouvert { universe, suite, page, lang }
 * - booking_dates    dates du séjour choisies         { suite, nights, lang }
 * - booking_details  début de saisie des coordonnées  { suite, nights, lang }
 * - checkout_start   départ vers le paiement Stripe   { suite, nights, guests, amount, lang }
 * - checkout_error   paiement refusé avant Stripe     { suite, error, lang }
 * - checkout_cancel  retour de Stripe sans payer      { lang }
 * - booking_paid     réservation payée (confirmation) { suite, nights, guests, amount, lang }
 * - lang_suggest     proposition de la version anglaise { action: shown | accepted | dismissed, language? }
 * - news_click       clic sur une actualité          { id }
 * - social_click     lien Instagram / Facebook        { network }
 * - instagram_post_click  clic sur une photo Instagram
 * - quote_sent       demande de devis événement envoyée { type, participants, lang }
 * Montants en euros. Aucune donnée personnelle (nom, e-mail, téléphone) n'est envoyée.
 */
type Props = Record<string, string | number>

declare global {
  interface Window { rybbit?: { event: (name: string, properties?: Props) => void } }
}

export function track(name: string, props?: Props) {
  if (typeof window === 'undefined') return
  const send = () => { try { window.rybbit?.event(name, props) } catch { /* statistiques : jamais bloquant */ } }
  // Le script Rybbit est chargé en « defer » : un événement très précoce attend la fin du chargement.
  if (window.rybbit || document.readyState === 'complete') send()
  else window.addEventListener('load', send, { once: true })
}
