import type { RouteRecord } from 'vite-react-ssg'
import App from './App'
import { eventsPaths } from './lib/events'
import { giftPaths } from './lib/gifts'
import { guidePaths, guides, guidesIndexPaths } from './lib/guides'
import { suiteIds } from './lib/content'
import { paths, suitePaths } from './lib/i18n'

// L'accueil est chargé d'emblée ; les autres pages sont découpées (`lazy`) : leur code n'est téléchargé
// que lorsqu'on les ouvre. Le HTML de chaque page reste pré-rendu à la construction.
export const routes: RouteRecord[] = [
  { path: '/', Component: App },
  { path: '/en', element: <App lang="en" /> },
  ...suiteIds.flatMap((id) => [
    { path: suitePaths(id).fr, lazy: async () => { const { SuitePage } = await import('./pages/Suite'); return { element: <SuitePage id={id} /> } } },
    { path: suitePaths(id).en, lazy: async () => { const { SuitePage } = await import('./pages/Suite'); return { element: <SuitePage id={id} lang="en" /> } } },
  ]),
  { path: eventsPaths.fr, lazy: async () => { const { EventsPage } = await import('./pages/Events'); return { element: <EventsPage /> } } },
  { path: eventsPaths.en, lazy: async () => { const { EventsPage } = await import('./pages/Events'); return { element: <EventsPage lang="en" /> } } },
  { path: guidesIndexPaths.fr, lazy: async () => { const { GuidesIndex } = await import('./pages/Guide'); return { element: <GuidesIndex /> } } },
  { path: guidesIndexPaths.en, lazy: async () => { const { GuidesIndex } = await import('./pages/Guide'); return { element: <GuidesIndex lang="en" /> } } },
  ...guides.flatMap((guide) => [
    { path: guidePaths(guide).fr, lazy: async () => { const { GuidePage } = await import('./pages/Guide'); return { element: <GuidePage id={guide.id} /> } } },
    { path: guidePaths(guide).en, lazy: async () => { const { GuidePage } = await import('./pages/Guide'); return { element: <GuidePage id={guide.id} lang="en" /> } } },
  ]),
  { path: giftPaths.fr, lazy: async () => ({ Component: (await import('./pages/Gifts')).GiftsFr }) },
  { path: giftPaths.en, lazy: async () => ({ Component: (await import('./pages/Gifts')).GiftsEn }) },
  { path: '/mentions-legales', lazy: async () => ({ Component: (await import('./pages/Legal')).MentionsLegales }) },
  { path: '/confidentialite', lazy: async () => ({ Component: (await import('./pages/Legal')).Confidentialite }) },
  { path: '/en/legal-notice', lazy: async () => ({ Component: (await import('./pages/Legal')).LegalNotice }) },
  { path: '/en/privacy', lazy: async () => ({ Component: (await import('./pages/Legal')).Privacy }) },
  { path: paths.bookingConfirmed.fr, lazy: async () => ({ Component: (await import('./pages/BookingReturn')).BookingConfirmedFr }) },
  { path: paths.bookingConfirmed.en, lazy: async () => ({ Component: (await import('./pages/BookingReturn')).BookingConfirmedEn }) },
  { path: paths.bookingCancelled.fr, lazy: async () => ({ Component: (await import('./pages/BookingReturn')).BookingCancelledFr }) },
  { path: paths.bookingCancelled.en, lazy: async () => ({ Component: (await import('./pages/BookingReturn')).BookingCancelledEn }) },
  { path: paths.manageBooking.fr, lazy: async () => ({ Component: (await import('./pages/ManageBooking')).ManageBookingFr }) },
  { path: paths.manageBooking.en, lazy: async () => ({ Component: (await import('./pages/ManageBooking')).ManageBookingEn }) },
  // Pré-rendue en 404.html (servie par Vercel avec le statut 404) ; « * » couvre la navigation côté navigateur.
  { path: '/404', lazy: async () => ({ Component: (await import('./pages/NotFound')).NotFound }) },
  { path: '*', lazy: async () => ({ Component: (await import('./pages/NotFound')).NotFound }) },
]
