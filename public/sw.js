/*
 * Service worker du site (appli installable / PWA).
 *
 * Règles volontairement prudentes pour ne jamais gêner la réservation :
 * - seules les requêtes GET du site lui-même sont traitées ;
 * - /api/ (disponibilités, paiement Stripe, gestion de réservation) n'est JAMAIS
 *   mis en cache : ces requêtes partent toujours directement au serveur ;
 * - Stripe, Rybbit et tout autre domaine externe ne passent pas par ici ;
 * - les pages sont servies « réseau d'abord » : le visiteur voit toujours la
 *   version en ligne, la copie locale ne sert que hors connexion.
 *
 * Pour retirer le service worker en urgence : remplacer ce fichier par
 *   self.addEventListener('install', () => self.skipWaiting())
 *   self.addEventListener('activate', () => self.registration.unregister())
 */
const VERSION = 'v1'
const PAGES = `pages-${VERSION}`
const STATIC = `static-${VERSION}`
const PRECACHE = ['/', '/en', '/manifest.webmanifest', '/icons/icon-192.png']

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(PAGES).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== PAGES && k !== STATIC).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== self.location.origin) return
  if (url.pathname.startsWith('/api/')) return
  // Pages de réservation : toujours en direct (jeton, statut du paiement).
  if (url.pathname.startsWith('/reservation') || url.pathname.startsWith('/en/booking')) return

  // Fichiers versionnés (JS/CSS), polices, images : cache d'abord.
  if (/^\/(assets|fonts|images|icons)\//.test(url.pathname)) {
    event.respondWith(
      caches.open(STATIC).then((cache) =>
        cache.match(req).then(
          (hit) =>
            hit ||
            fetch(req).then((res) => {
              if (res.ok) cache.put(req, res.clone())
              return res
            }),
        ),
      ),
    )
    return
  }

  // Pages : réseau d'abord, copie locale seulement hors connexion.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok && !url.search) {
            const copy = res.clone()
            caches.open(PAGES).then((cache) => cache.put(req, copy))
          }
          return res
        })
        .catch(() =>
          caches
            .match(req, { ignoreSearch: true })
            .then((hit) => hit || caches.match(url.pathname.startsWith('/en') ? '/en' : '/')),
        ),
    )
  }
})
