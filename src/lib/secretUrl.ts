// Secrets dans l'adresse (lien « Gérer ma réservation », retour de Stripe) : on les garde après le # .
// Le fragment (#…) n'est jamais envoyé au serveur ni à Rybbit, qui enregistre l'adresse des pages avec ses paramètres (?…).
// Un petit script dans index.html déplace ces paramètres de ?… vers #… avant le chargement de Rybbit
// (anciens liens d'e-mail, retour de Stripe) : les pages les lisent ici, dans le fragment ou, à défaut, dans ?… .

/** Paramètres secrets (même liste que dans index.html). */
export const SECRET_PARAMS = ['t', 'session_id', 'change', 'booking'] as const

export function secretParam(name: (typeof SECRET_PARAMS)[number]) {
  if (typeof window === 'undefined') return null
  return new URLSearchParams(window.location.hash.slice(1)).get(name) ?? new URLSearchParams(window.location.search).get(name)
}
